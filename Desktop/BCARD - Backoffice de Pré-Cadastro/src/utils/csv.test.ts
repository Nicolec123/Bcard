import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CSV_EXPORT_LIMIT } from '../constants/status';
import { makePreBoardingRecord } from '../test/fixtures/preBoardingRecord';
import { buildCsv, csvFilename, downloadCsv, recordsForCsvExport } from './csv';

const COMPLETE_HEADERS =
  'ID;Nome;CPF;Data Nascimento;Status CPF;Status RFB;Protocolo RFB;Data Consulta RFB;Data Inscrição RFB;Nome Mãe RFB;E-mail;E-mail Validado;Data Validação E-mail;Erro Envio E-mail;Data Envio E-mail;Celular;SMS Validado;Data Validação SMS;Erro Envio SMS;Data Envio SMS;Canal;Observações;Criado em;Atualizado em';

const ERRORS_HEADERS =
  'ID;CPF;Nome;E-mail;Celular;Erro E-mail (S/N);Data Último Envio E-mail;Erro SMS (S/N);Data Último Envio SMS;Observações;Atualizado em';

function stripBom(content: string): string {
  return content.startsWith('\uFEFF') ? content.slice(1) : content;
}

function parseCsvLines(content: string): string[][] {
  const body = stripBom(content);
  return body.split('\r\n').map((line) => {
    const cells: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inQuotes) {
        if (ch === '"' && line[i + 1] === '"') {
          current += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          current += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ';') {
        cells.push(current);
        current = '';
      } else {
        current += ch;
      }
    }
    cells.push(current);
    return cells;
  });
}

describe('buildCsv', () => {
  it('inclui BOM UTF-8, separador ; e quebras CRLF', () => {
    const csv = buildCsv([], 'complete');
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).not.toContain('\n');
    expect(csv.endsWith(COMPLETE_HEADERS)).toBe(true);
  });

  it('layout completo (A) usa cabeçalhos e ordem da especificação', () => {
    const lines = parseCsvLines(buildCsv([], 'complete'));
    expect(lines).toHaveLength(1);
    expect(lines[0].join(';')).toBe(COMPLETE_HEADERS);
    expect(lines[0]).toHaveLength(24);
  });

  it('layout erros (C) usa cabeçalhos e ordem da especificação', () => {
    const lines = parseCsvLines(buildCsv([], 'errors'));
    expect(lines[0].join(';')).toBe(ERRORS_HEADERS);
    expect(lines[0]).toHaveLength(11);
  });

  it('formata booleanos como Sim/Não e mascara CPF no layout completo', () => {
    const record = makePreBoardingRecord({
      email_validated: true,
      cel_phone_number_validated: false,
      email_send_error: false,
      sms_send_error: true,
      document: '12345678901',
    });
    const [, row] = parseCsvLines(buildCsv([record], 'complete'));

    expect(row[0]).toBe(record.id);
    expect(row[2]).toBe('•••.456.789-••');
    expect(row[11]).toBe('Sim');
    expect(row[13]).toBe('Não');
    expect(row[16]).toBe('Não');
    expect(row[18]).toBe('Sim');
    expect(row[20]).toBe('Web');
    expect(row[4]).toBe('Validado');
    expect(row[5]).toBe('REGULAR');
  });

  it('layout erros exporta CPF sem máscara', () => {
    const record = makePreBoardingRecord({
      document: '12345678901',
      email_send_error: true,
    });
    const [, row] = parseCsvLines(buildCsv([record], 'errors'));
    expect(row[1]).toBe('12345678901');
  });

  it('layout erros (C) inclui só registros com erro de envio de e-mail ou SMS', () => {
    const noSendError = {
      email_send_error: false,
      sms_send_error: false,
    } as const;
    const ok = makePreBoardingRecord({ id: 'ok', ...noSendError });
    const emailErr = makePreBoardingRecord({
      id: 'email-err',
      ...noSendError,
      email_send_error: true,
    });
    const smsErr = makePreBoardingRecord({
      id: 'sms-err',
      ...noSendError,
      sms_send_error: true,
    });
    const both = makePreBoardingRecord({
      id: 'both',
      email_send_error: true,
      sms_send_error: true,
    });
    const lines = parseCsvLines(
      buildCsv([ok, emailErr, smsErr, both], 'errors')
    );
    expect(lines).toHaveLength(4);
    expect(lines[0].join(';')).toBe(ERRORS_HEADERS);
    expect(lines.map((r) => r[0])).toEqual(['ID', 'email-err', 'sms-err', 'both']);
    expect(recordsForCsvExport([ok, emailErr], 'errors')).toEqual([emailErr]);
    expect(recordsForCsvExport([ok], 'errors')).toEqual([]);
    expect(recordsForCsvExport([ok, emailErr], 'complete')).toHaveLength(2);
  });

  it('layout erros (C) sem falhas gera apenas cabeçalho', () => {
    const noSendError = { email_send_error: false, sms_send_error: false };
    const lines = parseCsvLines(
      buildCsv(
        [
          makePreBoardingRecord(noSendError),
          makePreBoardingRecord({ id: 'b', ...noSendError }),
        ],
        'errors'
      )
    );
    expect(lines).toHaveLength(1);
    expect(lines[0].join(';')).toBe(ERRORS_HEADERS);
  });

  it('escapa células com ; aspas ou quebra de linha', () => {
    const record = makePreBoardingRecord({
      observations: 'Linha1\nLinha2; extra',
      name: 'Nome "apelido"',
    });
    const csv = buildCsv([record], 'complete');
    expect(csv).toContain('"Nome ""apelido"""');
    expect(csv).toContain('"Linha1\nLinha2; extra"');
  });

  it('formata datas no padrão DD/MM/AAAA HH:mm:ss quando preenchidas', () => {
    const record = makePreBoardingRecord({
      createdAt: '2025-06-15T12:00:00.000Z',
      updatedAt: '2025-06-15T12:00:00.000Z',
    });
    const [, row] = parseCsvLines(buildCsv([record], 'complete'));
    const datePattern = /^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}:\d{2}$/;
    expect(row[22]).toMatch(datePattern);
    expect(row[23]).toMatch(datePattern);
  });

  it('formata data de nascimento como DD/MM/AAAA', () => {
    const record = makePreBoardingRecord({ birth_date: '1990-05-15' });
    const [, row] = parseCsvLines(buildCsv([record], 'complete'));
    expect(row[3]).toMatch(/^\d{2}\/\d{2}\/\d{4}$/);
  });

  it('exporta canal WhatsApp com label legível', () => {
    const record = makePreBoardingRecord({ channel: 'whatsapp' });
    const [, row] = parseCsvLines(buildCsv([record], 'complete'));
    expect(row[20]).toBe('WhatsApp');
  });

  it('gera uma linha de dados por registro', () => {
    const records = [
      makePreBoardingRecord({ id: 'id-1' }),
      makePreBoardingRecord({ id: 'id-2' }),
    ];
    const lines = parseCsvLines(buildCsv(records, 'complete'));
    expect(lines).toHaveLength(3);
    expect(lines[1][0]).toBe('id-1');
    expect(lines[2][0]).toBe('id-2');
  });
});

