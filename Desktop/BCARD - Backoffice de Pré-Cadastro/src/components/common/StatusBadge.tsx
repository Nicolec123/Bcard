import type { DocumentValidationStatus } from '../../types/preBoarding';
import { STATUS_BADGE } from '../../constants/status';
import { EMPTY_LABEL } from '../../utils/displayValue';

interface StatusBadgeProps {
  status: DocumentValidationStatus | null;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  if (!status) return <span className="text-muted">{EMPTY_LABEL.documentStatus}</span>;
  const config = STATUS_BADGE[status];
  return (
    <span className={`badge badge--${config.variant}`}>{config.label}</span>
  );
}
