/**
 * Action별 Payload Schema 정의 (Zod)
 *
 * ex)
 *   sync.groups.all: { groups: [GroupSchema] }
 * 추가 예시
 *   sync.events.all: { events: [EventSchema] }
 *   purge.tags: { tags: [string] }
 *   purge.urls: { urls: [string] }
 */
import { z } from 'zod';
import type { ActionName } from '../types';

// Groups schema (현재 KV 구조에 맞춤)
const GroupSchema = z.object({
	id: z.union([z.object({ $numberInt: z.string() }), z.string(), z.number().int().nonnegative()]),
	title: z.string(),
	description: z.string(),
	type: z.string(),
	status: z.string(),
	membersCount: z.union([z.object({ $numberInt: z.string() }), z.number().int().nonnegative()]),
	link: z.string().optional(),
	createdAt: z.string(),
	updatedAt: z.string(),
});

export const ActionSchemas: Record<ActionName, z.ZodSchema> = {
	'sync.groups.all': z.object({
		groups: z.array(GroupSchema).min(0),
	}),

	'sync.events.all': z.object({
		events: z.array(z.any()), // TODO: Events schema 확정 후 강화
	}),

	'purge.tags': z.object({
		tags: z.array(z.string()).min(1).max(30),
	}),

	'purge.urls': z.object({
		urls: z.array(z.string().url()).min(1).max(30),
	}),
};

export function validatePayload(action: ActionName, payload: unknown) {
	const schema = ActionSchemas[action];
	return schema.safeParse(payload);
}
