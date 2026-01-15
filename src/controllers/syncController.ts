/**
 * Sync Controller
 * 리소스 기반 동기화 엔드포인트 핸들러
 * POST /internal/sync/:resource
 */
import type { Context } from 'hono';
import type { Env } from '../types';
import { verifyHMAC, extractSignature } from '../services/authService';
import { checkAndStoreNonce, isTimestampValid } from '../utils/nonce';
import { getActionFromResource, isValidResource, getAllResources } from '../registry/resources';
import { isActionAllowed } from '../registry/actions';
import { validatePayload } from '../registry/schemas';
import { getRoleFromRequest, checkPermission } from '../registry/permissions';
import { executeActionHandler } from '../registry/handlers';

type EnvContext = Context<{ Bindings: Env }>;

/**
 * POST /internal/sync/:resource - 리소스 기반 동기화 엔드포인트
 * ex) POST /internal/sync/groups (sync.groups.all Action 실행)
 *
 * 1. 리소스 유효성 검증
 * 2. 리소스 → Action 매핑
 * 3. HMAC 서명 검증
 * 4. 요청 파싱
 * 5. 필수 필드 검증
 * 6. Timestamp 검증
 * 7. Nonce 검증 (Replay 방지)
 * 8. Action Allowlist 확인 (이미 리소스로부터 매핑했지만 이중 검증)
 * 9. Role 기반 권한 확인
 * 10. Payload Schema 검증
 * 11. Action 실행 (Handler Registry 사용)
 * 12. 감사 로그 (선택사항)
 */
export async function syncResource(c: EnvContext) {
	const resource = c.req.param('resource');

	// 1. 리소스 유효성 검증
	if (!resource || !isValidResource(resource)) {
		return c.json(
			{
				error: 'Invalid resource',
				availableResources: getAllResources(),
			},
			400,
		);
	}

	// 2. 리소스 → Action 매핑
	const action = getActionFromResource(resource);
	if (!action) {
		return c.json({ error: 'Resource mapping failed' }, 500);
	}

	const bodyText = await c.req.text();

	// 3. HMAC 서명 검증
	const signature = extractSignature(c.req.raw);
	if (!signature) {
		return c.json({ error: 'Missing signature' }, 401);
	}

	const isValid = await verifyHMAC(bodyText, signature, c.env.SHARED_SECRET);
	if (!isValid) {
		return c.json({ error: 'Invalid signature' }, 401);
	}

	// 4. 요청 파싱
	let requestBody: { ts: number; nonce: string; payload: unknown };
	try {
		requestBody = JSON.parse(bodyText);
	} catch {
		return c.json({ error: 'Invalid JSON' }, 400);
	}

	// 5. 필수 필드 검증
	if (typeof requestBody.ts !== 'number' || typeof requestBody.nonce !== 'string' || requestBody.payload === undefined) {
		return c.json(
			{
				error: 'Missing required fields',
				required: ['ts', 'nonce', 'payload'],
			},
			400,
		);
	}

	// 6. Timestamp 검증
	if (!isTimestampValid(requestBody.ts)) {
		return c.json({ error: 'Request expired' }, 401);
	}

	// 7. Nonce 검증 (Replay 방지)
	const nonceValid = await checkAndStoreNonce(c.env, requestBody.nonce);
	if (!nonceValid) {
		return c.json({ error: 'Replay detected' }, 409);
	}

	// 8. Action Allowlist 확인 (이미 리소스로부터 매핑했지만 이중 검증)
	if (!isActionAllowed(action)) {
		return c.json({ error: 'Unknown action' }, 400);
	}

	// 9. Role 기반 권한 확인
	const role = getRoleFromRequest(c.req.raw);
	if (!checkPermission(role, action)) {
		return c.json({ error: 'Forbidden' }, 403);
	}

	// 10. Payload Schema 검증
	const validation = validatePayload(action, requestBody.payload);
	if (!validation.success) {
		return c.json(
			{
				error: 'Invalid payload',
				issues: validation.error.issues,
			},
			400,
		);
	}

	// 11. Action 실행 (Handler Registry 사용)
	const result = await executeActionHandler(action, c.env, validation.data);

	if (!result.success) {
		return c.json({ error: result.error || 'Action failed' }, 500);
	}

	// 12. 감사 로그
	console.log({
		resource,
		action,
		role,
		ts: requestBody.ts,
		nonce: requestBody.nonce,
		result: result.result,
	});

	return c.json({
		ok: true,
		resource,
		action,
		result: result.result,
	});
}
