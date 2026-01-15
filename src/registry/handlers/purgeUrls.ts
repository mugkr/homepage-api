/**
 * purge.urls Action Handler
 */
import type { Env } from '../../types';
import type { ActionHandlerResult } from './types';
import { purgeCacheByUrls } from '../../services/cacheService';

export async function handlePurgeUrls(
	env: Env,
	payload: { urls: string[] }
): Promise<ActionHandlerResult> {
	try {
		const result = await purgeCacheByUrls(env, payload.urls);
		return result;
	} catch (err) {
		console.error('purge.urls failed', {
			error: err instanceof Error ? err.message : String(err),
			urls: payload.urls,
		});

		return {
			success: false,
			error: err instanceof Error ? err.message : 'Cache purge failed',
		};
	}
}
