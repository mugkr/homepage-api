/**
 * 리소스 이름을 Action으로 매핑
 * Atlas에서 /internal/sync/<리소스> 형식으로 요청을 보낼 때 사용
 */
import type { ActionName } from '../types';

/**
 * 리소스 이름 → Action 매핑
 * 새로운 리소스를 추가할 때는 여기에 등록하면 됩니다.
 *
 * 예시:
 * - groups → sync.groups.all
 * - events → sync.events.all
 * - users → sync.users.all (새로 추가 시)
 */
export const RESOURCE_TO_ACTION: Record<string, ActionName> = {
	groups: 'sync.groups.all',
	events: 'sync.events.all',
	// 새로운 리소스 추가 예시:
	// users: 'sync.users.all',
	// posts: 'sync.posts.all',
};

/**
 * 리소스 이름으로부터 Action을 가져옵니다.
 * @param resource 리소스 이름 (ex) 'groups', 'events')
 * @returns ActionName (ex) 'sync.groups.all', 'sync.events.all')
 *          null (리소스 이름이 유효하지 않은 경우)
 */
export function getActionFromResource(resource: string): ActionName | null {
	return RESOURCE_TO_ACTION[resource] || null;
}

/**
 * 리소스 이름이 유효한지 확인합니다.
 * @param resource 리소스 이름 (ex) 'groups', 'events')
 * @returns true (리소스 이름이 유효한 경우)
 *          false (리소스 이름이 유효하지 않은 경우)
 */
export function isValidResource(resource: string): boolean {
	return resource in RESOURCE_TO_ACTION;
}

/**
 * 등록된 모든 리소스 이름 목록을 반환합니다.
 * @returns 등록된 모든 리소스 이름 목록 (ex) ['groups', 'events'])
 */
export function getAllResources(): string[] {
	return Object.keys(RESOURCE_TO_ACTION);
}
