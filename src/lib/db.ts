/// <reference types="@cloudflare/workers-types" />
import { getCloudflareContext } from '@opennextjs/cloudflare';

export function getDb(): D1Database {
	const cf = getCloudflareContext();
	return cf.env.d1rect;
}

export function generateRoomCode(): string {
	const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
	let code = '';
	for (let i = 0; i < 6; i++) {
		code += chars.charAt(Math.floor(Math.random() * chars.length));
	}
	return code;
}

export function generateHostToken(): string {
	return crypto.randomUUID();
}

export function setCookie(name: string, value: string, maxAge: number): string {
	return `${name}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Strict`;
}

export function getCookie(cookies: string | null, name: string): string | null {
	if (!cookies) return null;
	const match = cookies.match(new RegExp(`${name}=([^;]+)`));
	return match ? match[1] : null;
}

export function deleteCookie(name: string): string {
	return `${name}=; Path=/; Max-Age=0`;
}
