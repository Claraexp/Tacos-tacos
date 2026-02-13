import { ButtonHTMLAttributes, forwardRef } from 'react';
import { cn } from '../../lib/utils';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          // Base styles - retro-futuristic aesthetic
          'relative font-mono uppercase tracking-wider transition-all',
          'border-2 disabled:opacity-50 disabled:cursor-not-allowed',
          'hover:shadow-[0_0_20px_rgba(56,189,248,0.3)]',

          // Size variants
          size === 'sm' && 'px-3 py-1 text-xs',
          size === 'md' && 'px-4 py-2 text-sm',
          size === 'lg' && 'px-6 py-3 text-base',

          // Style variants
          variant === 'primary' &&
            'bg-cyan-500 border-cyan-400 text-black hover:bg-cyan-400',
          variant === 'secondary' &&
            'bg-transparent border-cyan-500 text-cyan-400 hover:bg-cyan-500/10',
          variant === 'ghost' &&
            'bg-transparent border-transparent text-cyan-400 hover:border-cyan-500/50',
          variant === 'danger' &&
            'bg-red-500 border-red-400 text-black hover:bg-red-400',

          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = 'Button';

export { Button };
