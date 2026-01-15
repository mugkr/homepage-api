/**
 * Internal Routes
 * 내부 API 엔드포인트 (HMAC으로 보호)
 *
 * ex)
 *   POST /internal/sync/groups (sync.groups.all Action 실행)
 */
import { Hono } from 'hono';
import { dispatch } from '../controllers/dispatchController';
import { syncResource } from '../controllers/syncController';

const internal = new Hono();

// 리소스 기반 동기화 엔드포인트
// POST /internal/sync/:resource (예: /internal/sync/groups)
internal.post('/sync/:resource', syncResource);

// 기존 dispatch 엔드포인트 (하위 호환성 유지)
// POST /internal/dispatch
internal.post('/dispatch', dispatch);

export default internal;
