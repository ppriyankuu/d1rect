'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button, Input, Card, Modal, Badge, Timer } from '@/components/ui';
import {
	QuestionList,
	AddQuestionModal,
	SessionControls,
	SessionHeader,
	DeleteConfirmModal,
	LeaveConfirmModal,
} from '@/components/host';
import { usePollStatus } from '@/hooks/usePollStatus';
import type { Session, Question } from '@/types';

export default function HostDashboard() {
	const router = useRouter();
	const params = useParams();
	const sessionId = params.sessionId as string;

	const { session, timeRemaining, isLoading, error } = usePollStatus({
		sessionId,
		interval: 3000,
	});

	const [questions, setQuestions] = useState<Question[]>([]);
	const [isAddingQuestion, setIsAddingQuestion] = useState(false);
	const [isPublishing, setIsPublishing] = useState(false);
	const [isEnding, setIsEnding] = useState(false);
	const [isDeleting, setIsDeleting] = useState(false);
	const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
	const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
	const [pendingRoute, setPendingRoute] = useState<string | null>(null);
	const [copied, setCopied] = useState(false);
	const [isUnauthorized, setIsUnauthorized] = useState(false);

	useEffect(() => {
		if (error?.includes('Unauthorized')) {
			setIsUnauthorized(true);
		}
	}, [error]);

	useEffect(() => {
		if (sessionId) {
			fetchQuestions();
		}
	}, [sessionId]);

	if (isUnauthorized) {
		return <UnauthorizedView onGoHome={() => router.push('/')} />;
	}

	const fetchQuestions = async () => {
		try {
			const response = await fetch(`/api/questions?session_id=${sessionId}`);
			const data = await response.json() as { success: boolean; data?: Question[] };
			if (data.success) {
				setQuestions(data.data ?? []);
			}
		} catch (error) {
			console.error('Failed to fetch questions:', error);
		}
	};

	const handleAddQuestion = async (text: string, options: string[]) => {
		try {
			const response = await fetch('/api/questions', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					session_id: sessionId,
					text,
					options,
				}),
			});

			const data = await response.json() as { success: boolean };
			if (data.success) {
				fetchQuestions();
			}
		} catch (error) {
			console.error('Failed to add question:', error);
		}
	};

	const handleDeleteQuestion = async (questionId: string) => {
		try {
			const response = await fetch(`/api/questions/${questionId}`, {
				method: 'DELETE',
			});
			const data = await response.json() as { success: boolean };
			if (data.success) {
				fetchQuestions();
			}
		} catch (error) {
			console.error('Failed to delete question:', error);
		}
	};

	const handlePublish = async () => {
		if (questions.length === 0) return;
		setIsPublishing(true);

		try {
			const response = await fetch(`/api/sessions/${sessionId}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ status: 'live' }),
			});

			const data = await response.json() as { success: boolean };
			if (data.success) {
				router.push(`/host/${sessionId}/results`);
			}
		} catch (error) {
			console.error('Failed to publish:', error);
		} finally {
			setIsPublishing(false);
		}
	};

	const handleEndSession = async () => {
		setIsEnding(true);
		try {
			const response = await fetch(`/api/sessions/${sessionId}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ status: 'ended' }),
			});
			const data = await response.json() as { success: boolean };
			if (data.success) {
				router.push(`/host/${sessionId}/results`);
			}
		} catch (error) {
			console.error('Failed to end session:', error);
		} finally {
			setIsEnding(false);
		}
	};

	const handleDeleteSession = async () => {
		setIsDeleting(true);
		try {
			const response = await fetch(`/api/sessions/${sessionId}`, {
				method: 'DELETE',
			});
			const data = await response.json() as { success: boolean };
			if (data.success) {
				router.push('/');
			}
		} catch (error) {
			console.error('Failed to delete session:', error);
		} finally {
			setIsDeleting(false);
			setShowDeleteConfirm(false);
		}
	};

	const handleLeaveSession = () => {
		setShowLeaveConfirm(false);
		if (pendingRoute) {
			router.push(pendingRoute);
		}
	};

	const handleDeleteAndLeave = async () => {
		setIsDeleting(true);
		try {
			const response = await fetch(`/api/sessions/${sessionId}`, {
				method: 'DELETE',
			});
			const data = await response.json() as { success: boolean };
			if (data.success) {
				setShowLeaveConfirm(false);
				if (pendingRoute) {
					router.push(pendingRoute);
				}
			}
		} catch (error) {
			console.error('Failed to delete session:', error);
		} finally {
			setIsDeleting(false);
		}
	};

	const handleNavigateHome = () => {
		setPendingRoute('/');
		setShowLeaveConfirm(true);
	};

	const handleCopyCode = async () => {
		if (session) {
			await navigator.clipboard.writeText(session.code);
			setCopied(true);
			setTimeout(() => setCopied(false), 2000);
		}
	};

	if (isLoading || !session) {
		return <LoadingView />;
	}

	const isLive = session.status === 'live';
	const isEnded = session.status === 'ended';

	return (
		<div className="min-h-screen p-4 pt-6 pb-6 md:p-8">
			<div className="max-w-5xl mx-auto">
				{/* Header */}
				<div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 mt-4">
					<SessionHeader
						session={session}
						isLive={isLive}
						isEnded={isEnded}
						onCopyCode={handleCopyCode}
						copied={copied}
					/>
					<SessionControls
						session={session}
						timeRemaining={timeRemaining}
						isPublishing={isPublishing}
						isEnding={isEnding}
						onPublish={handlePublish}
						onEnd={handleEndSession}
						onBackToHome={handleNavigateHome}
						onDelete={() => setShowDeleteConfirm(true)}
					/>
				</div>

				{/* Questions */}
				<div className="space-y-4">
					<div className="flex items-center justify-between">
						<h2 className="text-xl font-semibold">
							Questions ({questions.length})
						</h2>
						{!isEnded && (
							<Button
								variant="secondary"
								onClick={() => setIsAddingQuestion(true)}
							>
								Add Question
							</Button>
						)}
					</div>

					{questions.length === 0 ? (
						<EmptyQuestionsState onAdd={() => setIsAddingQuestion(true)} />
					) : (
						<QuestionList
							questions={questions}
							isEnded={isEnded}
							onDeleteQuestion={handleDeleteQuestion}
						/>
					)}
				</div>

				{/* Modals */}
				<AddQuestionModal
					isOpen={isAddingQuestion}
					onClose={() => setIsAddingQuestion(false)}
					onAdd={handleAddQuestion}
				/>
				<DeleteConfirmModal
					isOpen={showDeleteConfirm}
					onClose={() => setShowDeleteConfirm(false)}
					onDelete={handleDeleteSession}
					isDeleting={isDeleting}
				/>
				<LeaveConfirmModal
					isOpen={showLeaveConfirm}
					onClose={() => setShowLeaveConfirm(false)}
					onLeave={handleLeaveSession}
					onDeleteAndLeave={handleDeleteAndLeave}
					isDeleting={isDeleting}
				/>
			</div>
		</div>
	);
}

