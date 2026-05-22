import { Check, X } from 'lucide-react';

export function BoolIcon({ value }: { value: boolean }) {
  return value ? (
    <span className="icon-check" title="Sim" aria-label="Sim">
      <Check size={18} strokeWidth={2.5} />
    </span>
  ) : (
    <span className="icon-x" title="Não" aria-label="Não">
      <X size={18} strokeWidth={2.5} />
    </span>
  );
}
