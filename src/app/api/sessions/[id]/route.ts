import { NextRequest, NextResponse } from 'next/server';
import { getDb, getCookie, deleteCookie } from '@/lib/db';
import { getSessionById, updateSessionStatus, deleteSession } from '@/lib/queries';
import { withApiHandler, errorResponse, successResponse } from '@/lib/api-helpers';
import type { ApiResponse, Session } from '@/types';

/**
 * Extracts and validates host token from request cookies
 */
function verifyHostToken(session: Session, cookies: string | null): { valid: true } | { valid: false; response: Response } {
	const hostToken = getCookie(cookies, 'host_token');
	if (hostToken !== session.host_token) {
		return { valid: false, response: errorResponse('Unauthorized', 401) };
	}
	return { valid: true };
}

// GET /api/sessions/[id]
export async function GET(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<ApiResponse<Session>>> {
	return withApiHandler(async () => {
		const { id } = await params;
		const db = getDb();
		const session = await getSessionById(db, id);

		if (!session) {
			return errorResponse('Session not found', 404);
		}

		const tokenCheck = verifyHostToken(session, request.headers.get('cookie'));
		if (!tokenCheck.valid) {
			return tokenCheck.response as NextResponse<ApiResponse<Session>>;
		}

		return successResponse(session);
	});
}

// PUT /api/sessions/[id] - Update session status
export async function PUT(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<ApiResponse<Session>>> {
	return withApiHandler(async () => {
		const { id } = await params;
		const body = await request.json() as { status?: 'pending' | 'live' | 'ended' };
		const { status } = body;

		const db = getDb();
		const session = await getSessionById(db, id);

		if (!session) {
			return errorResponse('Session not found', 404);
		}

		const tokenCheck = verifyHostToken(session, request.headers.get('cookie'));
		if (!tokenCheck.valid) {
			return tokenCheck.response as NextResponse<ApiResponse<Session>>;
		}

		if (!status) {
			return errorResponse('Status is required', 400);
		}

		if (!['pending', 'live', 'ended'].includes(status)) {
			return errorResponse('Invalid status', 400);
		}

		await updateSessionStatus(db, id, status);
		const updatedSession = await getSessionById(db, id);

		return successResponse(updatedSession!);
	});
}

// DELETE /api/sessions/[id]
export async function DELETE(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<ApiResponse<void>>> {
	return withApiHandler(async () => {
		const { id } = await params;
		const db = getDb();
		const session = await getSessionById(db, id);

		if (!session) {
			return errorResponse('Session not found', 404);
		}

		const tokenCheck = verifyHostToken(session, request.headers.get('cookie'));
		if (!tokenCheck.valid) {
			return tokenCheck.response as NextResponse<ApiResponse<void>>;
		}

		await deleteSession(db, id);

		const response = successResponse(undefined as void);
		response.headers.set('Set-Cookie', deleteCookie('host_token'));
		return response;
	});
}
