import { Badge } from '@/components/ui';
import type { Question as QuestionType } from '@/types';

interface QuestionListProps {
	questions: QuestionType[];
	isEnded: boolean;
	onDeleteQuestion: (questionId: string) => void;
}

export function QuestionList({ questions, isEnded, onDeleteQuestion }: QuestionListProps) {
	if (questions.length === 0) {
		return null;
	}

	return (
		<div className="space-y-3">
			{questions.map((question, index) => (
				<QuestionCard
					key={question.id}
					question={question}
					index={index}
					isEnded={isEnded}
					onDelete={onDeleteQuestion}
				/>
			))}
		</div>
	);
}

interface QuestionCardProps {
	question: QuestionType;
	index: number;
	isEnded: boolean;
	onDelete: (questionId: string) => void;
}

function QuestionCard({ question, index, isEnded, onDelete }: QuestionCardProps) {
	return (
		<div className="p-4 rounded-lg border border-[#27272a] bg-[#18181b]">
			<div className="flex items-start justify-between gap-4">
				<div className="flex-1">
					<div className="flex items-center gap-2 mb-2">
						<Badge variant="primary">Q{index + 1}</Badge>
						<span className="text-[#a1a1aa] text-sm">
							{question.options?.length || 0} options
						</span>
					</div>
					<p className="text-[#fafafa]">{question.text}</p>
				</div>
				{!isEnded && (
					<button
						onClick={() => onDelete(question.id)}
						className="p-2 text-[#a1a1aa] hover:text-[#ef4444] transition-colors"
					>
						<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
						</svg>
					</button>
				)}
			</div>
		</div>
	);
}
