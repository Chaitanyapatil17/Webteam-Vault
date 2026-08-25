import React from 'react';
import { cn } from '../../lib/utils';

export interface LoadingSpinnerProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ className, size = 'md' }) => {
  const sizes = {
    sm: 'w-4 h-4 border-2',
    md: 'w-6 h-6 border-2',
    lg: 'w-8 h-8 border-3',
  };

  return (
    <div className="flex items-center justify-center p-4">
      <div
        className={cn(
          'rounded-full animate-spin border-blue-600 border-t-transparent',
          sizes[size],
          className
        )}
      />
    </div>
  );
};
