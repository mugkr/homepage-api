export interface Env {
	MUG_PUBLIC: KVNamespace;
	NONCE_KV: KVNamespace;
	SHARED_SECRET: string;
	CF_API_TOKEN: string;
	ZONE_ID: string;
}

export type ActionName = 'sync.groups.all' | 'sync.events.all' | 'purge.tags' | 'purge.urls';

export type Role = 'atlas' | 'admin';

export interface DispatchRequest {
	action: ActionName;
	ts: number; // epoch seconds
	nonce: string;
	payload: unknown;
}
