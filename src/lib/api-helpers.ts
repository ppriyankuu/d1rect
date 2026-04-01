import { NextResponse } from 'next/server';
import type { ApiResponse } from '@/types';

/**
 * Wraps an async handler with standard error handling
 */
export function withApiHandler<T>(
	handler: () => Promise<NextResponse<ApiResponse<T>>>
): Promise<NextResponse<ApiResponse<T>>> {
	return handler().catch((error) => {
		console.error('Error in API handler:', error);
		return NextResponse.json(
			{ success: false, error: 'An unexpected error occurred' },
			{ status: 500 }
		);
	});
}

/**
 * Creates a standardized error response
 */
export function errorResponse(
	message: string,
	status: number = 500
): NextResponse<ApiResponse<never>> {
	return NextResponse.json(
		{ success: false, error: message },
		{ status }
	);
}

/**
 * Creates a standardized success response
 */
export function successResponse<T>(data: T): NextResponse<ApiResponse<T>> {
	return NextResponse.json({ success: true, data });
}

/**
 * Validates that required fields are present in an object
 */
export function validateRequiredFields(
	obj: Record<string, unknown>,
	fields: string[],
	customMessage?: string
): { valid: false; error: string } | { valid: true } {
	for (const field of fields) {
		const value = obj[field];
		if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '')) {
			return {
				valid: false,
				error: customMessage || `${field} is required`,
			};
		}
	}
	return { valid: true };
}
