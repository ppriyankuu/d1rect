import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getParticipantById, createVote, getVoteByParticipantAndQuestion, getSessionById } from '@/lib/queries';
import { withApiHandler, validateRequiredFields, errorResponse, successResponse } from '@/lib/api-helpers';
import type { ApiResponse, Vote, SubmitVoteRequest } from '@/types';

export async function POST(
	request: NextRequest
): Promise<NextResponse<ApiResponse<Vote>>> {
	return withApiHandler(async () => {
		const body: SubmitVoteRequest = await request.json();

		const validation = validateRequiredFields(body as unknown as Record<string, unknown>, ['participant_id', 'question_id', 'option_id']);
		if (!validation.valid) {
			return errorResponse(validation.error, 400);
		}

		const db = getDb();
		const participant = await getParticipantById(db, body.participant_id);

		if (!participant) {
			return errorResponse('Participant not found', 404);
		}

		const session = await getSessionById(db, participant.session_id);

		if (!session || session.status !== 'live') {
			return errorResponse('Session is not live', 400);
		}

		const vote = await createVote(db, body.participant_id, body.option_id, body.question_id);
		return successResponse(vote);
	});
}

// GET /api/votes?participant_id=xxx&question_id=xxx
export async function GET(
	request: NextRequest
): Promise<NextResponse<ApiResponse<Vote | null>>> {
	return withApiHandler(async () => {
		const { searchParams } = new URL(request.url);
		const participant_id = searchParams.get('participant_id');
		const question_id = searchParams.get('question_id');

		if (!participant_id || !question_id) {
			return errorResponse('Participant ID and question ID are required', 400);
		}

		const db = getDb();
		const vote = await getVoteByParticipantAndQuestion(db, participant_id, question_id);

		return successResponse(vote || null);
	});
}
