/**
 * sync.events.all Action Handler
 * 
 * 멱등적 트랜잭션 보장:
 * 1. KV에 events:all 저장 (metadata 포함)
 * 2. Edge Cache purge (tag: events)
 * 3. 성공 여부를 명확히 응답
 */
import type { Env } from '../../types';
import type { ActionHandlerResult } from './types';
import { isKeyAllowed } from '../keys';
import { ACTION_REGISTRY } from '../actions';
import { purgeCacheByTags } from '../../services/cacheService';

export async function handleSyncEventsAll(
	env: Env,
	payload: { events: any[] }
): Promise<ActionHandlerResult> {
	const key = 'events:all';
	const action: 'sync.events.all' = 'sync.events.all';

	if (!isKeyAllowed(action, key)) {
		return { success: false, error: 'Key not allowed' };
	}

	try {
		// 1. KV 업데이트 (metadata 포함)
		await env.MUG_PUBLIC.put(key, JSON.stringify(payload.events), {
			metadata: {
				syncedAt: new Date().toISOString(),
				source: 'atlas',
			},
		});

		// 2. Cache purge (실패 시 throw)
		const actionConfig = ACTION_REGISTRY[action];
		if (actionConfig.requiresPurge && actionConfig.purgeTags) {
			const purgeResult = await purgeCacheByTags(env, actionConfig.purgeTags);
			// purgeCacheByTags는 실패 시 throw하므로 여기 도달하면 성공
			if (!purgeResult.success) {
				throw new Error(
					`Cache purge failed: ${JSON.stringify(purgeResult.result)}`
				);
			}
		}

		// 3. 성공 응답
		return {
			success: true,
			result: { stored: payload.events.length },
		};
	} catch (err) {
		// 에러 로깅 (운영 추적 가능)
		console.error('sync.events.all failed', {
			error: err instanceof Error ? err.message : String(err),
			stack: err instanceof Error ? err.stack : undefined,
			key,
			count: payload.events.length,
		});

		return {
			success: false,
			error:
				err instanceof Error
					? err.message
					: 'KV update or cache purge failed',
		};
	}
}
