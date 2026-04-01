import React from 'react';

interface CardProps {
	children: React.ReactNode;
	className?: string;
	hover?: boolean;
	onClick?: () => void;
}

export function Card({ children, className = '', hover = false, onClick }: CardProps) {
	return (
		<div
			className={`bg-[#18181b] border border-[#27272a] rounded-xl ${
				hover
					? 'cursor-pointer transition-all duration-200 hover:bg-[#27272a] hover:border-[#3f3f46]'
					: ''
			} ${className}`}
			onClick={onClick}
		>
			{children}
		</div>
	);
}
