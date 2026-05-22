/** Parágrafos exibidos no popover de ajuda do campo Busca livre. */
export const FREE_SEARCH_HELP_PARAGRAPHS = [
  'O sistema aceita um único critério por consulta: nome, e-mail, CPF ou celular.',
  'Não combine valores (por exemplo, CPF e telefone no mesmo campo) e não cole listas separadas por vírgula.',
  'Para vários registros, use outros filtros (datas, status, erros de envio) ou faça buscas separadas.',
] as const;

const LIST_SEPARATOR = /[,;|\r\n]/;

/** Dois ou mais blocos numéricos (10–11 dígitos) separados por espaço. */
const MULTI_NUMERIC_SPACED = /\d{10,11}(?:\s+\d{10,11})+/;

export function getFreeSearchError(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  if (LIST_SEPARATOR.test(trimmed)) {
    return 'Informe apenas um dado por vez. O sistema não aceita listas (vírgula, ponto e vírgula ou quebra de linha).';
  }

  const elevenDigitRuns = trimmed.match(/\d{11}/g);
  if (elevenDigitRuns && elevenDigitRuns.length > 1) {
    return 'Informe apenas um CPF ou um celular por vez. O sistema não busca vários documentos na mesma consulta.';
  }

  const normalizedSpaces = trimmed.replace(/[.\-/()]/g, ' ');
  if (MULTI_NUMERIC_SPACED.test(normalizedSpaces)) {
    return 'Informe apenas um dado por vez. Não combine CPF e celular (nem dois números) no mesmo campo.';
  }

  const digitsOnly = trimmed.replace(/\D/g, '');
  if (digitsOnly.length > 11 && /^\d[\d\s.\-/]*\d$/.test(trimmed.replace(/\s/g, ''))) {
    return 'Informe apenas um CPF ou um celular por vez. O sistema não aceita vários números juntos.';
  }

  return null;
}

export function hasFreeSearchError(value: string): boolean {
  return getFreeSearchError(value) !== null;
}
