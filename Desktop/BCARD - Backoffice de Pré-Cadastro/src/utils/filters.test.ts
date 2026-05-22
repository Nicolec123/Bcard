import { describe, expect, it } from 'vitest';
import { RESULT_WARNING_LIMIT } from '../constants/status';
import { EMPTY_FILTERS, type SearchFilters } from '../types/preBoarding';
import {
  dateParamFrom,
  dateParamTo,
  filtersToQueryParams,
  getDateFilterErrorMessage,
  getDateFilterErrors,
  getDateInputConstraints,
  hasActiveFilters,
  hasDateFilterErrors,
  withUpdatedAtToChange,
} from './filters';

describe('hasActiveFilters', () => {
  it('retorna false sem nenhum filtro (estado vazio da tabela)', () => {
    expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false);
  });

  it('detecta busca livre', () => {
    expect(hasActiveFilters({ ...EMPTY_FILTERS, search: 'maria' })).toBe(true);
  });

  it('ignora busca só com espaços', () => {
    expect(hasActiveFilters({ ...EMPTY_FILTERS, search: '   ' })).toBe(false);
  });

  it('detecta cada tipo de filtro cumulativo', () => {
    expect(
      hasActiveFilters({
        ...EMPTY_FILTERS,
        document_validation_status: ['PENDING'],
      })
    ).toBe(true);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, channel: 'web' })).toBe(true);
    expect(
      hasActiveFilters({ ...EMPTY_FILTERS, email_validated: 'true' })
    ).toBe(true);
    expect(
      hasActiveFilters({
        ...EMPTY_FILTERS,
        cel_phone_number_validated: 'false',
      })
    ).toBe(true);
    expect(
      hasActiveFilters({ ...EMPTY_FILTERS, email_send_error: true })
    ).toBe(true);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, sms_send_error: true })).toBe(
      true
    );
    expect(
      hasActiveFilters({ ...EMPTY_FILTERS, createdAtFrom: '2025-01-01' })
    ).toBe(true);
    expect(
      hasActiveFilters({ ...EMPTY_FILTERS, updatedAtTo: '2025-12-31' })
    ).toBe(true);
  });
});

describe('filtersToQueryParams', () => {
  it('não envia parâmetros quando filtros vazios', () => {
    expect(filtersToQueryParams(EMPTY_FILTERS).toString()).toBe('');
  });

  it('monta query com AND cumulativo e chaves da API', () => {
    const filters: SearchFilters = {
      ...EMPTY_FILTERS,
      search: '  joao  ',
      document_validation_status: ['PENDING', 'VALIDATED'],
      channel: 'whatsapp',
      email_validated: 'true',
      cel_phone_number_validated: 'false',
      email_send_error: true,
      sms_send_error: true,
      createdAtFrom: '2025-01-01',
      createdAtTo: '2025-01-31',
      updatedAtFrom: '2025-02-01',
      updatedAtTo: '2025-02-28',
    };
    const params = filtersToQueryParams(filters);
    expect(params.get('search')).toBe('joao');
    expect(params.getAll('document_validation_status')).toEqual([
      'PENDING',
      'VALIDATED',
    ]);
    expect(params.get('channel')).toBe('whatsapp');
    expect(params.get('email_validated')).toBe('true');
    expect(params.get('cel_phone_number_validated')).toBe('false');
    expect(params.get('email_send_error')).toBe('true');
    expect(params.get('sms_send_error')).toBe('true');
    expect(params.get('createdAt_from')).toBe('2025-01-01T00:00:00');
    expect(params.get('createdAt_to')).toBe('2025-01-31T23:59:59');
    expect(params.get('updatedAt_from')).toBe('2025-02-01T00:00:00');
    expect(params.get('updatedAt_to')).toBe('2025-02-28T23:59:59');
  });

  it('envia de/até com horário para período de criação e atualização', () => {
    const params = filtersToQueryParams({
      ...EMPTY_FILTERS,
      createdAtFrom: '2026-05-14',
      createdAtTo: '2026-05-15',
      updatedAtFrom: '2026-05-15',
    });
    expect(params.get('createdAt_from')).toBe('2026-05-14T00:00:00');
    expect(params.get('createdAt_to')).toBe('2026-05-15T23:59:59');
    expect(params.get('updatedAt_from')).toBe('2026-05-15T00:00:00');
  });

  it('inclui updatedAt_from após sync ao definir só atualização até', () => {
    const synced = withUpdatedAtToChange(
      { ...EMPTY_FILTERS, createdAtFrom: '2026-05-14' },
      '2026-05-15'
    );
    const params = filtersToQueryParams(synced);
    expect(params.get('createdAt_from')).toBe('2026-05-14T00:00:00');
    expect(params.get('updatedAt_from')).toBe('2026-05-14T00:00:00');
    expect(params.get('updatedAt_to')).toBe('2026-05-15T23:59:59');
  });
});

