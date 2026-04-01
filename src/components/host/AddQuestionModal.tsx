'use client';

import { useState } from 'react';
import { Button, Input, Modal } from '@/components/ui';

interface AddQuestionModalProps {
	isOpen: boolean;
	onClose: () => void;
	onAdd: (text: string, options: string[]) => Promise<void>;
}

export function AddQuestionModal({ isOpen, onClose, onAdd }: AddQuestionModalProps) {
	const [questionText, setQuestionText] = useState('');
	const [options, setOptions] = useState(['', '']);

	const handleAddOption = () => {
		setOptions([...options, '']);
	};

	const handleRemoveOption = (index: number) => {
		if (options.length > 2) {
			setOptions(options.filter((_, i) => i !== index));
		}
	};

	const handleOptionChange = (index: number, value: string) => {
		const updated = [...options];
		updated[index] = value;
		setOptions(updated);
	};

	const handleSubmit = async () => {
		const filteredOptions = options.filter((o) => o.trim());
		if (!questionText.trim() || filteredOptions.length < 2) return;

		await onAdd(questionText, filteredOptions);
		setQuestionText('');
		setOptions(['', '']);
		onClose();
	};

	const isValid = questionText.trim() && options.filter((o) => o.trim()).length >= 2;

	return (
		<Modal isOpen={isOpen} onClose={onClose} title="Add Question" size="lg">
			<div className="space-y-4">
				<Input
					label="Question"
					placeholder="Enter your question"
					value={questionText}
					onChange={(e) => setQuestionText(e.target.value)}
				/>

				<div>
					<label className="block text-sm font-medium text-[#a1a1aa] mb-2">
						Options
					</label>
					<div className="space-y-2">
						{options.map((option, index) => (
							<div key={index} className="flex gap-2">
								<Input
									placeholder={`Option ${index + 1}`}
									value={option}
									onChange={(e) => handleOptionChange(index, e.target.value)}
								/>
								{options.length > 2 && (
									<Button
										variant="ghost"
										onClick={() => handleRemoveOption(index)}
										className="px-3"
									>
										<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
										</svg>
									</Button>
								)}
							</div>
						))}
					</div>
					<Button
						variant="secondary"
						onClick={handleAddOption}
						className="mt-2"
						size="sm"
					>
						Add Option
					</Button>
				</div>

				<div className="flex justify-end gap-3 pt-4">
					<Button variant="ghost" onClick={onClose}>
						Cancel
					</Button>
					<Button onClick={handleSubmit} disabled={!isValid}>
						Add Question
					</Button>
				</div>
			</div>
		</Modal>
	);
}
