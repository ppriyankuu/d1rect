'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, Badge, Modal, Button } from '@/components/ui';
import { SessionResults, OptionWithVotes, Voter } from '@/types';

export default function ParticipantResults() {
	const params = useParams();
	const participantId = params.participantId as string;

	const router = useRouter();

	const [results, setResults] = useState<SessionResults | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [selectedOption, setSelectedOption] = useState<OptionWithVotes | null>(null);

	useEffect(() => {
		fetchResults();
		const interval = setInterval(fetchResults, 5000);
		return () => clearInterval(interval);
	}, [participantId]);

	const fetchResults = async () => {
		try {
			// First get participant to find session
			const participantResponse = await fetch(`/api/participants/${participantId}`);
			const participantData: { success: boolean; data?: { participant: { session_id: string } }; error?: string } = await participantResponse.json();

			if (!participantData.success) return;

			const sessionId = participantData.data?.participant.session_id;

			// Then get results
			const response = await fetch(`/api/poll/results?session_id=${sessionId}`);
			const data: { success: boolean; data?: SessionResults; error?: string } = await response.json();
			if (data.success) {
				setResults(data.data ?? null);
			}
		} catch (error) {
			console.error('Failed to fetch results:', error);
		} finally {
			setIsLoading(false);
		}
	};

	const handleOptionClick = (option: OptionWithVotes) => {
		setSelectedOption(option);
	};

	if (isLoading || !results) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<div className="text-center">
					<div className="w-8 h-8 border-4 border-[#a855f7] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
					<p className="text-[#a1a1aa]">Loading results...</p>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen p-4 pt-6 pb-6 md:p-8">
			<div className="max-w-5xl mx-auto">
				{/* Header */}
				<div className="mb-8 mt-4">
					<div className="flex items-center justify-between mb-4">
						<h1 className="text-3xl font-bold">Results</h1>
						<Button
							variant="secondary"
							onClick={() => router.push('/')}
						>
							Back to Home
						</Button>
					</div>
					<div className="flex items-center gap-3 flex-wrap">
						<Badge variant={results.session.status === 'ended' ? 'danger' : 'success'}>
							{results.session.status === 'ended' ? 'Ended' : 'Live'}
						</Badge>
						<Badge variant="primary">Room: {results.session.code}</Badge>
						<span className="text-[#a1a1aa]">
							Host: {results.session.host_name}
						</span>
						<span className="text-[#a1a1aa]">
							{results.participant_count} participant{results.participant_count !== 1 ? 's' : ''}
						</span>
					</div>
				</div>

				{/* Results */}
				<div className="space-y-6">
					{results.questions.map((question, qIndex) => (
						<Card key={question.id} className="p-6">
							<div className="mb-6">
								<div className="flex items-center gap-2 mb-2">
									<Badge variant="primary">Question {qIndex + 1}</Badge>
									<Badge>{question.total_votes} vote{question.total_votes !== 1 ? 's' : ''}</Badge>
								</div>
								<h2 className="text-xl font-semibold">{question.text}</h2>
							</div>

							<div className="space-y-3">
								{question.options.map((option) => (
									<div
										key={option.id}
										className="cursor-pointer"
										onClick={() => handleOptionClick(option)}
									>
										<div className="flex items-center justify-between mb-1">
											<span className="text-sm font-medium">{option.text}</span>
											<span className="text-sm text-[#a1a1aa]">
												{option.votes} vote{option.votes !== 1 ? 's' : ''} ({option.percentage}%)
											</span>
										</div>
										<div className="relative h-10 bg-[#27272a] rounded-lg overflow-hidden">
											<div
												className="absolute inset-y-0 left-0 bg-linear-to-r from-[#a855f7] to-[#c084fc] transition-all duration-500"
												style={{ width: `${option.percentage}%` }}
											/>
											<div className="absolute inset-0 flex items-center justify-center">
												{option.percentage > 15 && (
													<span className="text-sm font-semibold text-white drop-shadow-lg">
														{option.percentage}%
													</span>
												)}
											</div>
										</div>
									</div>
								))}
							</div>
						</Card>
					))}
				</div>

				{/* Voter Detail Modal */}
				<Modal
					isOpen={selectedOption !== null}
					onClose={() => setSelectedOption(null)}
					title={selectedOption?.text}
					size="lg"
				>
					{selectedOption && (
						<div className="space-y-4">
							<div className="flex items-center justify-between">
								<span className="text-[#a1a1aa]">
									{selectedOption.votes} vote{selectedOption.votes !== 1 ? 's' : ''}
								</span>
								<Badge variant="primary">{selectedOption.percentage}%</Badge>
							</div>

							{selectedOption.voters.length === 0 ? (
								<p className="text-[#a1a1aa] text-center py-4">No votes yet</p>
							) : (
								<div className="max-h-64 overflow-y-auto space-y-2">
									{selectedOption.voters.map((voter, index) => (
										<div
											key={voter.id}
											className="flex items-center justify-between p-3 bg-[#27272a] rounded-lg"
										>
											<div className="flex items-center gap-3">
												<div className="w-8 h-8 rounded-full bg-[#a855f7]/20 flex items-center justify-center">
													<span className="text-sm font-semibold text-[#a855f7]">
														{index + 1}
													</span>
												</div>
												<span className="font-medium">{voter.username}</span>
											</div>
											<span className="text-sm text-[#a1a1aa]">
												{new Date(voter.voted_at * 1000).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true })}
											</span>
										</div>
									))}
								</div>
							)}
						</div>
					)}
				</Modal>
			</div>
		</div>
	);
}
