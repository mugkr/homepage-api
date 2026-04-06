/**
 * 데이터 정규화 유틸리티
 * MongoDB 형식 또는 이미 정규화된 형식을 모두 처리
 */

import { RawGroupData } from '../services/kvService';

export interface NormalizedGroup {
	link?: string;
	id: number;
	title: string;
	description: string;
	membersCount: number;
	type: string;
	status: string;
	createdAt: string;
	updatedAt: string;
}

/**
 * MongoDB 형식 또는 일반 숫자/문자열을 숫자로 변환
 * - MongoDB 형식: { $numberInt: "1" } → 1
 * - 숫자: 1 → 1
 * - 문자열: "1" → 1
 */
function parseNumber(value: { $numberInt: string } | number | string | undefined): number {
	if (value === undefined || value === null) {
		return 0;
	}
	if (typeof value === 'object' && '$numberInt' in value) {
		return Number(value.$numberInt) || 0;
	}
	return Number(value) || 0;
}

export function normalizeGroup(raw: RawGroupData): NormalizedGroup {
	return {
		id: parseNumber(raw.id),
		title: raw.title,
		description: raw.description,
		membersCount: parseNumber(raw.membersCount),
		type: raw.type,
		link: raw.link || '',
		status: raw.status,
		createdAt: raw.createdAt,
		updatedAt: raw.updatedAt,
	};
}