function LoadingView() {
	return (
		<div className="min-h-screen flex items-center justify-center">
			<div className="text-center">
				<div className="w-8 h-8 border-4 border-[#a855f7] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
				<p className="text-[#a1a1aa]">Loading...</p>
			</div>
		</div>
	);
}

function UnauthorizedView({ onGoHome }: { onGoHome: () => void }) {
	return (
		<div className="min-h-screen flex items-center justify-center p-4">
			<div className="max-w-md w-full">
				<Card className="p-8 text-center">
					<div className="mb-6">
						<div className="w-16 h-16 rounded-full bg-[#ef4444]/20 flex items-center justify-center mx-auto mb-4">
							<svg className="w-8 h-8 text-[#ef4444]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
							</svg>
						</div>
						<h1 className="text-2xl font-bold mb-2">Not Authorized</h1>
						<p className="text-[#a1a1aa] mb-4">
							You are not authorized to access this host dashboard. Only the host who created the session can access this page.
						</p>
					</div>
					<Button onClick={onGoHome}>
						Go to Home
					</Button>
				</Card>
			</div>
		</div>
	);
}

function EmptyQuestionsState({ onAdd }: { onAdd: () => void }) {
	return (
		<Card className="p-8 text-center">
			<p className="text-[#a1a1aa] mb-4">
				No questions yet. Add your first question to get started.
			</p>
			<Button onClick={onAdd}>
				Add Question
			</Button>
		</Card>
	);
}
