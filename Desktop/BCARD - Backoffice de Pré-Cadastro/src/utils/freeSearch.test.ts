import { describe, expect, it } from 'vitest';
import { getFreeSearchError, hasFreeSearchError } from './freeSearch';

describe('getFreeSearchError', () => {
  it('aceita vazio', () => {
    expect(getFreeSearchError('')).toBeNull();
    expect(getFreeSearchError('   ')).toBeNull();
  });

  it('aceita um único critério válido', () => {
    expect(getFreeSearchError('maria')).toBeNull();
    expect(getFreeSearchError('nc3380572@gmail.com')).toBeNull();
    expect(getFreeSearchError('48571961905')).toBeNull();
    expect(getFreeSearchError('11951462762')).toBeNull();
    expect(getFreeSearchError('485.719.619-05')).toBeNull();
    expect(getFreeSearchError('NICOLE DANIELE DA CRUZ')).toBeNull();
  });

  it('rejeita lista com vírgulas', () => {
    const list =
      '48571961905, 08914073912, 25235287894, 28651935862, 51354377893, 65172366270, 10496325914';
    expect(getFreeSearchError(list)).toMatch(/listas/i);
    expect(hasFreeSearchError(list)).toBe(true);
  });

  it('rejeita dois CPFs separados por espaço', () => {
    expect(getFreeSearchError('48571961905 08914073912')).toMatch(/um CPF ou um celular/i);
  });

  it('rejeita CPF e celular no mesmo campo', () => {
    expect(getFreeSearchError('48571961905 11951462762')).toMatch(
      /apenas um/i
    );
  });

  it('rejeita ponto e vírgula e quebra de linha', () => {
    expect(getFreeSearchError('48571961905;08914073912')).toMatch(/listas/i);
    expect(getFreeSearchError('a\nb')).toMatch(/listas/i);
  });
});
