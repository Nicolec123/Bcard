import { useEffect, type ReactNode } from 'react';
import { X, Mail, MessageSquare } from 'lucide-react';
import type { PreBoardingRecord } from '../../types/preBoarding';
import { StatusBadge } from '../common/StatusBadge';
import { ChannelBadge } from '../common/ChannelBadge';
import { BoolIcon } from '../common/BoolIcon';
import { AlertIcon } from '../common/AlertIcon';
import { maskCpf } from '../../utils/mask';
import {
  EMPTY_LABEL,
  cellDate,
  cellDateTime,
  cellText,
  hasText,
} from '../../utils/displayValue';

interface DetailDrawerProps {
  record: PreBoardingRecord | null;
  onClose: () => void;
  onResendEmail: (record: PreBoardingRecord) => void;
  onResendSms: (record: PreBoardingRecord) => void;
}

function Field({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="detail-field">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="detail-section">
      <h3>{title}</h3>
      <dl className="detail-grid">{children}</dl>
    </section>
  );
}

export function DetailDrawer({
  record,
  onClose,
  onResendEmail,
  onResendSms,
}: DetailDrawerProps) {
  useEffect(() => {
    if (!record) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [record, onClose]);

  const open = Boolean(record);
  const emailEnabled = record && !record.email_validated;
  const smsEnabled =
    record &&
    !record.cel_phone_number_validated &&
    record.channel !== 'whatsapp';

  return (
    <>
      <div
        className={`drawer-backdrop ${open ? 'drawer-backdrop--open' : ''}`}
        onClick={onClose}
        aria-hidden={!open}
      />
      <aside
        className={`drawer ${open ? 'drawer--open' : ''}`}
        aria-hidden={!open}
        aria-label="Detalhes do registro"
      >
        {record && (
          <>
            <header className="drawer__header">
              <div>
                <p className="drawer__id" title={record.id}>
                  {record.id.slice(0, 8)}…
                </p>
                <h2>{hasText(record.name) ? record.name!.trim() : EMPTY_LABEL.name}</h2>
              </div>
              <button
                type="button"
                className="btn btn--icon"
                onClick={onClose}
                aria-label="Fechar"
              >
                <X size={20} />
              </button>
            </header>

            <div className="drawer__actions">
              <button
                type="button"
                className="btn btn--secondary"
                disabled={!emailEnabled}
                title={
                  record.email_validated
                    ? 'E-mail já validado'
                    : 'Reenviar código de validação por e-mail'
                }
                onClick={() => onResendEmail(record)}
              >
                <Mail size={16} aria-hidden />
                Reenviar e-mail
              </button>
              <button
                type="button"
                className="btn btn--secondary"
                disabled={!smsEnabled}
                title={
                  record.cel_phone_number_validated
                    ? 'SMS já validado'
                    : record.channel === 'whatsapp'
                      ? 'Canal WhatsApp não usa SMS'
                      : 'Reenviar código SMS'
                }
                onClick={() => onResendSms(record)}
              >
                <MessageSquare size={16} aria-hidden />
                Reenviar SMS
              </button>
            </div>

            <div className="drawer__body">
              <Section title="Dados pessoais">
                <Field label="Nome" value={cellText(record.name, EMPTY_LABEL.name)} />
                <Field
                  label="CPF"
                  value={
                    hasText(record.document)
                      ? maskCpf(record.document)
                      : cellText(record.document, EMPTY_LABEL.document)
                  }
                />
                <Field
                  label="Data nascimento"
                  value={cellDate(record.birth_date, EMPTY_LABEL.birthDate)}
                />
                <Field label="E-mail" value={cellText(record.email, EMPTY_LABEL.email)} />
                <Field
                  label="Celular"
                  value={cellText(record.cel_phone_number, EMPTY_LABEL.phone)}
                />
                <Field label="Canal" value={<ChannelBadge channel={record.channel} />} />
              </Section>

              <Section title="Validação de documento">
                <Field
                  label="Status CPF"
                  value={
                    <StatusBadge status={record.document_validation_status} />
                  }
                />
                <Field
                  label="Status RFB"
                  value={cellText(record.rfb_status, EMPTY_LABEL.rfbStatus)}
                />
                <Field
                  label="Protocolo RFB"
                  value={cellText(record.rfb_protocol, EMPTY_LABEL.rfbProtocol)}
                />
                <Field
                  label="Consulta RFB"
                  value={cellDateTime(record.rfb_requested_at, EMPTY_LABEL.rfbRequestedAt)}
                />
                <Field
                  label="Inscrição RFB"
                  value={cellDate(record.rfb_registration_date, EMPTY_LABEL.rfbRegistrationDate)}
                />
                <Field
                  label="Nome mãe RFB"
                  value={cellText(record.rfb_mother_name, EMPTY_LABEL.rfbMotherName)}
                />
              </Section>

              <Section title="E-mail">
                <Field label="Validado" value={<BoolIcon value={record.email_validated} />} />
                <Field
                  label="Validado em"
                  value={cellDateTime(record.email_validated_at, EMPTY_LABEL.emailValidatedAt)}
                />
                <Field
                  label="Enviado em"
                  value={cellDateTime(record.email_sent_at, EMPTY_LABEL.emailSentAt)}
                />
                <Field
                  label="Erro envio"
                  value={<AlertIcon active={record.email_send_error} />}
                />
              </Section>

              <Section title="SMS">
                <Field
                  label="Validado"
                  value={<BoolIcon value={record.cel_phone_number_validated} />}
                />
                <Field
                  label="Validado em"
                  value={cellDateTime(
                    record.cel_phone_number_validated_at,
                    EMPTY_LABEL.smsValidatedAt
                  )}
                />
                <Field
                  label="Enviado em"
                  value={cellDateTime(record.sms_sent_at, EMPTY_LABEL.smsSentAt)}
                />
                <Field
                  label="Erro envio"
                  value={<AlertIcon active={record.sms_send_error} />}
                />
              </Section>

              <Section title="Outros">
                <Field
                  label="Observações"
                  value={cellText(record.observations, EMPTY_LABEL.observations)}
                />
                <Field
                  label="Criado em"
                  value={cellDateTime(record.createdAt, EMPTY_LABEL.generic)}
                />
                <Field
                  label="Atualizado em"
                  value={cellDateTime(record.updatedAt, EMPTY_LABEL.generic)}
                />
              </Section>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