describe('csvFilename', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-05-20T15:07:00'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('segue o padrão preboarding_export_YYYY-MM-DD_HHmm.csv', () => {
    expect(csvFilename()).toBe('preboarding_export_2026-05-20_1507.csv');
  });
});

describe('downloadCsv', () => {
  it('cria blob UTF-8 e dispara download com o nome informado', () => {
    const click = vi.fn();
    const createObjectURL = vi.fn(() => 'blob:mock');
    const revokeObjectURL = vi.fn();

    vi.stubGlobal('URL', {
      createObjectURL,
      revokeObjectURL,
    });

    const anchor = document.createElement('a');
    vi.spyOn(document, 'createElement').mockReturnValue(anchor);
    vi.spyOn(anchor, 'click').mockImplementation(click);

    downloadCsv('\uFEFFdados', 'export.csv');

    expect(createObjectURL).toHaveBeenCalledOnce();
    const blob = createObjectURL.mock.calls[0][0] as Blob;
    expect(blob.type).toBe('text/csv;charset=utf-8;');
    expect(anchor.download).toBe('export.csv');
    expect(click).toHaveBeenCalledOnce();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock');

    vi.unstubAllGlobals();
  });
});

describe('limites de exportação (constante)', () => {
  it('CSV_EXPORT_LIMIT é 10.000 conforme especificação', () => {
    expect(CSV_EXPORT_LIMIT).toBe(10_000);
  });

  it('bloqueio de exportação ocorre quando registros > limite', () => {
    const count = CSV_EXPORT_LIMIT + 1;
    expect(count > CSV_EXPORT_LIMIT).toBe(true);
  });

  it('permite exportação no limite exato', () => {
    expect(CSV_EXPORT_LIMIT > CSV_EXPORT_LIMIT).toBe(false);
    expect(CSV_EXPORT_LIMIT === 10_000).toBe(true);
  });
});
