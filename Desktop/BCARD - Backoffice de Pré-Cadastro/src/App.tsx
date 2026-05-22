import { lazy, Suspense, useCallback, useState } from 'react';
import type { SortingState } from '@tanstack/react-table';
import { Header } from './components/layout/Header';
import { FilterPanel } from './components/filters/FilterPanel';
import { EmptyState } from './components/common/EmptyState';
import { WarningBanner } from './components/common/WarningBanner';
import { DataTable } from './components/table/DataTable';
import { ResultsToolbar } from './components/results/ResultsToolbar';

const DetailDrawer = lazy(() =>
  import('./components/detail/DetailDrawer').then((m) => ({ default: m.DetailDrawer }))
);
const ConfirmDialog = lazy(() =>
  import('./components/common/ConfirmDialog').then((m) => ({ default: m.ConfirmDialog }))
);
import { ToastProvider, useToast } from './context/ToastContext';
import {
  EMPTY_FILTERS,
  type PreBoardingRecord,
  type SearchFilters,
  type CsvLayout,
} from './types/preBoarding';
import {
  getDateFilterErrorMessage,
  hasActiveFilters,
  hasDateFilterErrors,
} from './utils/filters';
import { getFreeSearchError, hasFreeSearchError } from './utils/freeSearch';
import { devLog } from './utils/debug';
import { searchPreBoarding, resendEmail, resendSms } from './api/preBoarding';
import { ApiError } from './api/client';
import { CSV_EXPORT_LIMIT } from './constants/status';
import { buildCsv, csvFilename, downloadCsv, recordsForCsvExport } from './utils/csv';
import {
  createDefaultVisibleColumns,
  type TableColumnId,
} from './components/table/columnConfig';

type ConfirmAction =
  | { type: 'email'; record: PreBoardingRecord }
  | { type: 'sms'; record: PreBoardingRecord };

