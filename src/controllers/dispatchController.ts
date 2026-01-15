/**
 * Dispatch Controller
 * 내부 API 엔드포인트 핸들러
 */
import type { Context } from 'hono';
import type { Env, DispatchRequest, ActionName } from '../types';
import { verifyHMAC, extractSignature } from '../services/authService';
import { checkAndStoreNonce, isTimestampValid } from '../utils/nonce';
import { isActionAllowed } from '../registry/actions';
import { validatePayload } from '../registry/schemas';
import { getRoleFromRequest, checkPermission } from '../registry/permissions';
import { executeActionHandler } from '../registry/handlers';

type EnvContext = Context<{ Bindings: Env }>;

/**
 * POST /internal/dispatch - 내부 API 엔드포인트
 *
 * 1. HMAC 서명 검증
 * 2. 요청 파싱
 * 3. Timestamp 검증
 * 4. Nonce 검증 (Replay 방지)
 * 5. Action Allowlist 확인
 * 6. Role 기반 권한 확인
 * 7. Payload Schema 검증
 * 8. Action 실행 (Handler Registry 사용)
 * 9. 감사 로그 (선택사항)
 */
export async function dispatch(c: EnvContext) {
	const bodyText = await c.req.text();

	// 1. HMAC 서명 검증
	const signature = extractSignature(c.req.raw);
	if (!signature) {
		return c.json({ error: 'Missing signature' }, 401);
	}

	const isValid = await verifyHMAC(bodyText, signature, c.env.SHARED_SECRET);
	if (!isValid) {
		return c.json({ error: 'Invalid signature' }, 401);
	}

	// 2. 요청 파싱
	let request: DispatchRequest;
	try {
		request = JSON.parse(bodyText);
	} catch {
		return c.json({ error: 'Invalid JSON' }, 400);
	}

	// 3. Timestamp 검증
	if (!isTimestampValid(request.ts)) {
		return c.json({ error: 'Request expired' }, 401);
	}

	// 4. Nonce 검증 (Replay 방지)
	const nonceValid = await checkAndStoreNonce(c.env, request.nonce);
	if (!nonceValid) {
		return c.json({ error: 'Replay detected' }, 409);
	}

	// 5. Action Allowlist 확인
	if (!isActionAllowed(request.action)) {
		return c.json({ error: 'Unknown action' }, 400);
	}

	// 6. Role 기반 권한 확인
	const role = getRoleFromRequest(c.req.raw);
	if (!checkPermission(role, request.action)) {
		return c.json({ error: 'Forbidden' }, 403);
	}

	// 7. Payload Schema 검증
	const validation = validatePayload(request.action, request.payload);
	if (!validation.success) {
		return c.json(
			{
				error: 'Invalid payload',
				issues: validation.error.issues,
			},
			400,
		);
	}

	// 8. Action 실행 (Handler Registry 사용)
	const result = await executeActionHandler(request.action, c.env, validation.data);

	if (!result.success) {
		return c.json({ error: result.error || 'Action failed' }, 500);
	}

	// 9. 감사 로그 (선택사항)
	console.log({
		action: request.action,
		role,
		ts: request.ts,
		nonce: request.nonce,
		result: result.result,
	});

	return c.json({
		ok: true,
		action: request.action,
		result: result.result,
	});
}
