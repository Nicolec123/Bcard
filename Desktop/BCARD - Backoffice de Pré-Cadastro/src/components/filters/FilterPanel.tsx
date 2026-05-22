import type { FormEvent } from 'react';
import type { SearchFilters, DocumentValidationStatus } from '../../types/preBoarding';
import { DOCUMENT_STATUS_OPTIONS } from '../../constants/status';
import {
  getDateFilterErrors,
  getDateInputConstraints,
  hasDateFilterErrors,
  withUpdatedAtToChange,
} from '../../utils/filters';
import { Search, RotateCcw, Filter } from 'lucide-react';
import { Select } from '../common/Select';
import { FieldHelp } from '../common/FieldHelp';
import {
  FREE_SEARCH_HELP_PARAGRAPHS,
  getFreeSearchError,
  hasFreeSearchError,
} from '../../utils/freeSearch';

const CHANNEL_OPTIONS = [
  { value: '', label: 'Todos' },
  { value: 'web', label: 'Web' },
  { value: 'whatsapp', label: 'WhatsApp' },
];

const BOOL_OPTIONS = [
  { value: '', label: 'Todos' },
  { value: 'true', label: 'Sim' },
  { value: 'false', label: 'Não' },
];

interface FilterPanelProps {
  filters: SearchFilters;
  onChange: (filters: SearchFilters) => void;
  onSearch: () => void;
  onClear: () => void;
  loading?: boolean;
}

