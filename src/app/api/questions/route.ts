import { NextRequest, NextResponse } from 'next/server';
import { getDb, getCookie } from '@/lib/db';
import { getSessionById, createQuestion, createOption, getQuestionsBySession, getOptionsByQuestion } from '@/lib/queries';
import { withApiHandler, validateRequiredFields, errorResponse, successResponse } from '@/lib/api-helpers';
import type { ApiResponse, Question, AddQuestionRequest } from '@/types';

// GET /api/questions?session_id=xxx
export async function GET(
	request: NextRequest
): Promise<NextResponse<ApiResponse<Question[]>>> {
	return withApiHandler(async () => {
		const { searchParams } = new URL(request.url);
		const session_id = searchParams.get('session_id');

		if (!session_id) {
			return errorResponse('Session ID is required', 400);
		}

		const db = getDb();
		const questions = await getQuestionsBySession(db, session_id);

		const questionsWithOptions = await Promise.all(
			questions.map(async (question) => {
				const options = await getOptionsByQuestion(db, question.id);
				return { ...question, options };
			})
		);

		return successResponse(questionsWithOptions);
	});
}

// POST /api/questions - Add a new question
export async function POST(
	request: NextRequest
): Promise<NextResponse<ApiResponse<Question>>> {
	return withApiHandler(async () => {
		const body: AddQuestionRequest = await request.json();

		const validation = validateRequiredFields(body as unknown as Record<string, unknown>, ['session_id', 'text', 'options']);
		if (!validation.valid) {
			return errorResponse(validation.error, 400);
		}

		if (body.options.length < 2) {
			return errorResponse('At least 2 options are required', 400);
		}

		const db = getDb();
		const session = await getSessionById(db, body.session_id);

		if (!session) {
			return errorResponse('Session not found', 404);
		}

		const cookies = request.headers.get('cookie');
		const hostToken = getCookie(cookies, 'host_token');

		if (hostToken !== session.host_token) {
			return errorResponse('Unauthorized', 401);
		}

		const existingQuestions = await getQuestionsBySession(db, body.session_id);
		const order_index = existingQuestions.length;

		const question = await createQuestion(db, body.session_id, body.text, order_index);

		for (const optionText of body.options) {
			await createOption(db, question.id, optionText);
		}

		return successResponse(question);
	});
}
