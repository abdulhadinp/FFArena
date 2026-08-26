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

  // Parse the raw string as if it's local Nepal time by using Intl.DateTimeFormat
  // We append "+05:45" so JS creates the Date in Nepal time rather than UTC or browser-local.
  const withOffset = isoLike.includes('+') || isoLike.endsWith('Z')
    ? isoLike
    : isoLike.replace(' ', 'T') + '+05:45';

  const d = new Date(withOffset);
  if (isNaN(d.getTime())) return isoLike; // fallback: return raw string

  // Format in Nepal timezone explicitly
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kathmandu',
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
