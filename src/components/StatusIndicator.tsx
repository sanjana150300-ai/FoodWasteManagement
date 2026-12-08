import { AlertOctagon, CheckCircle2, Clock } from 'lucide-react';
import { ExpiryStatus } from '../types/food';
import { formatRelativeExpiry } from '../utils/expiry';

interface StatusIndicatorProps {
  status: ExpiryStatus;
  daysRemaining?: number;
  showRelative?: boolean;
}

export function StatusIndicator({
  status,
  daysRemaining,
  showRelative = true,
}: StatusIndicatorProps) {
  const config =
    status === 'Fresh'
      ? {
          icon: <CheckCircle2 className="w-4 h-4 shrink-0 text-[#15803D]" aria-hidden="true" />,
          textClass: 'text-[#15803D]',
        }
      : status === 'Expiring Soon'
        ? {
            icon: <Clock className="w-4 h-4 shrink-0 text-[#B45309]" aria-hidden="true" />,
            textClass: 'text-[#B45309]',
          }
        : {
            icon: <AlertOctagon className="w-4 h-4 shrink-0 text-[#B91C1C]" aria-hidden="true" />,
            textClass: 'text-[#B91C1C]',
          };

  return (
    <div className="inline-flex items-center gap-1.5 text-sm whitespace-nowrap">
      {config.icon}
      <span className={`font-semibold ${config.textClass}`}>{status}</span>
      {showRelative && typeof daysRemaining === 'number' && (
        <>
          <span className="text-[#9A9C92]" aria-hidden="true">
            ·
          </span>
          <span className="text-xs text-[#59645B] tabular-nums">
            {formatRelativeExpiry(daysRemaining)}
          </span>
        </>
      )}
    </div>
  );
}
