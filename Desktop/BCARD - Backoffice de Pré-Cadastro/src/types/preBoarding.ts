export type DocumentValidationStatus =
  | 'PENDING'
  | 'VALIDATING'
  | 'VALIDATED'
  | 'INVALID'
  | 'BIRTH_DATE_MISMATCH'
  | 'ERROR';

export type Channel = 'web' | 'whatsapp';

export interface PreBoardingRecord {
  id: string;
  name: string | null;
  document: string | null;
  birth_date: string | null;
  channel: Channel | null;
  document_validation_status: DocumentValidationStatus | null;
  rfb_status: string | null;
  rfb_protocol: string | null;
  rfb_requested_at: string | null;
  rfb_registration_date: string | null;
  rfb_mother_name: string | null;
  email: string | null;
  email_validated: boolean;
  email_validated_at: string | null;
  email_sent_at: string | null;
  email_send_error: boolean;
  cel_phone_number: string | null;
  cel_phone_number_validated: boolean;
  cel_phone_number_validated_at: string | null;
  sms_sent_at: string | null;
  sms_send_error: boolean;
  observations: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SearchFilters {
  search: string;
  document_validation_status: DocumentValidationStatus[];
  channel: '' | Channel;
  email_validated: '' | 'true' | 'false';
  cel_phone_number_validated: '' | 'true' | 'false';
  email_send_error: boolean;
  sms_send_error: boolean;
  createdAtFrom: string;
  createdAtTo: string;
  updatedAtFrom: string;
  updatedAtTo: string;
}

export const EMPTY_FILTERS: SearchFilters = {
  search: '',
  document_validation_status: [],
  channel: '',
  email_validated: '',
  cel_phone_number_validated: '',
  email_send_error: false,
  sms_send_error: false,
  createdAtFrom: '',
  createdAtTo: '',
  updatedAtFrom: '',
  updatedAtTo: '',
};

export type CsvLayout = 'complete' | 'errors';
