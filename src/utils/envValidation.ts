/**
 * 환경 변수 검증 유틸리티
 * Worker 시작 시 필수 환경 변수의 존재와 형식을 검증
 */
import type { Env } from '../types';

/**
 * ZONE_ID 형식 검증 (32자 hex 문자열)
 */
function isValidZoneId(zoneId: string): boolean {
	// Cloudflare Zone ID는 32자 hex 문자열
	return /^[a-f0-9]{32}$/i.test(zoneId);
}

/**
 * 환경 변수 검증
 * @param env Worker 환경 변수
 * @throws Error 검증 실패 시
 */
export function validateEnv(env: Env): void {
	const errors: string[] = [];

	// CF_API_TOKEN 검증
	if (!env.CF_API_TOKEN) {
		errors.push('CF_API_TOKEN이 설정되지 않았습니다.');
	} else if (env.CF_API_TOKEN.length < 40) {
		errors.push('CF_API_TOKEN이 유효하지 않습니다 (너무 짧음).');
	}

	// ZONE_ID 검증
	if (!env.ZONE_ID) {
		errors.push('ZONE_ID가 설정되지 않았습니다.');
	} else if (!isValidZoneId(env.ZONE_ID)) {
		errors.push(
			`ZONE_ID 형식이 올바르지 않습니다. 32자 hex 문자열이어야 합니다. (현재: ${env.ZONE_ID})`
		);
	}

	// SHARED_SECRET 검증
	if (!env.SHARED_SECRET) {
		errors.push('SHARED_SECRET이 설정되지 않았습니다.');
	} else if (env.SHARED_SECRET.length < 32) {
		errors.push('SHARED_SECRET이 너무 짧습니다 (최소 32자 권장).');
	}

	// KV Namespaces 검증
	if (!env.MUG_PUBLIC) {
		errors.push('MUG_PUBLIC KV Namespace가 바인딩되지 않았습니다.');
	}

	if (!env.NONCE_KV) {
		errors.push('NONCE_KV KV Namespace가 바인딩되지 않았습니다.');
	}

	// 에러가 있으면 throw
	if (errors.length > 0) {
		throw new Error(
			`환경 변수 검증 실패:\n${errors.map((e) => `  - ${e}`).join('\n')}\n\n` +
				'설정 방법:\n' +
				'  1. Cloudflare Dashboard → API Tokens에서 API Token 생성\n' +
				'  2. wrangler secret put CF_API_TOKEN\n' +
				'  3. wrangler secret put ZONE_ID (도메인의 Zone ID)\n' +
				'  4. wrangler secret put SHARED_SECRET'
		);
	}
}
