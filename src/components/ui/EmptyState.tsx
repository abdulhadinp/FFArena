import { Trophy, Frown, Search } from 'lucide-react';
import { clsx } from 'clsx';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
  variant?: 'default' | 'search';
}

export function EmptyState({ icon, title, description, action, className, variant = 'default' }: EmptyStateProps) {
  const defaultIcon = variant === 'search'
    ? <Search className="w-12 h-12 text-gray-600" />
    : <Trophy className="w-12 h-12 text-gray-600" />;

  return (
    <div className={clsx(
      'flex flex-col items-center justify-center text-center py-16 px-4',
      className
    )}>
      <div className="mb-4 p-4 rounded-full bg-gray-800/50 border border-gray-700/50">
        {icon ?? defaultIcon}
      </div>
      <h3 className="text-lg font-semibold text-gray-200 mb-2">{title}</h3>
      {description && (
        <p className="text-sm text-gray-500 max-w-sm mb-6">{description}</p>
      )}
      {action && <div>{action}</div>}
    </div>
  );
}

export function Spinner({ className, size = 'md' }: { className?: string; size?: 'sm' | 'md' | 'lg' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' };
  return (
    <div className={clsx('animate-spin rounded-full border-2 border-gray-700 border-t-emerald-500', sizes[size], className)} />
  );
}

export function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      <div className="flex flex-col items-center gap-4">
        <Spinner size="lg" />
        <p className="text-gray-500 text-sm">Loading...</p>
      </div>
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="mb-4 p-4 rounded-full bg-red-500/10 border border-red-500/20">
        <Frown className="w-12 h-12 text-red-400" />
      </div>
      <h3 className="text-lg font-semibold text-gray-200 mb-2">Something went wrong</h3>
      <p className="text-sm text-gray-500 mb-6">{message || 'An unexpected error occurred. Please try again.'}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-200 rounded-lg text-sm font-medium transition-colors"
        >
          Try again
        </button>
      )}
    </div>
  );
}
