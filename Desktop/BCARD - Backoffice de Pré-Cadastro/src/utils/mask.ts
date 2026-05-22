import { EMPTY_LABEL } from './displayValue';

export function maskCpf(document: string | null): string {
  if (!document?.trim()) return EMPTY_LABEL.document;
  const digits = document.replace(/\D/g, '');
  if (digits.length < 11) return document;
  const middle = digits.slice(3, 9);
  return `•••.${middle.slice(0, 3)}.${middle.slice(3)}-••`;
}
