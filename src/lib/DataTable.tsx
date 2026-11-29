import React, { useEffect, useMemo, useRef } from 'react';
import { useControllableState } from './useControllableState';
import './data-table.css';

export type DataColumn<T> = {
  key: keyof T;
  label: string;
  sortable?: boolean;
  hideable?: boolean;
  render?: (value: T[keyof T], row: T) => React.ReactNode;
};

export type DataTableSort<T> = { key: keyof T; direction: 'ascending' | 'descending' };

export type DataTableProps<T extends object> = {
  columns: DataColumn<T>[];
  rows: T[];
  pageSize?: number;
  label: string;
  loading?: boolean;
  stickyHeader?: boolean;
  page?: number;
  onPageChange?: (page: number) => void;
  totalPages?: number;
  manualPagination?: boolean;
  sort?: DataTableSort<T> | null;
  onSortChange?: (sort: DataTableSort<T> | null) => void;
  manualSorting?: boolean;
  getRowId?: (row: T) => string;
  selectedRowIds?: string[];
  defaultSelectedRowIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  renderBulkActions?: (selectedIds: string[]) => React.ReactNode;
  exportCsv?: boolean;
  csvFileName?: string;
  hiddenColumns?: Array<keyof T>;
  defaultHiddenColumns?: Array<keyof T>;
  onHiddenColumnsChange?: (keys: Array<keyof T>) => void;
  labels?: Partial<{ previous: string; next: string; loading: string; empty: string; columns: string; exportCsv: string }>;
};

