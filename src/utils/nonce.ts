/**
 * Nonce 관리 유틸리티 (Replay 방지)
 */
import type { Env } from '../types';

const NONCE_TTL = 600; // 10분

/**
 * Nonce 검증 및 저장 (Replay 방지)
 * @param env 환경 변수
 * @param nonce Nonce 문자열
 * @returns true (Nonce가 유효한 경우)
 *          false (Nonce가 유효하지 않은 경우)
 */
export async function checkAndStoreNonce(env: Env, nonce: string): Promise<boolean> {
	const key = `nonce:${nonce}`;

	const exists = await env.NONCE_KV.get(key);
	if (exists) {
		return false;
	}

	await env.NONCE_KV.put(key, '1', { expirationTtl: NONCE_TTL });
	return true;
}

/**
 * Timestamp 유효성 검증
 * @param ts 타임스탬프 (epoch seconds)
 * @param skewSeconds 윈도우 시간 (기본 5분)
 * @returns true (타임스탬프가 유효한 경우)
 *          false (타임스탬프가 유효하지 않은 경우)
 */
export function isTimestampValid(ts: number, skewSeconds = 300): boolean {
	const now = Math.floor(Date.now() / 1000);
	const diff = Math.abs(now - ts);
	return diff <= skewSeconds; // 5분 윈도우
}
