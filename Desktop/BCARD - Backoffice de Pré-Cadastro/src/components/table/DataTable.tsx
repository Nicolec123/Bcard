import { useMemo } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import type { PreBoardingRecord } from '../../types/preBoarding';
import type { TableColumnId } from './columnConfig';
import { TABLE_COLUMN_ORDER } from './columnConfig';
import { StatusBadge } from '../common/StatusBadge';
import { ChannelBadge } from '../common/ChannelBadge';
import { BoolIcon } from '../common/BoolIcon';
import { AlertIcon } from '../common/AlertIcon';
import { truncateUuid } from '../../utils/format';
import { maskCpf } from '../../utils/mask';
import {
  EMPTY_LABEL,
  cellDate,
  cellDateTime,
  cellText,
  hasText,
} from '../../utils/displayValue';

interface DataTableProps {
  data: PreBoardingRecord[];
  visibleColumns: Set<TableColumnId>;
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  onRowClick: (record: PreBoardingRecord) => void;
}

function buildAllColumns(): ColumnDef<PreBoardingRecord>[] {
  return [
    {
      id: 'id',
      accessorKey: 'id',
      header: 'ID',
      cell: ({ getValue }) => {
        const id = getValue<string>();
        return (
          <span className="mono" title={id}>
            {truncateUuid(id)}
          </span>
        );
      },
    },
    {
      id: 'name',
      accessorKey: 'name',
      header: 'Nome',
      cell: ({ getValue }) => cellText(getValue<string | null>(), EMPTY_LABEL.name),
    },
    {
      id: 'document',
      accessorKey: 'document',
      header: 'CPF',
      cell: ({ getValue }) => {
        const doc = getValue<string | null>();
        if (!hasText(doc)) return cellText(doc, EMPTY_LABEL.document);
        return maskCpf(doc);
      },
    },
    {
      id: 'channel',
      accessorKey: 'channel',
      header: 'Canal',
      cell: ({ getValue }) => (
        <ChannelBadge channel={getValue<PreBoardingRecord['channel']>()} />
      ),
    },
    {
      id: 'document_validation_status',
      accessorKey: 'document_validation_status',
      header: 'Status CPF',
      cell: ({ getValue }) => (
        <StatusBadge status={getValue<PreBoardingRecord['document_validation_status']>()} />
      ),
    },
    {
      id: 'rfb_status',
      accessorKey: 'rfb_status',
      header: 'Status RFB',
      cell: ({ getValue }) =>
        cellText(getValue<string | null>(), EMPTY_LABEL.rfbStatus),
    },
    {
      id: 'email',
      accessorKey: 'email',
      header: 'E-mail',
      cell: ({ getValue }) => cellText(getValue<string | null>(), EMPTY_LABEL.email),
    },
    {
      id: 'cel_phone_number',
      accessorKey: 'cel_phone_number',
      header: 'Celular',
      cell: ({ getValue }) => cellText(getValue<string | null>(), EMPTY_LABEL.phone),
    },
    {
      id: 'email_validated',
      accessorKey: 'email_validated',
      header: 'E-mail validado',
      cell: ({ getValue }) => <BoolIcon value={getValue<boolean>()} />,
    },
    {
      id: 'email_send_error',
      accessorKey: 'email_send_error',
      header: 'Erro e-mail',
      cell: ({ getValue }) => <AlertIcon active={getValue<boolean>()} />,
    },
    {
      id: 'cel_phone_number_validated',
      accessorKey: 'cel_phone_number_validated',
      header: 'SMS validado',
      cell: ({ getValue }) => <BoolIcon value={getValue<boolean>()} />,
    },
    {
      id: 'sms_send_error',
      accessorKey: 'sms_send_error',
      header: 'Erro SMS',
      cell: ({ getValue }) => <AlertIcon active={getValue<boolean>()} />,
    },
    {
      id: 'observations',
      accessorKey: 'observations',
      header: 'Observações',
      cell: ({ getValue }) =>
        cellText(getValue<string | null>(), EMPTY_LABEL.observations),
    },
    {
      id: 'createdAt',
      accessorKey: 'createdAt',
      header: 'Criado em',
      cell: ({ getValue }) =>
        cellDateTime(getValue<string>(), EMPTY_LABEL.generic),
    },
    {
      id: 'updatedAt',
      accessorKey: 'updatedAt',
      header: 'Atualizado em',
      cell: ({ getValue }) =>
        cellDateTime(getValue<string>(), EMPTY_LABEL.generic),
    },
    {
      id: 'birth_date',
      accessorKey: 'birth_date',
      header: 'Data nasc.',
      cell: ({ getValue }) => cellDate(getValue<string | null>(), EMPTY_LABEL.birthDate),
    },
    {
      id: 'rfb_protocol',
      accessorKey: 'rfb_protocol',
      header: 'Protocolo RFB',
      cell: ({ getValue }) =>
        cellText(getValue<string | null>(), EMPTY_LABEL.rfbProtocol),
    },
    {
      id: 'rfb_requested_at',
      accessorKey: 'rfb_requested_at',
      header: 'Consulta RFB',
      cell: ({ getValue }) =>
        cellDateTime(getValue<string | null>(), EMPTY_LABEL.rfbRequestedAt),
    },
    {
      id: 'rfb_registration_date',
      accessorKey: 'rfb_registration_date',
      header: 'Inscrição RFB',
      cell: ({ getValue }) =>
        cellDate(getValue<string | null>(), EMPTY_LABEL.rfbRegistrationDate),
    },
    {
      id: 'rfb_mother_name',
      accessorKey: 'rfb_mother_name',
      header: 'Nome mãe RFB',
      cell: ({ getValue }) =>
        cellText(getValue<string | null>(), EMPTY_LABEL.rfbMotherName),
    },
    {
      id: 'email_sent_at',
      accessorKey: 'email_sent_at',
      header: 'Envio e-mail',
      cell: ({ getValue }) =>
        cellDateTime(getValue<string | null>(), EMPTY_LABEL.emailSentAt),
    },
    {
      id: 'sms_sent_at',
      accessorKey: 'sms_sent_at',
      header: 'Envio SMS',
      cell: ({ getValue }) =>
        cellDateTime(getValue<string | null>(), EMPTY_LABEL.smsSentAt),
    },
    {
      id: 'email_validated_at',
      accessorKey: 'email_validated_at',
      header: 'Validação e-mail',
      cell: ({ getValue }) =>
        cellDateTime(getValue<string | null>(), EMPTY_LABEL.emailValidatedAt),
    },
    {
      id: 'cel_phone_number_validated_at',
      accessorKey: 'cel_phone_number_validated_at',
      header: 'Validação SMS',
      cell: ({ getValue }) =>
        cellDateTime(getValue<string | null>(), EMPTY_LABEL.smsValidatedAt),
    },
  ];
}

