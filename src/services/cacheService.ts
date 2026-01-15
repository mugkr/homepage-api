/**
 * Cloudflare Cache Purge 서비스
 */
import type { Env } from '../types';

/**
 * Cloudflare API 에러 응답 인터페이스
 */
interface CloudflareApiError {
	success: false;
	errors: Array<{
		code: number;
		message: string;
	}>;
}

/**
 * Cloudflare API 에러를 파싱하여 명확한 에러 메시지 생성
 */
function parseCloudflareError(status: number, bodyText: string): string {
	try {
		const errorBody: CloudflareApiError = JSON.parse(bodyText);
		if (errorBody.errors && errorBody.errors.length > 0) {
			const error = errorBody.errors[0];
			const code = error.code;
			const message = error.message;

			// 에러 코드별 명확한 안내 메시지
			if (status === 401 || code === 10000) {
				return `Authentication error (code ${code}): ${message}. API Token에 Zone → Cache Purge → Edit 권한이 필요합니다.`;
			}

			if (status === 403) {
				return `Forbidden (code ${code}): ${message}. API Token 권한을 확인하세요.`;
			}

			if (status === 404) {
				return `Not Found (code ${code}): ${message}. ZONE_ID가 올바른지 확인하세요 (도메인의 Zone ID).`;
			}

			return `Cloudflare API error (code ${code}): ${message}`;
		}
	} catch {
		// JSON 파싱 실패 시 원본 텍스트 반환
	}

	// 파싱 실패 시 기본 메시지
	return `Cache purge failed: ${status} ${bodyText}`;
}

/**
 * Cloudflare Cache Purge by Tags
 * 실패 시 Error를 throw하여 호출자가 명확히 처리할 수 있도록 함
 */
export async function purgeCacheByTags(env: Env, tags: string[]): Promise<{ success: boolean; result?: any }> {
	const response = await fetch(`https://api.cloudflare.com/client/v4/zones/${env.ZONE_ID}/purge_cache`, {
		method: 'POST',
		headers: {
			Authorization: `Bearer ${env.CF_API_TOKEN}`,
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({ tags }),
	});

	if (!response.ok) {
		const bodyText = await response.text();
		const errorMessage = parseCloudflareError(response.status, bodyText);
		throw new Error(errorMessage);
	}

	const result = await response.json();

	return {
		success: true,
		result,
	};
}

/**
 * Cache Purge by URLs
 * 실패 시 Error를 throw하여 호출자가 명확히 처리할 수 있도록 함
 */
export async function purgeCacheByUrls(env: Env, urls: string[]): Promise<{ success: boolean; result?: any }> {
	const response = await fetch(`https://api.cloudflare.com/client/v4/zones/${env.ZONE_ID}/purge_cache`, {
		method: 'POST',
		headers: {
			Authorization: `Bearer ${env.CF_API_TOKEN}`,
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({ files: urls }),
	});

	if (!response.ok) {
		const bodyText = await response.text();
		const errorMessage = parseCloudflareError(response.status, bodyText);
		throw new Error(errorMessage);
	}

	const result = await response.json();

	return {
		success: true,
		result,
	};
}
