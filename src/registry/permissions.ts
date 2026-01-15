/**
 * 권한 관리 (Role 기반 권한 확인)
 *
 * ex)
 *   atlas: Atlas Function에서 실행된 요청
 *   admin: Admin에서 실행된 요청
 *   default: 기본값 (atlas)
 */
import type { Role, ActionName } from '../types';
import { isRoleAllowed } from './actions';

export function getRoleFromRequest(req: Request): Role {
	// Atlas Function은 특정 헤더로 식별
	// 예: X-Source: atlas
	const source = req.headers.get('X-Source');
	if (source === 'atlas') return 'atlas';

	// Admin은 별도 키/서명으로 구분 가능
	// 예: X-Role: admin + 별도 서명
	const role = req.headers.get('X-Role');
	if (role === 'admin') return 'admin';

	// 기본값: atlas
	return 'atlas';
}

export function checkPermission(role: Role, action: ActionName): boolean {
	return isRoleAllowed(role, action);
}
