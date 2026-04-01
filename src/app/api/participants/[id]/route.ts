import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getParticipantById } from '@/lib/queries';
import { withApiHandler, errorResponse, successResponse } from '@/lib/api-helpers';
import type { ApiResponse, Participant } from '@/types';

// GET /api/participants/[id]
export async function GET(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<ApiResponse<{ participant: Participant; session: any }>>> {
	return withApiHandler(async () => {
		const { id } = await params;
		const db = getDb();

		const participant = await getParticipantById(db, id);

		if (!participant) {
			return errorResponse('Participant not found', 404);
		}

		const session = await db
			.prepare('SELECT * FROM sessions WHERE id = ?')
			.bind(participant.session_id)
			.first();

		return successResponse({ participant, session });
	});
}
