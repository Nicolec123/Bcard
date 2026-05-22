import { describe, expect, it } from 'vitest';
import { EMPTY_LABEL } from './displayValue';
import { maskCpf } from './mask';

describe('maskCpf', () => {
  it('mascara CPF no padrão •••.456.789-••', () => {
    expect(maskCpf('12345678901')).toBe('•••.456.789-••');
    expect(maskCpf('123.456.789-01')).toBe('•••.456.789-••');
  });

  it('retorna label quando documento ausente', () => {
    expect(maskCpf(null)).toBe(EMPTY_LABEL.document);
    expect(maskCpf('')).toBe(EMPTY_LABEL.document);
  });

  it('devolve valor original se tiver menos de 11 dígitos', () => {
    expect(maskCpf('12345')).toBe('12345');
  });
});