describe('dateParamFrom / dateParamTo', () => {
  it('formata início e fim do dia', () => {
    expect(dateParamFrom('2026-05-14')).toBe('2026-05-14T00:00:00');
    expect(dateParamTo('2026-05-15')).toBe('2026-05-15T23:59:59');
  });
});

describe('validação de períodos de data', () => {
  it('rejeita data final anterior à inicial (criação)', () => {
    const filters = {
      ...EMPTY_FILTERS,
      createdAtFrom: '2025-06-10',
      createdAtTo: '2025-06-01',
    };
    expect(hasDateFilterErrors(filters)).toBe(true);
    expect(getDateFilterErrors(filters).createdRange).toContain('criação');
  });

  it('rejeita atualização inicial antes da criação inicial', () => {
    const filters = {
      ...EMPTY_FILTERS,
      createdAtFrom: '2025-06-10',
      updatedAtFrom: '2025-06-01',
    };
    expect(getDateFilterErrorMessage(filters)).toContain('atualização');
  });

  it('sem erros em intervalo válido', () => {
    const filters = {
      ...EMPTY_FILTERS,
      createdAtFrom: '2025-01-01',
      createdAtTo: '2025-01-31',
      updatedAtFrom: '2025-02-01',
      updatedAtTo: '2025-02-28',
    };
    expect(hasDateFilterErrors(filters)).toBe(false);
  });
});

describe('withUpdatedAtToChange', () => {
  it('preenche atualização "de" com criação "de" ao escolher "até"', () => {
    const next = withUpdatedAtToChange(
      { ...EMPTY_FILTERS, createdAtFrom: '2026-05-14' },
      '2026-05-15'
    );
    expect(next.updatedAtTo).toBe('2026-05-15');
    expect(next.updatedAtFrom).toBe('2026-05-14');
  });

  it('não altera "de" se já estiver preenchido', () => {
    const next = withUpdatedAtToChange(
      {
        ...EMPTY_FILTERS,
        createdAtFrom: '2026-05-14',
        updatedAtFrom: '2026-05-20',
      },
      '2026-05-25'
    );
    expect(next.updatedAtFrom).toBe('2026-05-20');
  });

  it('não preenche "de" se "até" for anterior à criação "de"', () => {
    const next = withUpdatedAtToChange(
      { ...EMPTY_FILTERS, createdAtFrom: '2026-05-14' },
      '2026-05-10'
    );
    expect(next.updatedAtFrom).toBe('');
  });
});

describe('getDateInputConstraints', () => {
  it('amarra mínimos de atualização à criação', () => {
    const constraints = getDateInputConstraints({
      ...EMPTY_FILTERS,
      createdAtFrom: '2025-03-01',
      updatedAtFrom: '2025-03-15',
    });
    expect(constraints.updatedAtFromMin).toBe('2025-03-01');
    expect(constraints.updatedAtToMin).toBe('2025-03-15');
  });
});

describe('limite de aviso na busca', () => {
  it('RESULT_WARNING_LIMIT é 2.000 conforme especificação', () => {
    expect(RESULT_WARNING_LIMIT).toBe(2000);
  });
});
