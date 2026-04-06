/**
 * CORS 헤더 유틸리티
 */
export function corsHeaders(origin?: string) {
	const allowedOrigins = [
		'https://mongodb-developers-kr.github.io',
		'http://localhost:3000',
		'http://localhost:5173',
	];

	// 요청 origin이 허용된 목록에 있으면 그대로 사용, 없으면 *
	const allowOrigin =
		origin && allowedOrigins.includes(origin) ? origin : '*';

	return {
		'Access-Control-Allow-Origin': allowOrigin,
		'Access-Control-Allow-Methods': 'GET, OPTIONS',
		'Access-Control-Allow-Headers': 'Content-Type',
		'Access-Control-Max-Age': '86400', // 24시간 (preflight caching)
	};
}
