import type { Question } from '@/types';

interface QuizProgressProps {
	questions: Question[];
	currentIndex: number;
	selectedOptionId: string | null;
}

export function QuizProgress({ questions, currentIndex, selectedOptionId }: QuizProgressProps) {
	const answeredCount = questions.filter(
		(_, i) => i <= currentIndex && questions[i].options?.some(o => o.id === selectedOptionId)
	).length;

	return (
		<div className="mb-8">
			<div className="flex items-center justify-between mb-2">
				<span className="text-sm text-[#a1a1aa]">
					Question {currentIndex + 1} of {questions.length}
				</span>
				<span className="text-sm text-[#a1a1aa]">
					{answeredCount} answered
				</span>
			</div>
			<div className="flex gap-1">
				{questions.map((_, index) => (
					<div
						key={index}
						className={`flex-1 h-2 rounded-full transition-all duration-300 ${
							index === currentIndex
								? 'bg-[#a855f7]'
								: index < currentIndex
									? 'bg-[#a855f7]/50'
									: 'bg-[#27272a]'
						}`}
					/>
				))}
			</div>
		</div>
	);
}
