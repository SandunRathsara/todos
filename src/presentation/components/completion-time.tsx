'use client';

import { formatRelativeTime } from '@/presentation/lib/date-utils';

interface CompletionTimeProps {
  completedAt: Date | null;
}

export function CompletionTime({ completedAt }: CompletionTimeProps) {
  if (!completedAt) return null;

  const relativeTime = formatRelativeTime(new Date(completedAt));

  return (
    <span className="text-xs text-gray-500">
      Completed {relativeTime}
    </span>
  );
}