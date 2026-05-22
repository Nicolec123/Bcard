import type { PreBoardingRecord } from '../../types/preBoarding';

/** Registro mínimo preenchido para testes de CSV e formatação. */
export function makePreBoardingRecord(
  overrides: Partial<PreBoardingRecord> = {}
): PreBoardingRecord {
  return {
    id: '550e8400-e29b-41d4-a716-446655440000',
    name: 'Maria Santos',
    document: '12345678901',
    birth_date: '1990-05-15',
    channel: 'web',
    document_validation_status: 'VALIDATED',
    rfb_status: 'REGULAR',
    rfb_protocol: 'PROT-001',
    rfb_requested_at: '2025-03-10T14:30:00.000Z',
    rfb_registration_date: '2010-01-20',
    rfb_mother_name: 'Ana Santos',
    email: 'maria@example.com',
    email_validated: true,
    email_validated_at: '2025-03-11T10:00:00.000Z',
    email_sent_at: '2025-03-10T15:00:00.000Z',
    email_send_error: false,
    cel_phone_number: '11999998888',
    cel_phone_number_validated: false,
    cel_phone_number_validated_at: null,
    sms_sent_at: '2025-03-10T16:00:00.000Z',
    sms_send_error: true,
    observations: 'Observação; com "aspas"',
    createdAt: '2025-03-01T08:00:00.000Z',
    updatedAt: '2025-03-12T18:45:30.000Z',
    ...overrides,
  };
}
