import { useEffect, useState, useCallback } from 'react';
import { Session } from '@/types';

interface UsePollStatusOptions {
	sessionId: string | null;
	interval?: number;
	enabled?: boolean;
}

interface PollStatusData {
	session: Session | null;
	timeRemaining: number | null;
	isLoading: boolean;
	error: string | null;
}

export function usePollStatus({
	sessionId,
	interval = 3000,
	enabled = true,
}: UsePollStatusOptions): PollStatusData {
	const [session, setSession] = useState<Session | null>(null);
	const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	const fetchStatus = useCallback(async () => {
		if (!sessionId) return;

		try {
			const response = await fetch(`/api/poll/status?session_id=${sessionId}`);
			const data: { success: boolean; data?: { session: Session; time_remaining?: number }; error?: string } = await response.json();

			if (data.success && data.data) {
				setSession(data.data.session);
				setTimeRemaining(data.data.time_remaining ?? null);
				setError(null);
			} else {
				setError(data.error || 'Failed to fetch status');
			}
		} catch (err) {
			setError('Network error');
		} finally {
			setIsLoading(false);
		}
	}, [sessionId]);

	useEffect(() => {
		if (!enabled || !sessionId) return;

		fetchStatus();

		const pollInterval = setInterval(fetchStatus, interval);

		return () => clearInterval(pollInterval);
	}, [sessionId, enabled, interval, fetchStatus]);

	return { session, timeRemaining, isLoading, error };
}
