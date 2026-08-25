import { clsx } from 'clsx';
import type { TournamentMode, TournamentStatus, RegistrationStatus } from '@/lib/supabase/types';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'muted';
  size?: 'sm' | 'md';
  className?: string;
}

export function Badge({ children, variant = 'default', size = 'sm', className }: BadgeProps) {
  const variants = {
    default:  'bg-gray-700 text-gray-200 border-gray-600',
    success:  'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    warning:  'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
    danger:   'bg-red-500/15 text-red-400 border-red-500/30',
    info:     'bg-blue-500/15 text-blue-400 border-blue-500/30',
    muted:    'bg-gray-800 text-gray-500 border-gray-700',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
  };

  return (
    <span className={clsx(
      'inline-flex items-center gap-1 rounded-full border font-medium',
      variants[variant], sizes[size], className
    )}>
      {children}
    </span>
  );
}

// Tournament status badge
export function StatusBadge({ status }: { status: TournamentStatus }) {
  const config: Record<TournamentStatus, { label: string; variant: BadgeProps['variant']; dot: string }> = {
    upcoming:   { label: 'Upcoming',  variant: 'info',    dot: 'bg-blue-400' },
    open:       { label: 'Open',      variant: 'success', dot: 'bg-emerald-400' },
    live:       { label: '🔴 Live',   variant: 'danger',  dot: 'bg-red-400' },
    completed:  { label: 'Completed', variant: 'muted',   dot: 'bg-gray-500' },
    cancelled:  { label: 'Cancelled', variant: 'danger',  dot: 'bg-red-500' },
  };

  const { label, variant, dot } = config[status] || config.upcoming;

  return (
    <Badge variant={variant}>
      <span className={clsx('w-1.5 h-1.5 rounded-full', dot, status === 'live' && 'animate-pulse')} />
      {label}
    </Badge>
  );
}

// Mode badge
export function ModeBadge({ mode }: { mode: TournamentMode }) {
  const labels: Record<TournamentMode, string> = {
    solo:  '👤 Solo',
    duo:   '👥 Duo',
    squad: '🔫 Squad',
  };
  return <Badge variant="info">{labels[mode]}</Badge>;
}

// Registration status badge
export function RegStatusBadge({ status }: { status: RegistrationStatus }) {
  const config: Record<RegistrationStatus, { label: string; variant: BadgeProps['variant'] }> = {
    pending_payment: { label: 'Pending Payment', variant: 'warning' },
    confirmed:       { label: 'Confirmed',        variant: 'success' },
    rejected:        { label: 'Rejected',         variant: 'danger' },
    cancelled:       { label: 'Cancelled',        variant: 'muted' },
  };
  const { label, variant } = config[status];
  return <Badge variant={variant}>{label}</Badge>;
}
