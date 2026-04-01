import { NextRequest, NextResponse } from 'next/server';
import { getDb, generateRoomCode, generateHostToken, setCookie } from '@/lib/db';
import { createSession } from '@/lib/queries';
import { withApiHandler, validateRequiredFields, errorResponse, successResponse } from '@/lib/api-helpers';
import type { CreateSessionRequest, CreateSessionResponse, ApiResponse } from '@/types';

export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse<CreateSessionResponse>>> {
	return withApiHandler(async () => {
		const body: CreateSessionRequest = await request.json();

		const validation = validateRequiredFields(body as unknown as Record<string, unknown>, ['host_name', 'time_limit']);
		if (!validation.valid) {
			return errorResponse(validation.error, 400);
		}

		const db = getDb();
		const code = generateRoomCode();
		const host_token = generateHostToken();
		const session = await createSession(db, body.host_name, body.time_limit, host_token, code);

		const response = successResponse({ session, code });
		response.headers.set('Set-Cookie', setCookie('host_token', host_token, 86400 * 7));
		return response;
	});
}
