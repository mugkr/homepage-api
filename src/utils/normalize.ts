/**
 * 데이터 정규화 유틸리티 - 통합 / 간소화 가능한지 생각해보고 있습니다.
 */

import { RawGroupData } from '../services/kvService';

export interface NormalizedGroup {
	id: number;
	title: string;
	description: string;
	membersCount: number;
	type: string;
	status: string;
	createdAt: string;
	updatedAt: string;
}

export function normalizeGroup(raw: RawGroupData): NormalizedGroup {
	return {
		id: Number(raw.id),
		title: raw.title,
		description: raw.description,
		membersCount: Number(raw.membersCount?.['$numberInt'] || 0),
		type: raw.type,
		status: raw.status,
		createdAt: raw.createdAt,
		updatedAt: raw.updatedAt,
	};
}
