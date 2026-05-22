import { format, parseISO, isValid } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { Channel } from '../types/preBoarding';

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '—';
  const date = parseISO(value);
  if (!isValid(date)) return value;
  return format(date, 'dd/MM/yyyy HH:mm', { locale: ptBR });
}

export function formatDateTimeSeconds(value: string | null | undefined): string {
  if (!value) return '';
  const date = parseISO(value);
  if (!isValid(date)) return value;
  return format(date, 'dd/MM/yyyy HH:mm:ss', { locale: ptBR });
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return '';
  const date = parseISO(value);
  if (!isValid(date)) return value;
  return format(date, 'dd/MM/yyyy', { locale: ptBR });
}

export function truncateUuid(id: string, length = 8): string {
  return id.slice(0, length);
}

export function boolLabel(value: boolean): string {
  return value ? 'Sim' : 'Não';
}

export function normalizeChannel(channel: Channel | null): Channel {
  return channel ?? 'web';
}

export function channelLabel(channel: string | null): string {
  const normalized = normalizeChannel(channel as Channel | null);
  return normalized === 'whatsapp' ? 'WhatsApp' : 'Web';
}
