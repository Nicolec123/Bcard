import type { SearchFilters } from '../types/preBoarding';

export interface DateFilterErrors {
  createdRange?: string;
  updatedRange?: string;
  updatedVsCreated?: string;
}

function isRangeInvalid(from: string, to: string): boolean {
  return Boolean(from && to && to < from);
}

/** Valida intervalos de criação/atualização (comparação ISO yyyy-MM-dd). */
export function getDateFilterErrors(filters: SearchFilters): DateFilterErrors {
  const errors: DateFilterErrors = {};

  if (isRangeInvalid(filters.createdAtFrom, filters.createdAtTo)) {
    errors.createdRange =
      'A data final de criação não pode ser anterior à data inicial.';
  }

  if (isRangeInvalid(filters.updatedAtFrom, filters.updatedAtTo)) {
    errors.updatedRange =
      'A data final de atualização não pode ser anterior à data inicial.';
  }

  if (
    filters.createdAtFrom &&
    filters.updatedAtFrom &&
    filters.updatedAtFrom < filters.createdAtFrom
  ) {
    errors.updatedVsCreated =
      'A data inicial de atualização não pode ser anterior à data inicial de criação.';
  }

  if (
    filters.createdAtFrom &&
    filters.updatedAtTo &&
    !filters.updatedAtFrom &&
    filters.updatedAtTo < filters.createdAtFrom
  ) {
    errors.updatedRange =
      'A data final de atualização não pode ser anterior à data inicial de criação.';
  }

  return errors;
}

export function hasDateFilterErrors(filters: SearchFilters): boolean {
  return Object.keys(getDateFilterErrors(filters)).length > 0;
}

export function getDateFilterErrorMessage(filters: SearchFilters): string | null {
  const errors = getDateFilterErrors(filters);
  const messages = [
    errors.createdRange,
    errors.updatedRange,
    errors.updatedVsCreated,
  ].filter(Boolean);
  return messages[0] ?? null;
}

/**
 * Ao definir "até" em atualização sem "de", preenche "de" com a data inicial de criação
 * (quando existir), para o input type="date" ter valor completo yyyy-MM-dd — evita o
 * navegador exibir só mês/ano do atributo min e deixar o dia como placeholder.
 */
export function withUpdatedAtToChange(
  filters: SearchFilters,
  updatedAtTo: string
): SearchFilters {
  const next: SearchFilters = { ...filters, updatedAtTo };
  if (
    updatedAtTo &&
    !filters.updatedAtFrom &&
    filters.createdAtFrom &&
    updatedAtTo >= filters.createdAtFrom
  ) {
    next.updatedAtFrom = filters.createdAtFrom;
  }
  return next;
}

/** Limites min/max dos inputs type="date" conforme regras de negócio. */
export function getDateInputConstraints(filters: SearchFilters) {
  const { createdAtFrom, createdAtTo, updatedAtFrom, updatedAtTo } = filters;

  let updatedAtToMin: string | undefined;
  if (updatedAtFrom && createdAtFrom) {
    updatedAtToMin = updatedAtFrom > createdAtFrom ? updatedAtFrom : createdAtFrom;
  } else {
    updatedAtToMin = updatedAtFrom || createdAtFrom || undefined;
  }

  return {
    createdAtToMin: createdAtFrom || undefined,
    createdAtFromMax: createdAtTo || undefined,
    updatedAtFromMin: createdAtFrom || undefined,
    updatedAtFromMax: updatedAtTo || undefined,
    updatedAtToMin,
    updatedAtToMax: undefined as string | undefined,
  };
}

export function hasActiveFilters(filters: SearchFilters): boolean {
  return (
    filters.search.trim() !== '' ||
    filters.document_validation_status.length > 0 ||
    filters.channel !== '' ||
    filters.email_validated !== '' ||
    filters.cel_phone_number_validated !== '' ||
    filters.email_send_error ||
    filters.sms_send_error ||
    filters.createdAtFrom !== '' ||
    filters.createdAtTo !== '' ||
    filters.updatedAtFrom !== '' ||
    filters.updatedAtTo !== ''
  );
}

/** Início do dia (de) — evita o back interpretar só a data como 00:00 implícito ambíguo. */
export function dateParamFrom(day: string): string {
  return `${day}T00:00:00`;
}

/** Fim do dia (até) — inclui registros até 23:59:59 do dia escolhido. */
export function dateParamTo(day: string): string {
  return `${day}T23:59:59`;
}

/** Monta query string no formato da API (mesma chave repetida para valores múltiplos). */
export function filtersToQueryParams(filters: SearchFilters): URLSearchParams {
  const params = new URLSearchParams();

  if (filters.search.trim()) params.set('search', filters.search.trim());
  for (const status of filters.document_validation_status) {
    params.append('document_validation_status', status);
  }
  if (filters.channel) params.set('channel', filters.channel);
  if (filters.email_validated !== '') {
    params.set('email_validated', filters.email_validated);
  }
  if (filters.cel_phone_number_validated !== '') {
    params.set('cel_phone_number_validated', filters.cel_phone_number_validated);
  }
  if (filters.email_send_error) params.set('email_send_error', 'true');
  if (filters.sms_send_error) params.set('sms_send_error', 'true');
  if (filters.createdAtFrom) {
    params.set('createdAt_from', dateParamFrom(filters.createdAtFrom));
  }
  if (filters.createdAtTo) {
    params.set('createdAt_to', dateParamTo(filters.createdAtTo));
  }
  if (filters.updatedAtFrom) {
    params.set('updatedAt_from', dateParamFrom(filters.updatedAtFrom));
  }
  if (filters.updatedAtTo) {
    params.set('updatedAt_to', dateParamTo(filters.updatedAtTo));
  }

  return params;
}
