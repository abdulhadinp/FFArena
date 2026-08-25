'use client';

import { useEffect, useState } from 'react';
import { differenceInSeconds, intervalToDuration } from 'date-fns';
import { Clock } from 'lucide-react';

interface CountdownTimerProps {
  targetDate: string | Date;
  onExpire?: () => void;
  className?: string;
}

export function CountdownTimer({ targetDate, onExpire, className }: CountdownTimerProps) {
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    const target = new Date(targetDate);

    const tick = () => {
      const diff = differenceInSeconds(target, new Date());
      if (diff <= 0) {
        setSecondsLeft(0);
        onExpire?.();
        return;
      }
      setSecondsLeft(diff);
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetDate, onExpire]);

  if (secondsLeft <= 0) {
    return (
      <span className={`text-red-400 font-bold flex items-center gap-1.5 ${className}`}>
        <Clock className="w-4 h-4" />
        Started
      </span>
    );
  }

  const duration = intervalToDuration({ start: 0, end: secondsLeft * 1000 });
  const days    = Math.floor(secondsLeft / 86400);
  const hours   = duration.hours ?? 0;
  const minutes = duration.minutes ?? 0;
  const seconds = duration.seconds ?? 0;

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Clock className="w-4 h-4 text-emerald-400 flex-shrink-0" />
      <div className="flex items-center gap-1 font-mono font-bold text-emerald-300">
        {days > 0 && (
          <>
            <span className="text-white">{days}</span>
            <span className="text-gray-500 text-xs">d</span>
          </>
        )}
        <span className="bg-gray-800 px-1.5 py-0.5 rounded text-sm">{pad(hours)}</span>
        <span className="text-gray-500">:</span>
        <span className="bg-gray-800 px-1.5 py-0.5 rounded text-sm">{pad(minutes)}</span>
        <span className="text-gray-500">:</span>
        <span className="bg-gray-800 px-1.5 py-0.5 rounded text-sm">{pad(seconds)}</span>
      </div>
    </div>
  );
}
