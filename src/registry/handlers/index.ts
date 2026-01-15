/**
 * Action Handler Registry
 * 새로운 action을 추가할 때는 여기에 handler를 등록하면 됩니다.
 */
import type { ActionHandlerRegistry } from './types';
import { handleSyncGroupsAll } from './syncGroupsAll';
import { handleSyncEventsAll } from './syncEventsAll';
import { handlePurgeTags } from './purgeTags';
import { handlePurgeUrls } from './purgeUrls';

/**
 * Action Handler Registry
 * 각 action에 대한 handler 함수를 등록합니다.
 * 
 * 새로운 action을 추가하려면:
 * 1. src/registry/actions.ts에 action 추가
 * 2. src/registry/schemas.ts에 schema 추가
 * 3. src/registry/keys.ts에 키 allowlist 추가 (필요시)
 * 4. src/registry/handlers/에 handler 파일 생성
 * 5. 여기에 handler 등록
 */
export const ACTION_HANDLERS: ActionHandlerRegistry = {
	'sync.groups.all': handleSyncGroupsAll,
	'sync.events.all': handleSyncEventsAll,
	'purge.tags': handlePurgeTags,
	'purge.urls': handlePurgeUrls,
};

/**
 * Action Handler 실행
 */
import type { Env, ActionName } from '../../types';
import type { ActionHandlerResult } from './types';

export async function executeActionHandler(
	action: ActionName,
	env: Env,
	payload: any
): Promise<ActionHandlerResult> {
	const handler = ACTION_HANDLERS[action];
	if (!handler) {
		return {
			success: false,
			error: `Handler not found for action: ${action}`,
		};
	}

	return handler(env, payload);
}
