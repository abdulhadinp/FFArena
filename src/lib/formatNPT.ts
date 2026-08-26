/**
 * Formats a tournament start_time string treating it as Nepal Time (Asia/Kathmandu, UTC+5:45).
 *
 * The datetime-local input stores values like "2024-08-26T20:00" with NO timezone info.
 * We treat that raw value as Nepal time and display it statically — no UTC conversion.
 *
 * @param isoLike - The stored start_time string (e.g. "2024-08-26T20:00" or "2024-08-26T20:00:00")
 * @param fmt - Output format pattern (defaults to "MMM d, h:mm a")
 */
export function formatNPT(isoLike: string, fmt = 'MMM d, h:mm a'): string {
  if (!isoLike) return '—';

  // Parse the string and create a Date
  // In our system, we store the time exactly as the admin entered it, 
  // which Postgres saves as UTC. We want to display exactly what was stored,
  // without any local browser timezone conversion.
  const d = new Date(isoLike);
  if (isNaN(d.getTime())) return isoLike;

  // Format in UTC so that the time components exactly match what was stored
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    ...parseFormat(fmt),
  }).format(d);
}

/**
 * Converts a date-fns-style format string into Intl.DateTimeFormat options.
 * Supports patterns used in this project.
 */
function parseFormat(fmt: string): Intl.DateTimeFormatOptions {
  if (fmt.includes('EEEE')) {
    // Full: "Wednesday, August 26 at 8:00 PM"
    return {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    };
  }
  if (fmt.includes('MMM d, h:mm a')) {
    // Short: "Aug 26, 8:00 PM"
    return {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    };
  }
  // Default fallback
  return {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  };
}
