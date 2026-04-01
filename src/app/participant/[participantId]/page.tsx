'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button, Timer, Badge } from '@/components/ui';
import { QuestionCard, QuizProgress, QuizActions } from '@/components/participant';
import { usePollStatus } from '@/hooks/usePollStatus';
import type { Question, Participant, Session } from '@/types';

export default function ParticipantQuiz() {
	const router = useRouter();
	const params = useParams();
	const participantId = params.participantId as string;

	const [participant, setParticipant] = useState<Participant | null>(null);
	const [questions, setQuestions] = useState<Question[]>([]);
	const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
	const [selectedOption, setSelectedOption] = useState<string | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [hasVoted, setHasVoted] = useState(false);
	const [sessionId, setSessionId] = useState<string | null>(null);

	const { session, timeRemaining } = usePollStatus({
		sessionId,
		interval: 2000,
		enabled: sessionId !== null,
	});

	useEffect(() => {
		fetchParticipant();
	}, [participantId]);

	useEffect(() => {
		if (session) {
			setSessionId(session.id);
			if (session.status === 'ended' || (timeRemaining !== null && timeRemaining <= 0)) {
				router.push(`/participant/${participantId}/results`);
			}
		}
	}, [session, timeRemaining, participantId, router]);

	const fetchParticipant = async () => {
		try {
			const response = await fetch(`/api/participants/${participantId}`);
			const data = await response.json() as { success: boolean; data?: { participant: Participant; session: Session } };
			if (data.success && data.data) {
				setParticipant(data.data.participant);
				setSessionId(data.data.participant.session_id);
				fetchQuestions(data.data.participant.session_id);
			}
		} catch (error) {
			console.error('Failed to fetch participant:', error);
		}
	};

	const fetchQuestions = async (sid: string) => {
		try {
			const response = await fetch(`/api/questions?session_id=${sid}`);
			const data = await response.json() as { success: boolean; data?: Question[] };
			if (data.success) {
				setQuestions(data.data ?? []);
			}
		} catch (error) {
			console.error('Failed to fetch questions:', error);
		}
	};

	const fetchExistingVote = async (questionId: string) => {
		try {
			const response = await fetch(`/api/votes?participant_id=${participantId}&question_id=${questionId}`);
			const data = await response.json() as { success: boolean; data?: { option_id: string } };
			if (data.success && data.data) {
				setSelectedOption(data.data.option_id);
				setHasVoted(true);
			}
		} catch (error) {
			console.error('Failed to fetch existing vote:', error);
		}
	};

	useEffect(() => {
		if (questions.length > 0 && currentQuestionIndex < questions.length) {
			fetchExistingVote(questions[currentQuestionIndex].id);
		}
	}, [currentQuestionIndex, questions, participantId]);

	const handleSubmitVote = async () => {
		if (!selectedOption || !participant) return;

		setIsSubmitting(true);
		try {
			const response = await fetch('/api/votes', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					participant_id: participantId,
					question_id: questions[currentQuestionIndex].id,
					option_id: selectedOption,
				}),
			});

			const data = await response.json() as { success: boolean };
			if (data.success) {
				setHasVoted(true);
			}
		} catch (error) {
			console.error('Failed to submit vote:', error);
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleNextQuestion = () => {
		if (currentQuestionIndex < questions.length - 1) {
			setCurrentQuestionIndex(currentQuestionIndex + 1);
			setSelectedOption(null);
			setHasVoted(false);
		}
	};

	const handleSkipQuestion = () => {
		if (currentQuestionIndex < questions.length - 1) {
			setCurrentQuestionIndex(currentQuestionIndex + 1);
			setSelectedOption(null);
			setHasVoted(false);
		}
	};

	const handlePreviousQuestion = () => {
		if (currentQuestionIndex > 0) {
			setCurrentQuestionIndex(currentQuestionIndex - 1);
			setSelectedOption(null);
			setHasVoted(false);
		}
	};

	const handleSeeResults = () => {
		router.push(`/participant/${participantId}/results`);
	};

	if (!participant || !session) {
		return <LoadingView />;
	}

	const isEnded = session.status === 'ended';
	const currentQuestion = questions[currentQuestionIndex];

	if (isEnded) {
		router.push(`/participant/${participantId}/results`);
		return null;
	}

	return (
		<div className="min-h-screen p-4 pt-6 pb-6 md:p-8">
			<div className="max-w-3xl mx-auto">
				{/* Header */}
				<div className="flex items-center justify-between mb-8 mt-4">
					<div>
						<h1 className="text-2xl font-bold mb-1">
							{participant.username}
						</h1>
						<div className="flex items-center gap-2">
							<Badge variant="primary">Room: {session.code}</Badge>
							<span className="text-sm text-[#a1a1aa]">Host: {session.host_name}</span>
						</div>
					</div>
					{timeRemaining !== null && (
						<Timer seconds={timeRemaining} size="md" />
					)}
				</div>

				{/* Progress */}
				<QuizProgress
					questions={questions}
					currentIndex={currentQuestionIndex}
					selectedOptionId={selectedOption}
				/>

				{/* Question */}
				{currentQuestion && (
					<div className="mb-6">
						<QuestionCard
							question={currentQuestion}
							selectedOption={selectedOption}
							hasVoted={hasVoted}
							onSelectOption={setSelectedOption}
						/>
					</div>
				)}

				{/* Actions */}
				<QuizActions
					currentIndex={currentQuestionIndex}
					totalQuestions={questions.length}
					hasVoted={hasVoted}
					isSubmitting={isSubmitting}
					onPrevious={handlePreviousQuestion}
					onNext={handleNextQuestion}
					onSkip={handleSkipQuestion}
					onSubmit={handleSubmitVote}
					onSeeResults={handleSeeResults}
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
