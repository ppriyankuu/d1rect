'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Input, Card } from '@/components/ui';
import { useDeviceToken } from '@/hooks/useDeviceToken';

export default function Home() {
	const router = useRouter();
	const deviceToken = useDeviceToken();

	// Create session state
	const [isCreating, setIsCreating] = useState(false);
	const [hostName, setHostName] = useState('');
	const [timeLimit, setTimeLimit] = useState(10);
	const [createError, setCreateError] = useState('');

	// Join session state
	const [isJoining, setIsJoining] = useState(false);
	const [roomCode, setRoomCode] = useState('');
	const [participantName, setParticipantName] = useState('');
	const [joinError, setJoinError] = useState('');

	const handleCreateSession = async (e: React.FormEvent) => {
		e.preventDefault();
		setCreateError('');
		setIsCreating(true);

		try {
			const response = await fetch('/api/sessions', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ host_name: hostName, time_limit: timeLimit }),
			});

			const data: { success: boolean; data?: { session: { id: string } }; error?: string } = await response.json();

			if (data.success) {
				router.push(`/host/${data.data?.session.id}`);
			} else {
				setCreateError(data.error || 'Failed to create session');
			}
		} catch {
			setCreateError('Network error');
		} finally {
			setIsCreating(false);
		}
	};

	const handleJoinSession = async (e: React.FormEvent) => {
		e.preventDefault();
		setJoinError('');
		setIsJoining(true);

		try {
			const response = await fetch('/api/participants', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					code: roomCode.toUpperCase(),
					username: participantName,
					device_token: deviceToken || '',
				}),
			});

			const data: { success: boolean; data?: { participant: { id: string } }; error?: string } = await response.json();

			if (data.success) {
				router.push(`/participant/${data.data?.participant.id}`);
			} else {
				setJoinError(data.error || 'Failed to join session');
			}
		} catch {
			setJoinError('Network error');
		} finally {
			setIsJoining(false);
		}
	};

	return (
		<div className="min-h-screen flex items-center justify-center p-4 pt-6 pb-6">
			<div className="w-full max-w-4xl">
				{/* Header */}
				<div className="text-center mb-12 mt-4">
					<h1 className="text-5xl font-bold mb-4">
						<span className="gradient-text">d1rect</span>
					</h1>
					<p className="text-[#a1a1aa] text-lg">
						Real-time polling and quiz platform
					</p>
				</div>

				{/* Cards */}
				<div className="grid md:grid-cols-2 gap-6">
					{/* Create Session Card */}
					<Card className="p-6" hover={false}>
						<div className="mb-6">
							<h2 className="text-2xl font-semibold mb-2">Create a Session</h2>
							<p className="text-[#a1a1aa]">
								Start a quiz and share the code with participants
							</p>
						</div>

						<form onSubmit={handleCreateSession} className="space-y-4">
							<Input
								label="Your Name"
								placeholder="Enter your name"
								value={hostName}
								onChange={(e) => setHostName(e.target.value)}
								required
								disabled={isCreating}
							/>

							<div>
								<label className="block text-sm font-medium text-[#a1a1aa] mb-1.5">
									Time Limit (minutes)
								</label>
								<select
									value={timeLimit}
									onChange={(e) => setTimeLimit(Number(e.target.value))}
									className="w-full px-4 py-2.5 bg-[#18181b] border border-[#27272a] rounded-lg text-[#fafafa] focus:outline-none focus:ring-2 focus:ring-[#a855f7] focus:border-transparent transition-all duration-200"
									disabled={isCreating}
								>
									<option value={5}>5 minutes</option>
									<option value={10}>10 minutes</option>
									<option value={15}>15 minutes</option>
									<option value={30}>30 minutes</option>
									<option value={45}>45 minutes</option>
									<option value={60}>60 minutes</option>
									<option value={90}>90 minutes</option>
									<option value={120}>120 minutes</option>
								</select>
							</div>

							{createError && (
								<p className="text-sm text-[#ef4444]">{createError}</p>
							)}

							<Button
								type="submit"
								className="w-full"
								size="lg"
								isLoading={isCreating}
							>
								Create Room
							</Button>
						</form>
					</Card>

					{/* Join Session Card */}
					<Card className="p-6" hover={false}>
						<div className="mb-6">
							<h2 className="text-2xl font-semibold mb-2">Join a Session</h2>
							<p className="text-[#a1a1aa]">
								Enter the room code to participate
							</p>
						</div>

						<form onSubmit={handleJoinSession} className="space-y-4">
							<Input
								label="Room Code"
								placeholder="Enter 6-digit code"
								value={roomCode}
								onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
								required
								maxLength={6}
								disabled={isJoining}
							/>

							<Input
								label="Your Name"
								placeholder="Enter your name"
								value={participantName}
								onChange={(e) => setParticipantName(e.target.value)}
								required
								disabled={isJoining}
							/>

							{joinError && (
								<p className="text-sm text-[#ef4444]">{joinError}</p>
							)}

							<Button
								type="submit"
								className="w-full"
								size="lg"
								isLoading={isJoining}
							>
								Join Room
							</Button>
						</form>
					</Card>
				</div>

				{/* Features */}
				<div className="mt-16 grid sm:grid-cols-3 gap-6">
					<div className="text-center">
						<div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-[#a855f7]/20 flex items-center justify-center">
							<svg className="w-6 h-6 text-[#a855f7]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
							</svg>
						</div>
						<h3 className="font-semibold mb-1">Real-time Updates</h3>
						<p className="text-sm text-[#a1a1aa]">Live polling with instant results</p>
					</div>

					<div className="text-center">
						<div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-[#a855f7]/20 flex items-center justify-center">
							<svg className="w-6 h-6 text-[#a855f7]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
							</svg>
						</div>
						<h3 className="font-semibold mb-1">No Login Required</h3>
						<p className="text-sm text-[#a1a1aa]">Join instantly with just a code</p>
					</div>

					<div className="text-center">
						<div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-[#a855f7]/20 flex items-center justify-center">
							<svg className="w-6 h-6 text-[#a855f7]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
							</svg>
						</div>
						<h3 className="font-semibold mb-1">Visual Results</h3>
						<p className="text-sm text-[#a1a1aa]">Beautiful bars and analytics</p>
					</div>
				</div>
			</div>
		</div>
	);
}
