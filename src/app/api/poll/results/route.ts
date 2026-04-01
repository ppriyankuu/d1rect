import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getSessionById, getQuestionResults, getSessionParticipantCount, cleanupOldSessions } from '@/lib/queries';
import { withApiHandler, errorResponse, successResponse } from '@/lib/api-helpers';
import type { ApiResponse, SessionResults } from '@/types';

// GET /api/poll/results?session_id=xxx
export async function GET(
	request: NextRequest
): Promise<NextResponse<ApiResponse<SessionResults>>> {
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

		const questionsResult = await db
			.prepare('SELECT * FROM questions WHERE session_id = ? ORDER BY order_index')
			.bind(session_id)
			.all<{ id: string; session_id: string; text: string; order_index: number }>();

		const questions = questionsResult.results || [];

		const questionsWithResults = await Promise.all(
			questions.map(async (q) => {
				const results = await getQuestionResults(db, q.id);
				return {
					...q,
					options: results.options,
					total_votes: results.total_votes,
				};
			})
		);

		const participant_count = await getSessionParticipantCount(db, session_id);

		return successResponse({
			session,
			questions: questionsWithResults,
			participant_count,
		});
	});
}
