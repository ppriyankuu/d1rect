'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button, Card, Badge, Modal } from '@/components/ui';
import { SessionResults, OptionWithVotes, Voter } from '@/types';

export default function HostResults() {
	const router = useRouter();
	const params = useParams();
	const sessionId = params.sessionId as string;

	const [results, setResults] = useState<SessionResults | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [selectedOption, setSelectedOption] = useState<OptionWithVotes | null>(null);
	const [isDeleting, setIsDeleting] = useState(false);
	const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
	const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
	const [pendingRoute, setPendingRoute] = useState<string | null>(null);
	const [isUnauthorized, setIsUnauthorized] = useState(false);

	useEffect(() => {
		fetchResults();
		const interval = setInterval(fetchResults, 3000);
		return () => clearInterval(interval);
	}, [sessionId]);

	// Check for unauthorized access
	useEffect(() => {
		if (!isLoading && !results) {
			// Try to fetch session directly to check if it's an auth issue
			fetch(`/api/sessions/${sessionId}`)
				.then(res => res.json())
				.then((data: any) => {
					if (data.error === 'Unauthorized') {
						setIsUnauthorized(true);
					}
				});
		}
	}, [isLoading, results, sessionId]);

	const fetchResults = async () => {
		try {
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

	const handleDeleteSession = async () => {
		setIsDeleting(true);

		try {
			const response = await fetch(`/api/sessions/${sessionId}`, {
				method: 'DELETE',
			});

			const data: { success: boolean; error?: string } = await response.json();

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

	const handleLeaveSession = async () => {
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

			const data: { success: boolean; error?: string } = await response.json();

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

	const handleOptionClick = (option: OptionWithVotes) => {
		setSelectedOption(option);
	};

	if (isUnauthorized) {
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
								You are not authorized to access this host results page. Only the host who created the session can access this page.
							</p>
						</div>
						<Button onClick={() => router.push('/')}>
							Go to Home
						</Button>
					</Card>
				</div>
			</div>
		);
	}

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

	// Redirect if session is still pending (shouldn't happen due to useEffect, but safety check)
	if (results.session.status === 'pending') {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<div className="text-center">
					<div className="w-8 h-8 border-4 border-[#a855f7] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
					<p className="text-[#a1a1aa]">Redirecting...</p>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen p-4 pt-6 pb-6 md:p-8">
			<div className="max-w-5xl mx-auto">
				{/* Header */}
				<div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 mt-4">
					<div>
						<h1 className="text-3xl font-bold mb-2">Results</h1>
						<div className="flex flex-wrap items-center gap-3">
							<Badge variant={results.session.status === 'ended' ? 'danger' : 'success'}>
								{results.session.status === 'ended' ? 'Ended' : 'Live'}
							</Badge>
							<div className="flex items-center gap-2 px-3 py-1 bg-[#27272a] rounded-full">
								<span className="text-sm text-[#a1a1aa]">Room:</span>
								<span className="font-mono text-sm font-semibold text-[#fafafa]">{results.session.code}</span>
							</div>
							<span className="text-sm text-[#a1a1aa]">
								Host: {results.session.host_name}
							</span>
							<span className="text-sm text-[#a1a1aa]">
								{results.participant_count} participant{results.participant_count !== 1 ? 's' : ''}
							</span>
						</div>
					</div>

					<div className="flex items-center gap-3">
						<Button variant="ghost" onClick={handleNavigateHome}>
							Back to Home
						</Button>
						<Button variant="danger" onClick={() => setShowDeleteConfirm(true)} isLoading={isDeleting}>
							Delete Session
						</Button>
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

				{/* Delete Confirmation Modal */}
				<Modal
					isOpen={showDeleteConfirm}
					onClose={() => setShowDeleteConfirm(false)}
					title="Delete Session"
				>
					<div className="space-y-4">
						<p className="text-[#a1a1aa]">
							Are you sure you want to delete this session? <br /> This action cannot be undone and all data will be permanently removed.
						</p>
						<div className="flex justify-end gap-3">
							<Button variant="ghost" onClick={() => setShowDeleteConfirm(false)}>
								Cancel
							</Button>
							<Button variant="danger" onClick={handleDeleteSession} isLoading={isDeleting}>
								Delete
							</Button>
						</div>
					</div>
				</Modal>

				{/* Leave Confirmation Modal */}
				<Modal
					isOpen={showLeaveConfirm}
					onClose={() => setShowLeaveConfirm(false)}
					title="Leave Dashboard?"
				>
					<div className="space-y-4">
						<div className="flex items-start gap-3 p-4 bg-[#27272a] rounded-lg">
							<svg className="w-6 h-6 text-[#f59e0b] shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
							</svg>
							<div>
								<p className="text-[#fafafa] font-medium mb-1">Session still active</p>
								<p className="text-[#a1a1aa] text-sm">
									Please delete your session if you're done with it. This will permanently remove all questions, participants, and votes.
								</p>
							</div>
						</div>
						<div className="flex justify-end gap-3 pt-2">
							<Button variant="ghost" onClick={handleLeaveSession}>
								Leave Session
							</Button>
							<Button variant="danger" onClick={handleDeleteAndLeave} isLoading={isDeleting}>
								Delete & Leave
							</Button>
						</div>
					</div>
				</Modal>
			</div>
		</div>
	);
}
