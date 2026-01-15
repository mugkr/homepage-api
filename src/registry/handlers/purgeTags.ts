/**
 * purge.tags Action Handler
 */
import type { Env } from '../../types';
import type { ActionHandlerResult } from './types';
import { purgeCacheByTags } from '../../services/cacheService';

export async function handlePurgeTags(
	env: Env,
	payload: { tags: string[] }
): Promise<ActionHandlerResult> {
	try {
		const result = await purgeCacheByTags(env, payload.tags);
		return result;
	} catch (err) {
		console.error('purge.tags failed', {
			error: err instanceof Error ? err.message : String(err),
			tags: payload.tags,
		});

		return {
			success: false,
			error: err instanceof Error ? err.message : 'Cache purge failed',
		};
	}
}
