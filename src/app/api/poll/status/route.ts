import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getSessionById, cleanupOldSessions } from '@/lib/queries';
import { withApiHandler, errorResponse, successResponse } from '@/lib/api-helpers';
import type { ApiResponse, Session } from '@/types';

// GET /api/poll/status?session_id=xxx
export async function GET(
	request: NextRequest
): Promise<NextResponse<ApiResponse<{ session: Session; time_remaining?: number }>>> {
	return withApiHandler(async () => {
		const { searchParams } = new URL(request.url);
		const session_id = searchParams.get('session_id');

		if (!session_id) {
			return errorResponse('Session ID is required', 400);
		}

		const db = getDb();
		cleanupOldSessions(db).catch(console.error);

		const session = await getSessionById(db, session_id);

		if (!session) {
			return errorResponse('Session not found', 404);
		}

		let time_remaining: number | undefined;

		if (session.status === 'live') {
			const startTime = session.published_at ?? session.created_at;
			const endTime = startTime + session.time_limit * 60;
			const now = Math.floor(Date.now() / 1000);
			time_remaining = Math.max(0, endTime - now);
		}

		return successResponse({ session, time_remaining });
	});
}
