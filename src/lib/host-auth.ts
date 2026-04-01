import { NextResponse } from 'next/server';
import type { D1Database } from '@cloudflare/workers-types';
import type { Session, ApiResponse } from '@/types';
import { getSessionById } from '@/lib/queries';
import { getCookie } from '@/lib/db';

/**
 * Verifies the host token from cookies matches the session
 * Returns the session if authorized, null otherwise
 */
export async function verifyHostAccess(
	db: D1Database,
	sessionId: string,
	cookies: string | null
): Promise<{ session: Session } | { error: string; status: number }> {
	const session = await getSessionById(db, sessionId);

	if (!session) {
		return { error: 'Session not found', status: 404 };
	}

	const hostToken = getCookie(cookies, 'host_token');

	if (hostToken !== session.host_token) {
		return { error: 'Unauthorized', status: 401 };
	}

	return { session };
}

/**
 * Middleware-style wrapper for host-protected session routes
 * Usage: withHostProtection(request, sessionId, async (db, session) => { ... })
 */
export async function withHostProtection<T>(
	sessionId: string,
	cookies: string | null,
	handler: (db: D1Database, session: Session) => Promise<T>
): Promise<{ success: true; data: T } | { success: false; error: string; status: number }> {
	const db = getDbFromContext();
	const verification = await verifyHostAccess(db, sessionId, cookies);

	if ('error' in verification) {
		return { success: false, error: verification.error, status: verification.status };
	}

	try {
		const data = await handler(db, verification.session);
		return { success: true, data };
	} catch (error) {
		console.error('Error in protected handler:', error);
		return { success: false, error: 'Failed to process request', status: 500 };
	}
}

/**
 * Gets the D1 database instance from Cloudflare context
 * Extracted here to avoid circular dependencies
 */
function getDbFromContext(): D1Database {
	const { getCloudflareContext } = require('@opennextjs/cloudflare');
	return getCloudflareContext().env.d1rect;
}
