import type { CsvLayout, PreBoardingRecord } from '../types/preBoarding';
import {
  boolLabel,
  channelLabel,
  formatDate,
  formatDateTimeSeconds,
} from './format';
import { maskCpf } from './mask';
import { STATUS_BADGE } from '../constants/status';

const SEP = ';';

function escapeCell(value: string): string {
  if (value.includes('"') || value.includes(SEP) || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function row(cells: string[]): string {
  return cells.map(escapeCell).join(SEP);
}

function statusLabel(status: PreBoardingRecord['document_validation_status']): string {
  if (!status) return '';
  return STATUS_BADGE[status]?.label ?? status;
}

function completeHeaders(): string[] {
  return [
    'ID',
    'Nome',
    'CPF',
    'Data Nascimento',
    'Status CPF',
    'Status RFB',
    'Protocolo RFB',
    'Data Consulta RFB',
    'Data Inscrição RFB',
    'Nome Mãe RFB',
    'E-mail',
    'E-mail Validado',
    'Data Validação E-mail',
    'Erro Envio E-mail',
    'Data Envio E-mail',
    'Celular',
    'SMS Validado',
    'Data Validação SMS',
    'Erro Envio SMS',
    'Data Envio SMS',
    'Canal',
    'Observações',
    'Criado em',
    'Atualizado em',
  ];
}

function completeRow(r: PreBoardingRecord): string[] {
  return [
    r.id,
    r.name ?? '',
    r.document ? maskCpf(r.document) : '',
    formatDate(r.birth_date),
    statusLabel(r.document_validation_status),
    r.rfb_status ?? '',
    r.rfb_protocol ?? '',
    formatDateTimeSeconds(r.rfb_requested_at),
    formatDate(r.rfb_registration_date),
    r.rfb_mother_name ?? '',
    r.email ?? '',
    boolLabel(r.email_validated),
    formatDateTimeSeconds(r.email_validated_at),
    boolLabel(r.email_send_error),
    formatDateTimeSeconds(r.email_sent_at),
    r.cel_phone_number ?? '',
    boolLabel(r.cel_phone_number_validated),
    formatDateTimeSeconds(r.cel_phone_number_validated_at),
    boolLabel(r.sms_send_error),
    formatDateTimeSeconds(r.sms_sent_at),
    channelLabel(r.channel),
    r.observations ?? '',
    formatDateTimeSeconds(r.createdAt),
    formatDateTimeSeconds(r.updatedAt),
  ];
}

function errorsHeaders(): string[] {
  return [
    'ID',
    'CPF',
    'Nome',
    'E-mail',
    'Celular',
    'Erro E-mail (S/N)',
    'Data Último Envio E-mail',
    'Erro SMS (S/N)',
    'Data Último Envio SMS',
    'Observações',
    'Atualizado em',
  ];
}

/** Layout C (8.4): fila de retrabalho — falha no envio de e-mail ou SMS. */
export function hasSendError(r: PreBoardingRecord): boolean {
  return r.email_send_error || r.sms_send_error;
}

export function recordsForCsvExport(
  records: PreBoardingRecord[],
  layout: CsvLayout
): PreBoardingRecord[] {
  if (layout === 'complete') return records;
  return records.filter(hasSendError);
}

function errorsRow(r: PreBoardingRecord): string[] {
  return [
    r.id,
    r.document ?? '',
    r.name ?? '',
    r.email ?? '',
    r.cel_phone_number ?? '',
    boolLabel(r.email_send_error),
    formatDateTimeSeconds(r.email_sent_at),
    boolLabel(r.sms_send_error),
    formatDateTimeSeconds(r.sms_sent_at),
    r.observations ?? '',
    formatDateTimeSeconds(r.updatedAt),
  ];
}

export function buildCsv(
  records: PreBoardingRecord[],
  layout: CsvLayout
): string {
  const exportRecords = recordsForCsvExport(records, layout);
  const headers = layout === 'complete' ? completeHeaders() : errorsHeaders();
  const toRow = layout === 'complete' ? completeRow : errorsRow;
  const lines = [row(headers), ...exportRecords.map((r) => row(toRow(r)))];
  return '\uFEFF' + lines.join('\r\n');
}

export function csvFilename(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `preboarding_export_${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}.csv`;
}

export function downloadCsv(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
