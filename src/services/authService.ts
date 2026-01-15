/**
 * HMAC-SHA256 서명 검증
 * Cloudflare Workers의 Web Crypto API 사용
 *
 * ex)
 *   verifyHMAC(bodyText, signature, secret)
 *   extractSignature(req)
 */
function stableStringify(obj: unknown): string {
	return JSON.stringify(obj, Object.keys(obj as any).sort());
}

export async function verifyHMAC(bodyText: string, signature: string, secret: string): Promise<boolean> {
	try {
		const sigParts = signature.split('=');
		if (sigParts.length !== 2 || sigParts[0] !== 'sha256') {
			return false;
		}
		const expectedSig = sigParts[1];

		const encoder = new TextEncoder();
		const keyData = encoder.encode(secret);
		const messageData = encoder.encode(bodyText);

		const key = await crypto.subtle.importKey('raw', keyData, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);

		const signatureBuffer = await crypto.subtle.sign('HMAC', key, messageData);

		const calculatedSig = Array.from(new Uint8Array(signatureBuffer))
			.map((b) => b.toString(16).padStart(2, '0'))
			.join('');

		if (expectedSig.length !== calculatedSig.length) return false;

		let result = 0;
		for (let i = 0; i < expectedSig.length; i++) {
			result |= expectedSig.charCodeAt(i) ^ calculatedSig.charCodeAt(i);
		}
		return result === 0;
	} catch {
		return false;
	}
}

export function extractSignature(req: Request): string | null {
	// 헤더에서 서명 추출
	// 예: X-Signature: sha256=abc123...
	return req.headers.get('X-Signature');
}
