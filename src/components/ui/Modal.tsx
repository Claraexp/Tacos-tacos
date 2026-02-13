import { ReactNode, useEffect } from 'react';
import { cn } from '../../lib/utils';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export function Modal({ isOpen, onClose, title, children, size = 'md' }: ModalProps) {
  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal content */}
      <div
        className={cn(
          'relative bg-gradient-to-br from-gray-900 to-black',
          'border-2 border-cyan-500/50',
          'shadow-[0_0_50px_rgba(56,189,248,0.2)]',
          'max-h-[90vh] overflow-auto',
          'flex flex-col',

          // Size variants
          size === 'sm' && 'w-full max-w-md',
          size === 'md' && 'w-full max-w-2xl',
          size === 'lg' && 'w-full max-w-4xl',
          size === 'xl' && 'w-full max-w-6xl'
        )}
      >
        {/* Header */}
        {title && (
          <div className="flex items-center justify-between border-b-2 border-cyan-500/30 p-4">
            <h2 className="font-mono text-xl uppercase tracking-wider text-cyan-400">
              {title}
            </h2>
            <button
              onClick={onClose}
              className="text-cyan-500 hover:text-cyan-400 transition-colors"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        )}

        {/* Body */}
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