export function FilterPanel({
  filters,
  onChange,
  onSearch,
  onClear,
  loading,
}: FilterPanelProps) {
  const set = <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) =>
    onChange({ ...filters, [key]: value });

  const toggleStatus = (status: DocumentValidationStatus) => {
    const current = filters.document_validation_status;
    const next = current.includes(status)
      ? current.filter((s) => s !== status)
      : [...current, status];
    set('document_validation_status', next);
  };

  const dateErrors = getDateFilterErrors(filters);
  const dateConstraints = getDateInputConstraints(filters);
  const datesInvalid = hasDateFilterErrors(filters);
  const searchError = getFreeSearchError(filters.search);
  const searchInvalid = hasFreeSearchError(filters.search);
  const formInvalid = datesInvalid || searchInvalid;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (formInvalid) return;
    onSearch();
  };

  return (
    <section className="filters card" aria-label="Filtros de busca">
      <div className="filters__header">
        <Filter size={18} aria-hidden />
        <h2>Filtros</h2>
      </div>

      <form onSubmit={handleSubmit} className="filters__form">
        <div className="filters__grid">
          <div
            className={`field field--wide${searchInvalid ? ' field--invalid' : ''}`}
          >
            <div className="field__label-row">
              <label htmlFor="search">Busca livre</label>
              <FieldHelp label="Ajuda sobre busca livre">
                {FREE_SEARCH_HELP_PARAGRAPHS.map((text) => (
                  <p key={text}>{text}</p>
                ))}
              </FieldHelp>
            </div>
            <input
              id="search"
              type="search"
              placeholder="Um nome, e-mail, CPF ou celular por vez…"
              value={filters.search}
              onChange={(e) => set('search', e.target.value)}
              autoComplete="off"
              aria-invalid={searchInvalid}
              aria-describedby={searchError ? 'search-error' : undefined}
            />
            {searchError && (
              <p id="search-error" className="field__hint field__hint--error" role="alert">
                {searchError}
              </p>
            )}
          </div>

          <fieldset className="field field--wide">
            <legend>Status CPF</legend>
            <div className="chip-group">
              {DOCUMENT_STATUS_OPTIONS.map((opt) => (
                <label key={opt.value} className="chip">
                  <input
                    type="checkbox"
                    checked={filters.document_validation_status.includes(
                      opt.value
                    )}
                    onChange={() => toggleStatus(opt.value)}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="field">
            <label htmlFor="channel">Canal</label>
            <Select
              id="channel"
              value={filters.channel}
              onChange={(v) => set('channel', v as SearchFilters['channel'])}
              options={CHANNEL_OPTIONS}
            />
          </div>

          <div className="field">
            <label htmlFor="email_validated">E-mail validado</label>
            <Select
              id="email_validated"
              value={filters.email_validated}
              onChange={(v) =>
                set('email_validated', v as SearchFilters['email_validated'])
              }
              options={BOOL_OPTIONS}
            />
          </div>

          <div className="field">
            <label htmlFor="cel_validated">SMS validado</label>
            <Select
              id="cel_validated"
              value={filters.cel_phone_number_validated}
              onChange={(v) =>
                set(
                  'cel_phone_number_validated',
                  v as SearchFilters['cel_phone_number_validated']
                )
              }
              options={BOOL_OPTIONS}
            />
          </div>

          <div
            className={`field field--range${dateErrors.createdRange ? ' field--invalid' : ''}`}
          >
            <label>Criação — de / até</label>
            <div className="date-range">
              <input
                type="date"
                value={filters.createdAtFrom}
                max={dateConstraints.createdAtFromMax}
                onChange={(e) => set('createdAtFrom', e.target.value)}
                aria-label="Criação a partir de"
                aria-invalid={Boolean(dateErrors.createdRange)}
              />
              <span className="date-range__sep">até</span>
              <input
                type="date"
                value={filters.createdAtTo}
                min={dateConstraints.createdAtToMin}
                onChange={(e) => set('createdAtTo', e.target.value)}
                aria-label="Criação até"
                aria-invalid={Boolean(dateErrors.createdRange)}
              />
            </div>
            {dateErrors.createdRange && (
              <p className="field__hint field__hint--error" role="alert">
                {dateErrors.createdRange}
              </p>
            )}
          </div>

          <div
            className={`field field--range${
              dateErrors.updatedRange || dateErrors.updatedVsCreated
                ? ' field--invalid'
                : ''
            }`}
          >
            <label>Atualização — de / até</label>
            <div className="date-range">
              <input
                type="date"
                value={filters.updatedAtFrom}
                min={dateConstraints.updatedAtFromMin}
                max={dateConstraints.updatedAtFromMax}
                onChange={(e) => set('updatedAtFrom', e.target.value)}
                aria-label="Atualização a partir de"
                aria-invalid={Boolean(
                  dateErrors.updatedRange || dateErrors.updatedVsCreated
                )}
              />
              <span className="date-range__sep">até</span>
              <input
                type="date"
                value={filters.updatedAtTo}
                min={dateConstraints.updatedAtToMin}
                max={dateConstraints.updatedAtToMax}
                onChange={(e) =>
                  onChange(withUpdatedAtToChange(filters, e.target.value))
                }
                aria-label="Atualização até"
                aria-invalid={Boolean(dateErrors.updatedRange)}
              />
            </div>
            {(dateErrors.updatedRange || dateErrors.updatedVsCreated) && (
              <p className="field__hint field__hint--error" role="alert">
                {dateErrors.updatedVsCreated ?? dateErrors.updatedRange}
              </p>
            )}
          </div>

          <div className="field field--toggles">
            <span className="field__label">Erros de envio</span>
            <label className="toggle">
              <input
                type="checkbox"
                checked={filters.email_send_error}
                onChange={(e) => set('email_send_error', e.target.checked)}
              />
              <span className="toggle__track" />
              <span>E-mail</span>
            </label>
            <label className="toggle">
              <input
                type="checkbox"
                checked={filters.sms_send_error}
                onChange={(e) => set('sms_send_error', e.target.checked)}
              />
              <span className="toggle__track" />
              <span>SMS</span>
            </label>
          </div>
        </div>

        <div className="filters__actions">
          <button
            type="submit"
            className="btn btn--primary"
            disabled={loading || formInvalid}
            title={
              searchInvalid
                ? searchError ?? undefined
                : datesInvalid
                  ? 'Corrija os períodos de data antes de buscar'
                  : undefined
            }
          >
            <Search size={18} aria-hidden />
            {loading ? 'Buscando…' : 'Buscar'}
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={onClear}
            disabled={loading}
          >
            <RotateCcw size={18} aria-hidden />
            Limpar filtros
          </button>
        </div>
      </form>
    </section>
  );
}
