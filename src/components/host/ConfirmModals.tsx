'use client';

import { Button, Modal } from '@/components/ui';

interface DeleteConfirmModalProps {
	isOpen: boolean;
	onClose: () => void;
	onDelete: () => void;
	isDeleting: boolean;
}

export function DeleteConfirmModal({ isOpen, onClose, onDelete, isDeleting }: DeleteConfirmModalProps) {
	return (
		<Modal
			isOpen={isOpen}
			onClose={onClose}
			title="Delete Session"
		>
			<div className="space-y-4">
				<p className="text-[#a1a1aa]">
					Are you sure you want to delete this session? <br /> This action cannot be undone and all data will be permanently removed.
				</p>
				<div className="flex justify-end gap-3">
					<Button variant="ghost" onClick={onClose}>
						Cancel
					</Button>
					<Button variant="danger" onClick={onDelete} isLoading={isDeleting}>
						Delete
					</Button>
				</div>
			</div>
		</Modal>
	);
}

interface LeaveConfirmModalProps {
	isOpen: boolean;
	onClose: () => void;
	onLeave: () => void;
	onDeleteAndLeave: () => void;
	isDeleting: boolean;
}

export function LeaveConfirmModal({
	isOpen,
	onClose,
	onLeave,
	onDeleteAndLeave,
	isDeleting,
}: LeaveConfirmModalProps) {
	return (
		<Modal
			isOpen={isOpen}
			onClose={onClose}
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
							Please delete your session if you&apos;re done with it. This will permanently remove all questions, participants, and votes.
						</p>
					</div>
				</div>
				<div className="flex justify-end gap-3 pt-2">
					<Button variant="ghost" onClick={onLeave}>
						Leave Session
					</Button>
					<Button variant="danger" onClick={onDeleteAndLeave} isLoading={isDeleting}>
						Delete & Leave
					</Button>
				</div>
			</div>
		</Modal>
	);
}
