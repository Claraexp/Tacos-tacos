import { InputHTMLAttributes, forwardRef } from 'react';
import { cn } from '../../lib/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          // Base retro-futuristic input styles
          'w-full px-3 py-2 font-mono text-sm',
          'bg-black/50 backdrop-blur-sm',
          'border-2 border-cyan-500/50',
          'text-cyan-100 placeholder:text-cyan-700',
          'focus:outline-none focus:border-cyan-400',
          'focus:shadow-[0_0_15px_rgba(56,189,248,0.2)]',
          'transition-all',
          error && 'border-red-500 focus:border-red-400',
          className
        )}
        {...props}
      />
    );
  }
);

Input.displayName = 'Input';

export { Input };
