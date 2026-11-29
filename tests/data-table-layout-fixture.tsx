import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, DataTable, Grid, Stack } from '../src/lib';

const rows = [
  { id: '1', name: '=SUM(1,1)', amount: 20 },
  { id: '2', name: 'Beta', amount: 5 },
  { id: '3', name: 'Gamma', amount: 12 },
  { id: '4', name: 'Delta', amount: 7 },
];

function Fixture() {
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  return <main style={{ width: 'min(100%, 620px)', marginInline: 'auto' }}>
    <Grid data-testid="grid" columns={3} minItemWidth={240}>
      <div className="cell">One</div><div className="cell">Two</div><div className="cell">Three</div>
    </Grid>
    <Stack data-testid="stack" direction="row" collapseAt={500}>
      <div>Filters</div><div>Actions</div>
    </Stack>
    <DataTable label="Invoices" columns={[
      { key: 'name', label: 'Name', sortable: true },
      { key: 'amount', label: 'Amount', sortable: true, hideable: true },
    ]} rows={rows.slice((page - 1) * 2, page * 2)} pageSize={2} page={page} onPageChange={setPage} totalPages={2} manualPagination stickyHeader getRowId={row => row.id} selectedRowIds={selected} onSelectionChange={setSelected} defaultHiddenColumns={['amount']} exportCsv renderBulkActions={ids => <Button onClick={() => setSelected([])}>Archive {ids.length}</Button>} />
    <output data-testid="selected">{selected.join(',')}</output>
  </main>;
}

createRoot(document.getElementById('root')!).render(<Fixture />);