const ALL_COLUMNS = buildAllColumns();
const columnsById = new Map(
  ALL_COLUMNS.map((col) => [col.id as TableColumnId, col])
);

export function DataTable({
  data,
  visibleColumns,
  sorting,
  onSortingChange,
  onRowClick,
}: DataTableProps) {
  const columns = useMemo(() => {
    return TABLE_COLUMN_ORDER.filter((id) => visibleColumns.has(id))
      .map((id) => columnsById.get(id))
      .filter((col): col is ColumnDef<PreBoardingRecord> => col !== undefined);
  }, [visibleColumns]);

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: (updater) => {
      const next = typeof updater === 'function' ? updater(sorting) : updater;
      onSortingChange(next);
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  if (columns.length === 0) {
    return (
      <p className="table-empty-columns">
        Nenhuma coluna selecionada. Use o botão <strong>Colunas</strong> para exibir campos.
      </p>
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          {table.getHeaderGroups().map((hg) => (
            <tr key={hg.id}>
              {hg.headers.map((header) => {
                const sorted = header.column.getIsSorted();
                return (
                  <th key={header.id} scope="col">
                    {header.isPlaceholder ? null : (
                      <button
                        type="button"
                        className="th-sort"
                        aria-sort={
                          sorted === 'asc'
                            ? 'ascending'
                            : sorted === 'desc'
                              ? 'descending'
                              : 'none'
                        }
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                        <span className="th-sort__icon" aria-hidden>
                          {sorted === 'asc' ? (
                            <ArrowUp size={14} />
                          ) : sorted === 'desc' ? (
                            <ArrowDown size={14} />
                          ) : (
                            <ArrowUpDown size={14} />
                          )}
                        </span>
                      </button>
                    )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr
              key={row.id}
              onClick={() => onRowClick(row.original)}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onRowClick(row.original);
                }
              }}
            >
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
