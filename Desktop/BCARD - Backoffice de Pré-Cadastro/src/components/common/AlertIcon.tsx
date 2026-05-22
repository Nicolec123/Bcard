import { AlertTriangle } from 'lucide-react';

export function AlertIcon({ active }: { active: boolean }) {
  if (!active) return <span className="text-muted">—</span>;
  return (
    <span className="icon-alert" title="Erro no envio" aria-label="Erro no envio">
      <AlertTriangle size={18} />
    </span>
  );
}
