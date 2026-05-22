import { Download } from 'lucide-react';
import type { CsvLayout } from '../../types/preBoarding';
import { ColumnToggle } from '../table/ColumnToggle';
import { Select } from '../common/Select';
import type { TableColumnId } from '../table/columnConfig';

interface ResultsToolbarProps {
  count: number;
  csvLayout: CsvLayout;
  onCsvLayoutChange: (layout: CsvLayout) => void;
  onExport: () => void;
  exportDisabled?: boolean;
  exportDisabledTitle?: string;
  visibleColumns: Set<TableColumnId>;
  onVisibleColumnsChange: (cols: Set<TableColumnId>) => void;
}

const CSV_OPTIONS: { value: CsvLayout; label: string }[] = [
  { value: 'complete', label: 'Layout A — Completo (auditoria)' },
  { value: 'errors', label: 'Layout C — Erros de envio' },
];

export function ResultsToolbar({
  count,
  csvLayout,
  onCsvLayoutChange,
  onExport,
  exportDisabled = false,
  exportDisabledTitle,
  visibleColumns,
  onVisibleColumnsChange,
}: ResultsToolbarProps) {
  return (
    <div className="results-toolbar">
      <p className="results-toolbar__count">
        <strong>{count.toLocaleString('pt-BR')}</strong> registro
        {count === 1 ? '' : 's'}
      </p>
      <div className="results-toolbar__actions">
        <ColumnToggle visible={visibleColumns} onChange={onVisibleColumnsChange} />
        <label className="export-select" title="Layout fixo — não segue colunas visíveis na tabela">
          <span className="sr-only">Layout CSV</span>
          <Select
            value={csvLayout}
            onChange={(v) => onCsvLayoutChange(v as CsvLayout)}
            options={CSV_OPTIONS}
            size="sm"
          />
        </label>
        <button
          type="button"
          className="btn btn--secondary"
          onClick={onExport}
          disabled={exportDisabled}
          title={exportDisabled ? exportDisabledTitle : undefined}
        >
          <Download size={16} aria-hidden />
          Exportar CSV
        </button>
      </div>
    </div>
  );
}
