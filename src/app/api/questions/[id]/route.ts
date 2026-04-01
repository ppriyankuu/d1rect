import { NextRequest, NextResponse } from 'next/server';
import type { D1Database } from '@cloudflare/workers-types';
import { getDb, getCookie } from '@/lib/db';
import { getSessionById, getQuestionsBySession } from '@/lib/queries';
import { withApiHandler, errorResponse, successResponse } from '@/lib/api-helpers';
import type { ApiResponse, Question } from '@/types';

/**
 * Verifies host access and returns session info or error response
 */
async function verifyHostForQuestion(db: D1Database, questionId: string, cookies: string | null): Promise<
	{ success: true; session_id: string } | { success: false; response: Response }
> {
	const question = await db
		.prepare('SELECT * FROM questions WHERE id = ?')
		.bind(questionId)
		.first<{ session_id: string }>();

	if (!question) {
		return { success: false, response: errorResponse('Question not found', 404) };
	}

	const session = await getSessionById(db, question.session_id);

	if (!session) {
		return { success: false, response: errorResponse('Session not found', 404) };
	}

	const hostToken = getCookie(cookies, 'host_token');

	if (hostToken !== session.host_token) {
		return { success: false, response: errorResponse('Unauthorized', 401) };
	}

	return { success: true, session_id: question.session_id };
}

// DELETE /api/questions/[id]
export async function DELETE(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<ApiResponse<void>>> {
	return withApiHandler(async () => {
		const { id } = await params;
		const db = getDb();

		const verification = await verifyHostForQuestion(db, id, request.headers.get('cookie'));
		if (!verification.success) {
			return verification.response as NextResponse<ApiResponse<void>>;
		}

		// Delete options first
		await db.prepare('DELETE FROM options WHERE question_id = ?').bind(id).run();

		// Delete votes for this question
		await db.prepare('DELETE FROM votes WHERE question_id = ?').bind(id).run();

		// Delete question
		await db.prepare('DELETE FROM questions WHERE id = ?').bind(id).run();

		// Reorder remaining questions
		const remainingQuestions = await getQuestionsBySession(db, verification.session_id);
		for (let i = 0; i < remainingQuestions.length; i++) {
			await db
				.prepare('UPDATE questions SET order_index = ? WHERE id = ?')
				.bind(i, remainingQuestions[i].id)
				.run();
		}

		return successResponse(undefined as void);
	});
}
