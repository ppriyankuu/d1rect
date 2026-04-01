import { Button, Timer, Badge } from '@/components/ui';
import type { Session } from '@/types';

interface SessionControlsProps {
	session: Session;
	timeRemaining: number | null;
	isPublishing: boolean;
	isEnding: boolean;
	onPublish: () => void;
	onEnd: () => void;
	onBackToHome: () => void;
	onDelete: () => void;
}

export function SessionControls({
	session,
	timeRemaining,
	isPublishing,
	isEnding,
	onPublish,
	onEnd,
	onBackToHome,
	onDelete,
}: SessionControlsProps) {
	const isLive = session.status === 'live';
	const isEnded = session.status === 'ended';

	return (
		<div className="flex items-center gap-3">
			{isLive && timeRemaining !== null && (
				<Timer seconds={timeRemaining} size="sm" />
			)}

			{!isEnded && (
				<>
					{isLive ? (
						<Button
							variant="danger"
							onClick={onEnd}
							isLoading={isEnding}
						>
							End Session
						</Button>
					) : (
						<Button
							onClick={onPublish}
							isLoading={isPublishing}
						>
							Publish
						</Button>
					)}
				</>
			)}

			<Button variant="ghost" onClick={onBackToHome}>
				Back to Home
			</Button>
			<Button variant="ghost" onClick={onDelete}>
				Delete
			</Button>
		</div>
	);
}

interface SessionHeaderProps {
	session: Session;
	isLive: boolean;
	isEnded: boolean;
	onCopyCode: () => void;
	copied: boolean;
}

export function SessionHeader({ session, isLive, isEnded, onCopyCode, copied }: SessionHeaderProps) {
	return (
		<div>
			<h1 className="text-3xl font-bold mb-2">
				Host Dashboard
			</h1>
			<div className="flex items-center gap-3">
				<Badge variant={isLive ? 'success' : isEnded ? 'danger' : 'warning'}>
					{isLive ? 'Live' : isEnded ? 'Ended' : 'Pending'}
				</Badge>
				<div className="flex items-center gap-2 text-[#a1a1aa]">
					<span>Room Code:</span>
					<span className="font-mono text-[#fafafa]">{session.code}</span>
					<button
						onClick={onCopyCode}
						className="p-1 hover:bg-[#27272a] rounded transition-colors"
						title="Copy code"
					>
						{copied ? (
							<svg className="w-4 h-4 text-[#22c55e]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
							</svg>
						) : (
							<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
							</svg>
						)}
					</button>
				</div>
			</div>
		</div>
	);
}
