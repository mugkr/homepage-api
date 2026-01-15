/**
 * Action Allowlist Registry
 * 허용된 Action만 등록 가능
 *
 * ex)
 *   sync.groups.all: 모든 그룹 데이터를 Atlas에서 동기화 (purge.tags: groups:all)
 *   sync.events.all: 모든 이벤트 데이터를 Atlas에서 동기화 (purge.tags: events)
 *   purge.tags: 특정 태그를 가진 캐시 무효화 (purge.tags: tags)
 *   purge.urls: 특정 URL을 가진 캐시 무효화 (purge.urls: urls)
 */
import type { ActionName, Role } from '../types';

export const ACTION_REGISTRY: Record<
	ActionName,
	{
		description: string;
		allowedRoles: Role[];
		requiresPurge?: boolean;
		purgeTags?: string[];
	}
> = {
	'sync.groups.all': {
		description: 'Sync all groups data from Atlas',
		allowedRoles: ['atlas', 'admin'],
		requiresPurge: true,
		purgeTags: ['groups:all'],
	},
	'sync.events.all': {
		description: 'Sync all events data from Atlas',
		allowedRoles: ['atlas', 'admin'],
		requiresPurge: true,
		purgeTags: ['events'],
	},
	'purge.tags': {
		description: 'Purge cache by tags',
		allowedRoles: ['atlas', 'admin'],
		requiresPurge: false,
	},
	'purge.urls': {
		description: 'Purge cache by URLs',
		allowedRoles: ['admin'], // atlas는 제외 (너무 강력한 권한이라고 생각했습니다.)
		requiresPurge: false,
	},
};

export function isActionAllowed(action: string): action is ActionName {
	return action in ACTION_REGISTRY;
}

export function isRoleAllowed(role: Role, action: ActionName): boolean {
	return ACTION_REGISTRY[action].allowedRoles.includes(role);
}
