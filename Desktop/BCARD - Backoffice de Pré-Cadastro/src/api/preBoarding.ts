import type { PreBoardingRecord, SearchFilters } from '../types/preBoarding';
import { filtersToQueryParams } from '../utils/filters';
import { devLog, devWarn } from '../utils/debug';
import { apiRequest } from './client';

/** Resposta do GET /api/admin/employee-pre-boarding */
export interface SearchPreBoardingResult {
  records: PreBoardingRecord[];
  limitWarning: boolean;
}

function extractRecordsArray(obj: Record<string, unknown>): PreBoardingRecord[] {
  const candidates = ['data', 'items', 'records', 'content', 'results'];
  for (const key of candidates) {
    const value = obj[key];
    if (Array.isArray(value)) return value as PreBoardingRecord[];
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      const nested = value as Record<string, unknown>;
      for (const nestedKey of candidates) {
        if (Array.isArray(nested[nestedKey])) {
          devLog(`Registros em resposta.${key}.${nestedKey}`);
          return nested[nestedKey] as PreBoardingRecord[];
        }
      }
    }
  }
  return [];
}

function parseSearchResponse(data: unknown): SearchPreBoardingResult {
  if (Array.isArray(data)) {
    devLog('Resposta é array direto', { total: data.length });
    return { records: data, limitWarning: false };
  }
  if (data && typeof data === 'object') {
    const obj = data as Record<string, unknown>;
    const records = extractRecordsArray(obj);
    const result = {
      records,
      limitWarning: obj.limitWarning === true,
    };
    const parsedFromData = Array.isArray(obj.data);
    if (records.length === 0 && !parsedFromData) {
      devWarn('Formato inesperado — array não encontrado. Chaves:', Object.keys(obj));
    } else {
      devLog('Registros parseados', {
        total: records.length,
        totalAPI: typeof obj.total === 'number' ? obj.total : undefined,
        limitWarning: result.limitWarning,
        listaVazia: records.length === 0,
      });
    }
    return result;
  }
  devWarn('Resposta inesperada (não é objeto/array)', data);
  return { records: [], limitWarning: false };
}

export async function searchPreBoarding(
  filters: SearchFilters
): Promise<SearchPreBoardingResult> {
  const queryParams = filtersToQueryParams(filters);
  const query = queryParams.toString();
  const path = `/api/admin/employee-pre-boarding${query ? `?${query}` : ''}`;

  devLog('Busca — filtros (UI → query params)', {
    filtrosUI: filters,
    queryString: query,
    pathCompleto: path,
  });

  const data = await apiRequest<unknown>(path);
  return parseSearchResponse(data);
}

/** POST /api/employee-pre-boarding/{id}/resend-email (sem prefixo /admin) */
export async function resendEmail(id: string): Promise<void> {
  await apiRequest(`/api/employee-pre-boarding/${id}/resend-email`, {
    method: 'POST',
  });
}

/** POST /api/employee-pre-boarding/{id}/resend-sms (sem prefixo /admin) */
export async function resendSms(id: string): Promise<void> {
  await apiRequest(`/api/employee-pre-boarding/${id}/resend-sms`, {
    method: 'POST',
  });
}
