import { describe, expect, it } from 'vitest';
import {
  boolLabel,
  channelLabel,
  formatDate,
  formatDateTime,
  formatDateTimeSeconds,
  normalizeChannel,
  truncateUuid,
} from './format';

describe('boolLabel', () => {
  it('retorna Sim/Não para CSV e exibição', () => {
    expect(boolLabel(true)).toBe('Sim');
    expect(boolLabel(false)).toBe('Não');
  });
});

describe('channelLabel', () => {
  it('normaliza canal nulo para Web', () => {
    expect(channelLabel(null)).toBe('Web');
    expect(normalizeChannel(null)).toBe('web');
  });

  it('rotula whatsapp e web', () => {
    expect(channelLabel('whatsapp')).toBe('WhatsApp');
    expect(channelLabel('web')).toBe('Web');
  });
});

describe('formatDateTime', () => {
  it('retorna traço quando vazio', () => {
    expect(formatDateTime(null)).toBe('—');
    expect(formatDateTime('')).toBe('—');
  });

  it('formata como DD/MM/AAAA HH:mm', () => {
    const result = formatDateTime('2025-03-10T14:30:00.000Z');
    expect(result).toMatch(/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/);
  });
});

describe('formatDateTimeSeconds', () => {
  it('retorna string vazia quando vazio (células CSV)', () => {
    expect(formatDateTimeSeconds(null)).toBe('');
    expect(formatDateTimeSeconds(undefined)).toBe('');
  });

  it('formata como DD/MM/AAAA HH:mm:ss para exportação', () => {
    const result = formatDateTimeSeconds('2025-03-10T14:30:00.000Z');
    expect(result).toMatch(/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}:\d{2}$/);
  });
});

describe('formatDate', () => {
  it('retorna vazio quando sem data', () => {
    expect(formatDate(null)).toBe('');
  });

  it('formata como DD/MM/AAAA', () => {
    const result = formatDate('1990-05-15');
    expect(result).toMatch(/^\d{2}\/\d{2}\/\d{4}$/);
  });
});

describe('truncateUuid', () => {
  it('trunca UUID para exibição na tabela (8 chars padrão)', () => {
    const id = '550e8400-e29b-41d4-a716-446655440000';
    expect(truncateUuid(id)).toBe('550e8400');
    expect(truncateUuid(id, 4)).toBe('550e');
  });
});
