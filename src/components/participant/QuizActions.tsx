import { Button } from '@/components/ui';

interface QuizActionsProps {
	currentIndex: number;
	totalQuestions: number;
	hasVoted: boolean;
	isSubmitting: boolean;
	onPrevious: () => void;
	onNext: () => void;
	onSkip: () => void;
	onSubmit: () => void;
	onSeeResults: () => void;
}

export function QuizActions({
	currentIndex,
	totalQuestions,
	hasVoted,
	isSubmitting,
	onPrevious,
	onNext,
	onSkip,
	onSubmit,
	onSeeResults,
}: QuizActionsProps) {
	const isLastQuestion = currentIndex >= totalQuestions - 1;

	return (
		<div className="flex items-center justify-between">
			<Button
				variant="secondary"
				onClick={onPrevious}
				disabled={currentIndex === 0}
			>
				Previous
			</Button>

			{hasVoted ? (
				isLastQuestion ? (
					<Button onClick={onSeeResults} variant="primary">
						See Results
					</Button>
				) : (
					<Button onClick={onNext}>
						Next Question
					</Button>
				)
			) : (
				<div className="flex gap-2">
					<Button
						variant="secondary"
						onClick={onSkip}
						disabled={isLastQuestion}
					>
						Skip
					</Button>
					<Button
						onClick={onSubmit}
						disabled={isSubmitting}
						isLoading={isSubmitting}
					>
						Submit
					</Button>
				</div>
			)}
		</div>
	);
}
