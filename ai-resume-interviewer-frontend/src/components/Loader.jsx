import React from 'react';
import { cn } from '../utils/cn';

/**
 * Loader — A reusable animated spinner component.
 * Usage: <Loader /> | <Loader size="sm" /> | <Loader size="lg" text="Loading..." />
 */
export default function Loader({ size = 'md', text = '', className = '' }) {
  const sizeMap = {
    sm: 'w-5 h-5 border-2',
    md: 'w-9 h-9 border-[3px]',
    lg: 'w-14 h-14 border-4',
  };

  return (
    <div className={cn('flex flex-col items-center justify-center gap-3', className)}>
      <div
        className={cn(
          'rounded-full border-border border-t-accent animate-spin',
          sizeMap[size] || sizeMap.md
        )}
      />
      {text && (
        <p className="text-sm text-muted font-medium animate-pulse">{text}</p>
      )}
    </div>
  );
}

/**
 * FullPageLoader — covers the full viewport, used for route-level loading.
 */
export function FullPageLoader({ text = 'Loading...' }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        background: 'var(--bg-primary)',
      }}
    >
      <Loader size="lg" text={text} />
    </div>
  );
}