function AppContent() {
  const { showSuccess, showError } = useToast();
  const [draftFilters, setDraftFilters] = useState<SearchFilters>(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState<SearchFilters | null>(null);
  const [records, setRecords] = useState<PreBoardingRecord[]>([]);
  const [limitWarning, setLimitWarning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<PreBoardingRecord | null>(null);
  const [visibleColumns, setVisibleColumns] = useState<Set<TableColumnId>>(
    createDefaultVisibleColumns
  );
  const [csvLayout, setCsvLayout] = useState<CsvLayout>('complete');
  const [confirm, setConfirm] = useState<ConfirmAction | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'updatedAt', desc: true },
  ]);

  const hasSearched = appliedFilters !== null;
  const showEmpty = !hasSearched;
  const exportBlocked = records.length > CSV_EXPORT_LIMIT;
  const noResults = hasSearched && !loading && records.length === 0 && !error;

  const handleSearch = useCallback(async () => {
    if (!hasActiveFilters(draftFilters)) {
      showError('Aplique ao menos um filtro antes de buscar.');
      return;
    }
    if (hasDateFilterErrors(draftFilters)) {
      showError(
        getDateFilterErrorMessage(draftFilters) ??
          'Corrija os períodos de data antes de buscar.'
      );
      return;
    }
    if (hasFreeSearchError(draftFilters.search)) {
      showError(
        getFreeSearchError(draftFilters.search) ??
          'Corrija o campo Busca livre antes de buscar.'
      );
      return;
    }
    setLoading(true);
    setError(null);
    setLimitWarning(false);
    setAppliedFilters({ ...draftFilters });
    try {
      const { records: data, limitWarning: warning } =
        await searchPreBoarding(draftFilters);
      devLog('Busca concluída (estado da tela)', {
        totalRegistros: data.length,
        limitWarning: warning,
        semResultados: data.length === 0,
      });
      setRecords(data);
      setLimitWarning(warning);
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : 'Falha ao buscar registros.';
      setError(msg);
      setRecords([]);
      setLimitWarning(false);
    } finally {
      setLoading(false);
    }
  }, [draftFilters, showError]);

  const handleClear = () => {
    setDraftFilters(EMPTY_FILTERS);
    setAppliedFilters(null);
    setRecords([]);
    setLimitWarning(false);
    setError(null);
    setSelected(null);
  };

  const handleExport = () => {
    if (records.length === 0) return;
    const exportRecords = recordsForCsvExport(records, csvLayout);
    if (exportRecords.length > CSV_EXPORT_LIMIT) {
      showError(
        `Exportação limitada a ${CSV_EXPORT_LIMIT.toLocaleString('pt-BR')} linhas. Refine os filtros.`
      );
      return;
    }
    const content = buildCsv(records, csvLayout);
    downloadCsv(content, csvFilename());
    if (csvLayout === 'errors' && exportRecords.length === 0) {
      showSuccess(
        'CSV exportado (nenhum registro com erro de envio de e-mail ou SMS no resultado).'
      );
      return;
    }
    showSuccess('CSV exportado com sucesso.');
  };

  const runConfirm = async () => {
    if (!confirm) return;
    setConfirmLoading(true);
    try {
      if (confirm.type === 'email') {
        await resendEmail(confirm.record.id);
        showSuccess('E-mail de validação reenviado.');
      } else {
        await resendSms(confirm.record.id);
        showSuccess('SMS de validação reenviado.');
      }
      setConfirm(null);
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : 'Falha ao reenviar notificação.';
      showError(msg);
    } finally {
      setConfirmLoading(false);
    }
  };

  const confirmMessage =
    confirm?.type === 'email'
      ? `Reenviar código de validação para ${confirm.record.email}?`
      : confirm
        ? `Reenviar código SMS para ${confirm.record.cel_phone_number}?`
        : '';

  return (
    <div className="app">
      <Header />
      <main className="app__main">
        <FilterPanel
          filters={draftFilters}
          onChange={setDraftFilters}
          onSearch={handleSearch}
          onClear={handleClear}
          loading={loading}
        />

        {showEmpty && <EmptyState />}

        {hasSearched && (
          <section className="results card">
            {loading && (
              <div className="results__loading" role="status">
                <span className="spinner" />
                Carregando registros…
              </div>
            )}

            {!loading && error && (
              <WarningBanner variant="warning">{error}</WarningBanner>
            )}

            {!loading && limitWarning && (
              <WarningBanner variant="warning">
                A consulta retornou muitos registros. Refine os filtros para melhor
                desempenho e resultados mais precisos.
              </WarningBanner>
            )}

            {!loading && exportBlocked && (
              <WarningBanner variant="warning">
                Exportação CSV bloqueada: o resultado tem{' '}
                <strong>{records.length.toLocaleString('pt-BR')}</strong> linhas (máximo{' '}
                {CSV_EXPORT_LIMIT.toLocaleString('pt-BR')}). Refine os filtros antes de
                exportar.
              </WarningBanner>
            )}

            {!loading && noResults && (
              <WarningBanner variant="info">
                Nenhum registro encontrado para os filtros aplicados.
              </WarningBanner>
            )}

            {!loading && records.length > 0 && (
              <>
                <ResultsToolbar
                  count={records.length}
                  csvLayout={csvLayout}
                  onCsvLayoutChange={setCsvLayout}
                  onExport={handleExport}
                  exportDisabled={exportBlocked}
                  exportDisabledTitle={`Máximo ${CSV_EXPORT_LIMIT.toLocaleString('pt-BR')} linhas por exportação`}
                  visibleColumns={visibleColumns}
                  onVisibleColumnsChange={setVisibleColumns}
                />
                <DataTable
                  data={records}
                  visibleColumns={visibleColumns}
                  sorting={sorting}
                  onSortingChange={setSorting}
                  onRowClick={setSelected}
                />
              </>
            )}
          </section>
        )}
      </main>

      <Suspense fallback={null}>
        <DetailDrawer
          record={selected}
          onClose={() => setSelected(null)}
          onResendEmail={(r) => setConfirm({ type: 'email', record: r })}
          onResendSms={(r) => setConfirm({ type: 'sms', record: r })}
        />

        <ConfirmDialog
          open={confirm !== null}
          title="Confirmar reenvio"
          message={confirmMessage}
          loading={confirmLoading}
          onConfirm={runConfirm}
          onCancel={() => setConfirm(null)}
        />
      </Suspense>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}