function csvCell(value: unknown): string {
  let text = value instanceof Date ? value.toISOString() : String(value ?? '');
  if (/^[\s\u0000-\u001f]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function DataTable<T extends object>({
  columns,
  rows,
  pageSize = 5,
  label,
  loading = false,
  stickyHeader = false,
  page: controlledPage,
  onPageChange,
  totalPages: externalTotalPages,
  manualPagination = false,
  sort: controlledSort,
  onSortChange,
  manualSorting = false,
  getRowId,
  selectedRowIds: controlledSelection,
  defaultSelectedRowIds = [],
  onSelectionChange,
  renderBulkActions,
  exportCsv = false,
  csvFileName,
  hiddenColumns: controlledHiddenColumns,
  defaultHiddenColumns = [],
  onHiddenColumnsChange,
  labels = {},
}: DataTableProps<T>) {
  const safePageSize = Math.max(1, Math.floor(pageSize));
  const [page, setPage] = useControllableState(controlledPage, 1, onPageChange);
  const [sort, setSort] = useControllableState(controlledSort, null, onSortChange);
  const [selectedIds, setSelectedIds] = useControllableState(controlledSelection, defaultSelectedRowIds, onSelectionChange);
  const [hiddenColumns, setHiddenColumns] = useControllableState(controlledHiddenColumns, defaultHiddenColumns, onHiddenColumnsChange);
  const pageSelectionRef = useRef<HTMLInputElement>(null);
  const selectionEnabled = typeof getRowId === 'function';

  const orderedRows = useMemo(() => {
    if (manualSorting || !sort) return rows;
    return [...rows].sort((a, b) => {
      const left = a[sort.key];
      const right = b[sort.key];
      const comparison = typeof left === 'number' && typeof right === 'number'
        ? left - right
        : String(left ?? '').localeCompare(String(right ?? ''), undefined, { numeric: true, sensitivity: 'base' });
      return sort.direction === 'ascending' ? comparison : -comparison;
    });
  }, [manualSorting, rows, sort]);

  const totalPages = Math.max(1, Math.floor(manualPagination ? externalTotalPages ?? 1 : Math.ceil(orderedRows.length / safePageSize)));
  const currentPage = Math.min(totalPages, Math.max(1, Math.floor(page || 1)));
  useEffect(() => {
    if (controlledPage === undefined && page !== currentPage) setPage(currentPage);
  }, [controlledPage, currentPage, page, setPage]);

  const visibleRows = manualPagination
    ? orderedRows
    : orderedRows.slice((currentPage - 1) * safePageSize, currentPage * safePageSize);
  const visibleIds = selectionEnabled ? visibleRows.map(row => getRowId!(row)) : [];
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every(id => selectedIds.includes(id));
  const someVisibleSelected = visibleIds.some(id => selectedIds.includes(id));
  useEffect(() => {
    if (pageSelectionRef.current) pageSelectionRef.current.indeterminate = someVisibleSelected && !allVisibleSelected;
  }, [allVisibleSelected, someVisibleSelected]);

  const selectedVisibleRows = selectionEnabled
    ? visibleRows.filter(row => selectedIds.includes(getRowId!(row)))
    : [];
  const safeHiddenColumns = columns.length > 0 && columns.every(column => hiddenColumns.includes(column.key))
    ? hiddenColumns.filter(key => key !== columns[0].key)
    : hiddenColumns;
  const visibleColumns = columns.filter(column => !safeHiddenColumns.includes(column.key));
  const hideableColumns = columns.filter(column => column.hideable);
  const updateColumnVisibility = (key: keyof T, hidden: boolean) => setHiddenColumns(previous => hidden
    ? previous.includes(key) ? previous : [...previous, key]
    : previous.filter(current => current !== key));

  const changePage = (nextPage: number) => setPage(Math.min(totalPages, Math.max(1, nextPage)));
  const changeSort = (key: keyof T) => {
    const nextSort: DataTableSort<T> = {
      key,
      direction: sort?.key === key && sort.direction === 'ascending' ? 'descending' : 'ascending',
    };
    setSort(nextSort);
    changePage(1);
  };

  const togglePageSelection = () => {
    setSelectedIds(previous => allVisibleSelected
      ? previous.filter(id => !visibleIds.includes(id))
      : Array.from(new Set([...previous, ...visibleIds])));
  };

  const downloadCsv = () => {
    const contents = [
      visibleColumns.map(column => csvCell(column.label)).join(','),
      ...orderedRows.map(row => visibleColumns.map(column => csvCell(row[column.key])).join(',')),
    ].join('\r\n');
    const safeName = (csvFileName ?? `${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`).replace(/[\\/:*?"<>|]+/g, '-');
    const url = URL.createObjectURL(new Blob([`\uFEFF${contents}`], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = safeName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  };

  const pageNumbers = Array.from({ length: Math.min(totalPages, 5) }, (_, index) => {
    const start = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
    return start + index;
  });

  return <section className={`q-data-table${stickyHeader ? ' q-data-table--sticky' : ''}`} aria-label={label} aria-busy={loading || undefined}>
    {(exportCsv || hideableColumns.length > 0 || (selectionEnabled && selectedIds.length > 0 && renderBulkActions)) && <div className="q-data-table-toolbar">
      {selectionEnabled && selectedIds.length > 0 && renderBulkActions && <div className="q-data-table-bulk" aria-label={`${selectedIds.length} selected rows`}>
        <span>{selectedIds.length} selected</span>
        {renderBulkActions(selectedIds)}
      </div>}
      <div className="q-data-table-toolbar__actions">
        {hideableColumns.length > 0 && <details className="q-data-table-columns">
          <summary>{labels.columns ?? 'Columns'}</summary>
          <div>{hideableColumns.map(column => <label key={String(column.key)}><input type="checkbox" checked={!safeHiddenColumns.includes(column.key)} disabled={!safeHiddenColumns.includes(column.key) && visibleColumns.length === 1} onChange={event => updateColumnVisibility(column.key, !event.currentTarget.checked)} />{column.label}</label>)}</div>
        </details>}
        {exportCsv && <button type="button" className="q-data-table-export" onClick={downloadCsv}>{labels.exportCsv ?? 'Export CSV'}</button>}
      </div>
    </div>}
    {loading && <div className="q-data-table-status" role="status">{labels.loading ?? `Loading ${label.toLowerCase()}…`}</div>}
    <div className="q-table-wrap">
      <table className="q-table" aria-label={label}>
        <thead><tr>
          {selectionEnabled && <th scope="col" className="q-data-table-select-column">
            <input ref={pageSelectionRef} type="checkbox" aria-label="Select all rows on this page" checked={allVisibleSelected} onChange={togglePageSelection} disabled={!visibleRows.length || loading} />
          </th>}
          {visibleColumns.map(column => <th key={String(column.key)} scope="col" aria-sort={column.sortable && sort?.key === column.key ? sort.direction : undefined}>
            {column.sortable
              ? <button type="button" className="q-sort" onClick={() => changeSort(column.key)}>{column.label}<span aria-hidden="true">{sort?.key === column.key ? sort.direction === 'ascending' ? '↑' : '↓' : '↕'}</span></button>
              : column.label}
          </th>)}
        </tr></thead>
        <tbody>
          {visibleRows.map((row, index) => {
            const rowId = selectionEnabled ? getRowId!(row) : undefined;
            const isSelected = rowId !== undefined && selectedIds.includes(rowId);
            return <tr key={rowId ?? index} aria-selected={selectionEnabled ? isSelected : undefined}>
              {selectionEnabled && <td className="q-data-table-select-column"><input type="checkbox" aria-label={`Select row ${rowId}`} checked={isSelected} onChange={() => setSelectedIds(previous => isSelected ? previous.filter(id => id !== rowId) : [...previous, rowId!])} disabled={loading} /></td>}
              {visibleColumns.map(column => <td key={String(column.key)}>{column.render ? column.render(row[column.key], row) : String(row[column.key] ?? '')}</td>)}
            </tr>;
          })}
          {!visibleRows.length && <tr><td colSpan={visibleColumns.length + (selectionEnabled ? 1 : 0)}>{loading ? (labels.loading ?? 'Loading…') : (labels.empty ?? 'No results found.')}</td></tr>}
        </tbody>
      </table>
    </div>
    {!loading && totalPages > 1 && <nav className="q-pagination" aria-label={`${label} pages`}>
      <button type="button" disabled={currentPage === 1} onClick={() => changePage(currentPage - 1)}>{labels.previous ?? 'Previous'}</button>
      {pageNumbers.map(number => <button type="button" key={number} aria-label={`Page ${number}`} aria-current={number === currentPage ? 'page' : undefined} onClick={() => changePage(number)}>{number}</button>)}
      <button type="button" disabled={currentPage === totalPages} onClick={() => changePage(currentPage + 1)}>{labels.next ?? 'Next'}</button>
    </nav>}
    {selectionEnabled && selectedIds.length > 0 && selectedVisibleRows.length === 0 && <span className="q-sr-only" role="status">{selectedIds.length} selected rows are not in the currently loaded page.</span>}
  </section>;
}
