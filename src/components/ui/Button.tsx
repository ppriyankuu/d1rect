import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
	size?: 'sm' | 'md' | 'lg';
	isLoading?: boolean;
	children: React.ReactNode;
}

export function Button({
	variant = 'primary',
	size = 'md',
	isLoading = false,
	children,
	className = '',
	disabled,
	...props
}: ButtonProps) {
	const baseStyles = 'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#09090b] disabled:opacity-50 disabled:cursor-not-allowed';

	const variantStyles = {
		primary: 'bg-[#a855f7] hover:bg-[#9333ea] text-white focus:ring-[#a855f7]',
		secondary: 'bg-[#27272a] hover:bg-[#3f3f46] text-[#fafafa] focus:ring-[#71717a]',
		danger: 'bg-[#ef4444] hover:bg-[#dc2626] text-white focus:ring-[#ef4444]',
		ghost: 'bg-transparent hover:bg-[#27272a] text-[#fafafa] focus:ring-[#71717a]',
	};

	const sizeStyles = {
		sm: 'px-3 py-1.5 text-sm',
		md: 'px-4 py-2 text-base',
		lg: 'px-6 py-3 text-lg',
	};

	return (
		<button
			className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
			disabled={disabled || isLoading}
			{...props}
		>
			{isLoading && (
				<svg
					className="animate-spin -ml-1 mr-2 h-4 w-4"
					xmlns="http://www.w3.org/2000/svg"
					fill="none"
					viewBox="0 0 24 24"
				>
					<circle
						className="opacity-25"
						cx="12"
						cy="12"
						r="10"
						stroke="currentColor"
						strokeWidth="4"
					/>
					<path
						className="opacity-75"
						fill="currentColor"
						d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
					/>
				</svg>
			)}
			{children}
		</button>
	);
}
