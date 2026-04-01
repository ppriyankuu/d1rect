import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
	label?: string;
	error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
	function Input({ label, error, className = '', ...props }, ref) {
		return (
			<div className="w-full">
				{label && (
					<label className="block text-sm font-medium text-[#a1a1aa] mb-1.5">
						{label}
					</label>
				)}
				<input
					ref={ref}
					className={`w-full px-4 py-2.5 bg-[#18181b] border border-[#27272a] rounded-lg text-[#fafafa] placeholder:text-[#71717a] focus:outline-none focus:ring-2 focus:ring-[#a855f7] focus:border-transparent transition-all duration-200 ${
						error ? 'border-[#ef4444] focus:ring-[#ef4444]' : ''
					} ${className}`}
					{...props}
				/>
				{error && <p className="mt-1.5 text-sm text-[#ef4444]">{error}</p>}
			</div>
		);
	}
);
