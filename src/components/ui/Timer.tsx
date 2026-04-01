import React from 'react';

interface TimerProps {
	seconds: number;
	isActive?: boolean;
	size?: 'sm' | 'md' | 'lg';
}

export function Timer({ seconds, isActive = true, size = 'md' }: TimerProps) {
	const minutes = Math.floor(seconds / 60);
	const remainingSeconds = seconds % 60;

	const isLow = seconds < 60;
	const isCritical = seconds < 30;

	const sizeStyles = {
		sm: 'text-2xl',
		md: 'text-4xl',
		lg: 'text-6xl',
	};

	const colorClass = isCritical
		? 'text-[#ef4444]'
		: isLow
		? 'text-[#f59e0b]'
		: 'text-[#a855f7]';

	return (
		<div className={`font-mono font-bold ${sizeStyles[size]} ${colorClass} ${isActive ? '' : 'opacity-50'}`}>
			{String(minutes).padStart(2, '0')}:{String(remainingSeconds).padStart(2, '0')}
		</div>
	);
}
