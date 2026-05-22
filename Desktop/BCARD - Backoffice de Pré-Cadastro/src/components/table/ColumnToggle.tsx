import { useEffect, useRef, useState } from 'react';
import { Columns3 } from 'lucide-react';
import {
  TABLE_COLUMN_CONFIG,
  createDefaultVisibleColumns,
  type TableColumnId,
} from './columnConfig';

export type { TableColumnId };

interface ColumnToggleProps {
  visible: Set<TableColumnId>;
  onChange: (visible: Set<TableColumnId>) => void;
}

function ColumnGroup({
  title,
  columns,
  visible,
  onToggle,
}: {
  title: string;
  columns: (typeof TABLE_COLUMN_CONFIG)[number][];
  visible: Set<TableColumnId>;
  onToggle: (id: TableColumnId) => void;
}) {
  if (columns.length === 0) return null;
  return (
    <>
      <p className="column-toggle__hint">{title}</p>
      {columns.map(({ id, label }) => (
        <label key={id} className="column-toggle__item" role="menuitemcheckbox">
          <input
            type="checkbox"
            checked={visible.has(id)}
            onChange={() => onToggle(id)}
            aria-checked={visible.has(id)}
          />
          {label}
        </label>
      ))}
    </>
  );
}

export function ColumnToggle({ visible, onChange }: ColumnToggleProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const toggle = (id: TableColumnId) => {
    const next = new Set(visible);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange(next);
  };

  const defaultCols = TABLE_COLUMN_CONFIG.filter((c) => c.defaultVisible);
  const optionalCols = TABLE_COLUMN_CONFIG.filter((c) => !c.defaultVisible);

  return (
    <div className="column-toggle" ref={ref}>
      <button
        type="button"
        className="btn btn--secondary btn--sm"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="true"
      >
        <Columns3 size={16} aria-hidden />
        Colunas
        {visible.size > 0 && (
          <span className="column-toggle__badge">{visible.size}</span>
        )}
      </button>
      {open ? (
        <div className="column-toggle__menu" role="menu">
            <p className="column-toggle__note">
              Escolha o que exibir na tabela. O CSV exportado usa layout fixo,
              independente desta seleção.
            </p>
            <div className="column-toggle__actions">
              <button
                type="button"
                className="btn btn--ghost btn--xs"
                onClick={() => onChange(createDefaultVisibleColumns())}
              >
                Restaurar padrão
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--xs"
                onClick={() =>
                  onChange(new Set(TABLE_COLUMN_CONFIG.map((c) => c.id)))
                }
              >
                Mostrar todas
              </button>
            </div>
            <div className="column-toggle__list">
              <ColumnGroup
                title="Visíveis por padrão"
                columns={defaultCols}
                visible={visible}
                onToggle={toggle}
              />
              <ColumnGroup
                title="Ocultas por padrão"
                columns={optionalCols}
                visible={visible}
                onToggle={toggle}
              />
            </div>
        </div>
      ) : null}
    </div>
  );
}
