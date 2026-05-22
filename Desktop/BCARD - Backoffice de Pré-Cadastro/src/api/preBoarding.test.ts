import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EMPTY_FILTERS } from '../types/preBoarding';
import { makePreBoardingRecord } from '../test/fixtures/preBoardingRecord';
import { searchPreBoarding } from './preBoarding';
import { apiRequest } from './client';

vi.mock('./client', () => ({
  apiRequest: vi.fn(),
}));

describe('searchPreBoarding', () => {
  beforeEach(() => {
    vi.mocked(apiRequest).mockReset();
  });

  it('interpreta resposta com data e limitWarning (aviso > 2.000)', async () => {
    const record = makePreBoardingRecord();
    vi.mocked(apiRequest).mockResolvedValue({
      data: [record],
      limitWarning: true,
      total: 2500,
    });

    const result = await searchPreBoarding({
      ...EMPTY_FILTERS,
      search: 'maria',
    });

    expect(result.records).toHaveLength(1);
    expect(result.records[0].id).toBe(record.id);
    expect(result.limitWarning).toBe(true);
  });

  it('aceita array direto sem flag de limite', async () => {
    vi.mocked(apiRequest).mockResolvedValue([makePreBoardingRecord()]);

    const result = await searchPreBoarding({
      ...EMPTY_FILTERS,
      channel: 'web',
    });

    expect(result.records).toHaveLength(1);
    expect(result.limitWarning).toBe(false);
  });

  it('retorna vazio quando formato é inválido', async () => {
    vi.mocked(apiRequest).mockResolvedValue({ unexpected: true });

    const result = await searchPreBoarding({
      ...EMPTY_FILTERS,
      email_send_error: true,
    });

    expect(result.records).toEqual([]);
    expect(result.limitWarning).toBe(false);
  });
});
