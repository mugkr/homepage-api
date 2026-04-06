/**
 * Groups 컨트롤러
 */
import type { Context } from 'hono';
import type { Env } from '../types';
import { getGroupsFromKV } from '../services/kvService';
import { normalizeGroup } from '../utils/normalize';
import { corsHeaders } from '../utils/cors';
import { getCachedResponse, setCachedResponse } from '../utils/cache';

type EnvContext = Context<{ Bindings: Env }>;

/**
 * GET /groups - 그룹 목록 조회
 *
 * 1. Edge Cache 확인
 * 2. KV에서 최신 데이터 조회
 * 3. 응답 생성 (Cache-Tag 헤더 추가) (new Response()를 직접 사용하여 명확하게 제어)
 * 4. Cloudflare Edge Cache에 명시적으로 저장
 * 5. 에러 응답도 new Response() 사용 (에러 응답도 캐시 저장 (짧은 TTL))
 */
export async function getGroups(c: EnvContext) {
	const cache = caches.default;
	const cacheKey = new Request(c.req.url, c.req.raw);

	const cached = await getCachedResponse(cache, cacheKey);
	if (cached) {
		return cached;
	}

	try {
		const rawData = await getGroupsFromKV(c.env);
		const data = rawData.map(normalizeGroup);

		const response = new Response(JSON.stringify(data), {
			status: 200,
			headers: {
				'Content-Type': 'application/json',
				...corsHeaders(c.req.header('Origin') || undefined),
				'Cache-Control': 'public, max-age=300',
				'Cache-Tag': 'groups:all',
			},
		});

		await setCachedResponse(cache, cacheKey, response.clone(), c.executionCtx);

		return response;
	} catch (error) {
		console.error('Error fetching groups:', error);

		const errorMessage = error instanceof Error ? error.message : 'Failed to fetch groups';
		const statusCode = errorMessage === 'Groups not available' ? 404 : 500;

		const response = new Response(JSON.stringify({ error: errorMessage }), {
			status: statusCode,
			headers: {
				'Content-Type': 'application/json',
				...corsHeaders(c.req.header('Origin') || undefined),
				'Cache-Control': 'public, max-age=60',
			},
		});

		await setCachedResponse(cache, cacheKey, response.clone(), c.executionCtx);

		return response;
	}
}
