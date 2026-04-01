import type { Question, Option } from '@/types';

interface QuestionCardProps {
	question: Question;
	selectedOption: string | null;
	hasVoted: boolean;
	onSelectOption: (optionId: string) => void;
}

export function QuestionCard({
	question,
	selectedOption,
	hasVoted,
	onSelectOption,
}: QuestionCardProps) {
	return (
		<div className="p-6 rounded-lg border border-[#27272a] bg-[#18181b]">
			<h2 className="text-xl font-semibold mb-6">
				{question.text}
			</h2>

			<div className="space-y-3">
				{question.options?.map((option) => (
					<OptionButton
						key={option.id}
						option={option}
						isSelected={selectedOption === option.id}
						hasVoted={hasVoted}
						onSelect={() => onSelectOption(option.id)}
					/>
				))}
			</div>
		</div>
	);
}

interface OptionButtonProps {
	option: Option;
	isSelected: boolean;
	hasVoted: boolean;
	onSelect: () => void;
}

function OptionButton({ option, isSelected, hasVoted, onSelect }: OptionButtonProps) {
	const isDisabled = hasVoted;

	return (
		<div
			onClick={!isDisabled ? onSelect : undefined}
			className={`p-4 rounded-xl border-2 transition-all duration-200 ${isSelected
					? 'border-[#a855f7] bg-[#a855f7]/10'
					: 'border-[#27272a] bg-[#18181b]'
				} ${isDisabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:border-[#3f3f46]'}`}
		>
			<div className="flex items-center gap-3">
				<div
					className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${isSelected
							? 'border-[#a855f7] bg-[#a855f7]'
							: 'border-[#71717a]'
						}`}
				>
					{isSelected && (
						<svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
							<path
								fillRule="evenodd"
								d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
								clipRule="evenodd"
							/>
						</svg>
					)}
				</div>
				<span className="flex-1">{option.text}</span>
			</div>
		</div>
	);
}
