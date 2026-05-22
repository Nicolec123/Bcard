import type { ReactNode } from 'react';
import { formatDate, formatDateTime } from './format';

/** Textos exibidos quando a API não retorna o dado (tabela e detalhes). */
export const EMPTY_LABEL = {
  name: 'Sem nome',
  document: 'CPF não informado',
  email: 'E-mail não informado',
  phone: 'Celular não informado',
  rfbStatus: 'Não consultado',
  rfbProtocol: 'Protocolo não informado',
  rfbMotherName: 'Nome não informado',
  birthDate: 'Data não informada',
  rfbRegistrationDate: 'Data não informada',
  rfbRequestedAt: 'Consulta não realizada',
  observations: 'Sem observações',
  documentStatus: 'Não consultado',
  emailSentAt: 'Não enviado',
  smsSentAt: 'Não enviado',
  emailValidatedAt: 'Não validado',
  smsValidatedAt: 'Não validado',
  generic: 'Não informado',
} as const;

export function hasText(value: string | null | undefined): boolean {
  return Boolean(value?.trim());
}

function emptySpan(label: string): ReactNode {
  return <span className="text-muted">{label}</span>;
}

export function cellText(
  value: string | null | undefined,
  emptyLabel: string
): ReactNode {
  if (!hasText(value)) return emptySpan(emptyLabel);
  return value!.trim();
}

export function cellDate(
  value: string | null | undefined,
  emptyLabel: string = EMPTY_LABEL.birthDate
): ReactNode {
  if (!value) return emptySpan(emptyLabel);
  const formatted = formatDate(value);
  if (!formatted) return emptySpan(emptyLabel);
  return formatted;
}

export function cellDateTime(
  value: string | null | undefined,
  emptyLabel: string
): ReactNode {
  if (!value) return emptySpan(emptyLabel);
  const formatted = formatDateTime(value);
  if (formatted === '—') return emptySpan(emptyLabel);
  return formatted;
}
