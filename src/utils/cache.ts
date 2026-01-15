/**
 * 캐시 유틸리티
 */

export async function getCachedResponse(
	cache: Cache,
	cacheKey: Request
): Promise<Response | null> {
	return (await cache.match(cacheKey)) || null;
}

export async function setCachedResponse(
	cache: Cache,
	cacheKey: Request,
	response: Response,
	ctx: ExecutionContext
): Promise<void> {
	ctx.waitUntil(cache.put(cacheKey, response.clone()));
}
