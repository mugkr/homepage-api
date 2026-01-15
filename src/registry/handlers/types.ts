/**
 * Action Handler 타입 정의
 */
import type { Env, ActionName } from '../../types';

export interface ActionHandlerResult {
	success: boolean;
	result?: any;
	error?: string;
}

export type ActionHandler = (
	env: Env,
	payload: any
) => Promise<ActionHandlerResult>;

export type ActionHandlerRegistry = Record<ActionName, ActionHandler>;
