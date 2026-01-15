/**
 * KV 키 Allowlist
 * Action별로 허용된 Key만 사용 가능
 */
import type { ActionName } from '../types';

export const KEY_ALLOWLIST: Record<ActionName, string[]> = {
	'sync.groups.all': ['groups:all'],
	'sync.events.all': ['events:all'],
	'purge.tags': [],
	'purge.urls': [],
};

export function getAllowedKeys(action: ActionName): string[] {
	return KEY_ALLOWLIST[action] || [];
}

export function isKeyAllowed(action: ActionName, key: string): boolean {
	const allowed = getAllowedKeys(action);
	return allowed.length === 0 || allowed.includes(key);
}
