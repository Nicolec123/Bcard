/** Colunas da tabela principal — visibilidade na UI; exportação CSV usa layout fixo. */
export const TABLE_COLUMN_CONFIG = [
  { id: 'id', label: 'ID', defaultVisible: true },
  { id: 'name', label: 'Nome', defaultVisible: true },
  { id: 'document', label: 'CPF', defaultVisible: true },
  { id: 'channel', label: 'Canal', defaultVisible: true },
  { id: 'document_validation_status', label: 'Status CPF', defaultVisible: true },
  { id: 'rfb_status', label: 'Status RFB', defaultVisible: true },
  { id: 'email', label: 'E-mail', defaultVisible: true },
  { id: 'cel_phone_number', label: 'Celular', defaultVisible: true },
  { id: 'email_validated', label: 'E-mail validado', defaultVisible: true },
  { id: 'email_send_error', label: 'Erro e-mail', defaultVisible: true },
  { id: 'cel_phone_number_validated', label: 'SMS validado', defaultVisible: true },
  { id: 'sms_send_error', label: 'Erro SMS', defaultVisible: true },
  { id: 'observations', label: 'Observações', defaultVisible: true },
  { id: 'createdAt', label: 'Criado em', defaultVisible: true },
  { id: 'updatedAt', label: 'Atualizado em', defaultVisible: true },
  { id: 'birth_date', label: 'Data de nascimento', defaultVisible: false },
  { id: 'rfb_protocol', label: 'Protocolo RFB', defaultVisible: false },
  { id: 'rfb_requested_at', label: 'Consulta RFB', defaultVisible: false },
  { id: 'rfb_registration_date', label: 'Inscrição RFB', defaultVisible: false },
  { id: 'rfb_mother_name', label: 'Nome mãe RFB', defaultVisible: false },
  { id: 'email_sent_at', label: 'Envio e-mail', defaultVisible: false },
  { id: 'sms_sent_at', label: 'Envio SMS', defaultVisible: false },
  { id: 'email_validated_at', label: 'Validação e-mail', defaultVisible: false },
  { id: 'cel_phone_number_validated_at', label: 'Validação SMS', defaultVisible: false },
] as const;

export type TableColumnId = (typeof TABLE_COLUMN_CONFIG)[number]['id'];

export const TABLE_COLUMN_ORDER: TableColumnId[] = TABLE_COLUMN_CONFIG.map((c) => c.id);

const labels = Object.fromEntries(
  TABLE_COLUMN_CONFIG.map((c) => [c.id, c.label])
) as Record<TableColumnId, string>;

export function getColumnLabel(id: TableColumnId): string {
  return labels[id];
}

export function createDefaultVisibleColumns(): Set<TableColumnId> {
  return new Set(
    TABLE_COLUMN_CONFIG.filter((c) => c.defaultVisible).map((c) => c.id)
  );
}
