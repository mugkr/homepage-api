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
import groups from './routes/groups';
import internal from './routes/internal';

const app = new Hono<{ Bindings: Env }>();

// CORS
app.use(
	'/*',
	cors({
		origin: '*',
		allowMethods: ['GET', 'OPTIONS'],
		allowHeaders: ['Content-Type'],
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
