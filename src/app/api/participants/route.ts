import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getSessionByCode, createParticipant } from '@/lib/queries';
import { withApiHandler, validateRequiredFields, errorResponse, successResponse } from '@/lib/api-helpers';
import type { ApiResponse, JoinSessionRequest, JoinSessionResponse } from '@/types';

export async function POST(
	request: NextRequest
): Promise<NextResponse<ApiResponse<JoinSessionResponse>>> {
	return withApiHandler(async () => {
		const body: JoinSessionRequest = await request.json();

		const validation = validateRequiredFields(body as unknown as Record<string, unknown>, ['code', 'username', 'device_token']);
		if (!validation.valid) {
			return errorResponse(validation.error, 400);
		}

		const db = getDb();
		const session = await getSessionByCode(db, body.code);

		if (!session) {
			return errorResponse('Session not found', 404);
		}

		if (session.status === 'ended') {
			return errorResponse('This session has ended', 400);
		}

		const participant = await createParticipant(db, session.id, body.device_token, body.username);

		return successResponse({ participant, session });
	});
}
