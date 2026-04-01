import React from 'react';

interface BadgeProps {
	children: React.ReactNode;
	variant?: 'default' | 'success' | 'warning' | 'danger' | 'primary';
	size?: 'sm' | 'md';
}

export function Badge({ children, variant = 'default', size = 'md' }: BadgeProps) {
	const variantStyles = {
		default: 'bg-[#27272a] text-[#a1a1aa]',
		success: 'bg-[#22c55e]/20 text-[#22c55e]',
		warning: 'bg-[#f59e0b]/20 text-[#f59e0b]',
		danger: 'bg-[#ef4444]/20 text-[#ef4444]',
		primary: 'bg-[#a855f7]/20 text-[#a855f7]',
	};

	const sizeStyles = {
		sm: 'px-2 py-0.5 text-xs',
		md: 'px-2.5 py-1 text-sm',
	};

	return (
		<span
			className={`inline-flex items-center font-medium rounded-full ${variantStyles[variant]} ${sizeStyles[size]}`}
		>
			{children}
		</span>
	);
}
