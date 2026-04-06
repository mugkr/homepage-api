/**
 * KV 스토리지 서비스
 */
import type { Env } from '../types';

export interface RawGroupData {
	link?: string;
	title: string;
	description: string;
	// MongoDB 형식 또는 이미 정규화된 형식 모두 허용
	membersCount: { $numberInt: string } | number;
	type: string;
	status: string;
	createdAt: string;
	updatedAt: string;
	id: { $numberInt: string } | number;
}

/**
 * KV에서 groups 데이터 가져오기
 */
export async function getGroupsFromKV(env: Env): Promise<RawGroupData[]> {
	const rawData = await env.MUG_PUBLIC.get('groups:all', 'json');

	if (rawData === null) {
		throw new Error('Groups not available');
	}

	if (!Array.isArray(rawData)) {
		throw new Error('Invalid data format');
	}

	return rawData as RawGroupData[];
}
