import { useEffect, useState } from 'react';
import { Clock, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { computeShelfLife, statusLabel } from '../../types/coffee';

interface ShelfTimerProps {
  shelfDate: string;
  shelfLifeDays: number;
}

export function ShelfTimer({ shelfDate, shelfLifeDays }: ShelfTimerProps) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  const metrics = computeShelfLife(shelfDate, shelfLifeDays, now);

  const badgeStyles = {
    fresh: 'border-emerald-600/25 bg-emerald-50 text-emerald-700',
    check_soon: 'border-amber-600/25 bg-amber-50 text-amber-700',
    expired: 'border-red-600/25 bg-red-50 text-red-700',
  }[metrics.status];

  const barColor = {
    fresh: 'bg-emerald-500',
    check_soon: 'bg-amber-500',
    expired: 'bg-red-500',
  }[metrics.status];

  const StatusIcon = {
    fresh: CheckCircle2,
    check_soon: AlertTriangle,
    expired: XCircle,
  }[metrics.status];

  const formattedExpiry = metrics.expiryDate.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="rounded-2xl border border-amber-900/10 bg-[#faf4eb] p-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-600">
          <Clock className="h-3.5 w-3.5 text-amber-600" />
          <span>Shelf-Life Tracker</span>
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badgeStyles}`}
        >
          <StatusIcon className="h-3 w-3" />
          {statusLabel(metrics.status)}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-wider text-stone-500">
            Time on Shelf
          </p>
          <p className="mt-0.5 font-mono-tech text-lg font-bold text-stone-800">
            {metrics.formattedElapsed}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-medium uppercase tracking-wider text-stone-500">
            Countdown
          </p>
          <p
            className={`mt-0.5 font-mono-tech text-lg font-bold ${
              metrics.status === 'expired'
                ? 'text-red-600'
                : metrics.status === 'check_soon'
                  ? 'text-amber-600'
                  : 'text-emerald-600'
            }`}
          >
            {metrics.formattedRemaining}
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-3">
        <div className="h-2 w-full overflow-hidden rounded-full bg-amber-900/10">
          <div
            className={`h-full rounded-full transition-all duration-500 ${barColor}`}
            style={{ width: `${Math.max(4, metrics.progressPercent)}%` }}
          />
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-stone-500 font-mono-tech">
          <span>Placed: {shelfDate}</span>
          <span>
            Target: {shelfLifeDays}d (Exp {formattedExpiry})
          </span>
        </div>
      </div>
    </div>
  );
}
