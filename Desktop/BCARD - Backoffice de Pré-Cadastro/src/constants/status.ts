import type { DocumentValidationStatus } from '../types/preBoarding';

export const DOCUMENT_STATUS_OPTIONS: {
  value: DocumentValidationStatus;
  label: string;
}[] = [
  { value: 'PENDING', label: 'Pendente' },
  { value: 'VALIDATING', label: 'Validando' },
  { value: 'VALIDATED', label: 'Validado' },
  { value: 'INVALID', label: 'Inválido' },
  { value: 'BIRTH_DATE_MISMATCH', label: 'Data nasc. divergente' },
  { value: 'ERROR', label: 'Erro' },
];

export const STATUS_BADGE: Record<
  DocumentValidationStatus,
  { label: string; variant: string }
> = {
  PENDING: { label: 'Pendente', variant: 'pending' },
  VALIDATING: { label: 'Validando', variant: 'validating' },
  VALIDATED: { label: 'Validado', variant: 'validated' },
  INVALID: { label: 'Inválido', variant: 'invalid' },
  BIRTH_DATE_MISMATCH: { label: 'Nasc. divergente', variant: 'mismatch' },
  ERROR: { label: 'Erro', variant: 'error' },
};

export const RESULT_WARNING_LIMIT = 2000;
export const CSV_EXPORT_LIMIT = 10000;
