/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Bind resources to your worker in `wrangler.jsonc`. After adding bindings, a type definition for the
 * `Env` object can be regenerated with `npm run cf-typegen`.
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { Env } from './types';
import { validateEnv } from './utils/envValidation';
import { corsHeaders } from './utils/cors';
import groups from './routes/groups';
import internal from './routes/internal';

const app = new Hono<{ Bindings: Env }>();

// OPTIONS 요청을 가장 먼저 명시적으로 처리 (리다이렉트 방지)
app.options('/*', (c) => {
	return new Response(null, {
		status: 204,
		headers: corsHeaders(c.req.header('Origin') || undefined),
	});
});

// CORS 미들웨어
app.use(
	'/*',
	cors({
		origin: (origin) => {
			// 프론트엔드 origin 명시적으로 허용
			const allowedOrigins = [
				'https://mongodb-developers-kr.github.io',
				'http://localhost:3000',
				'http://localhost:5173',
			];
			if (!origin) return '*';
			if (allowedOrigins.includes(origin)) return origin;
			return '*';
		},
		allowMethods: ['GET', 'OPTIONS'],
		allowHeaders: ['Content-Type'],
		exposeHeaders: [],
		maxAge: 86400, // 24시간
		credentials: false,
	}),
);

// Public Routes
app.route('/groups', groups);

// Internal Routes (CORS 제한 없음, HMAC으로 보호)
app.route('/internal', internal);

// Not Found Handler
app.notFound((c) => {
	return c.json({ error: 'Not Found' }, 404);
});

// Error Handler
app.onError((err, c) => {
	console.error('Unhandled error:', err);

	// 환경 변수 검증 에러는 명확하게 표시
	if (err.message.includes('환경 변수 검증 실패')) {
		return c.json(
			{
				error: 'Configuration Error',
				message: err.message,
			},
			500,
		);
	}

	return c.json({ error: 'Internal Server Error' }, 500);
});

// 첫 요청 시 환경 변수 검증
app.use('/*', async (c, next) => {
	// 첫 요청에서만 검증 (성능 고려)
	if (!(globalThis as any).__env_validated) {
		try {
			validateEnv(c.env);
			(globalThis as any).__env_validated = true;
		} catch (err) {
			console.error('Environment validation failed:', err);
			return c.json(
				{
					error: 'Configuration Error',
					message: err instanceof Error ? err.message : 'Unknown error',
				},
				500,
			);
		}
	}
	await next();
});

export default app;
