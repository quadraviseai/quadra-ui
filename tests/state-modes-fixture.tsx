import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Combobox, DatePicker, DropdownMenu, MultiSelect, Tabs } from '../src/lib';
import '../src/lib/styles.css';

function Fixture() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [controlledTab, setControlledTab] = useState('summary');
  const [comboChange, setComboChange] = useState('');
  const [multiChange, setMultiChange] = useState('');
  const [dateChange, setDateChange] = useState('');
  const [menuAction, setMenuAction] = useState('');
  const options = [{ value: 'alpha', label: 'Alpha' }, { value: 'beta', label: 'Beta' }];
  return <main>
    <Tabs label="Uncontrolled tabs" defaultValue="summary" items={[
      { value: 'summary', label: 'Summary', content: 'Summary panel' },
      { value: 'settings', label: 'Settings', content: 'Settings panel' },
    ]} />
    <Tabs label="Controlled tabs" value={controlledTab} onValueChange={setControlledTab} items={[
      { value: 'summary', label: 'Controlled summary', content: 'Controlled summary panel' },
      { value: 'settings', label: 'Controlled settings', content: 'Controlled settings panel' },
    ]} />
    <output data-testid="controlled-tab">{controlledTab}</output>
    <form>
      <Combobox label="Owner" name="owner" options={options} defaultValue="" onValueChange={setComboChange} />
      <output data-testid="combo-change">{comboChange}</output>
      <MultiSelect label="Members" name="members" options={options} defaultValue={['alpha']} onValueChange={values => setMultiChange(values.join(','))} />
      <output data-testid="multi-change">{multiChange}</output>
      <DatePicker label="Due date" name="dueDate" defaultValue="2024-04-15" locale="en-GB" onChange={setDateChange} />
      <output data-testid="date-change">{dateChange}</output>
    </form>
    <DropdownMenu label="Actions" open={menuOpen} onOpenChange={setMenuOpen} items={[
      { label: 'Archive', onSelect: () => setMenuAction('archive') },
      { label: 'Delete', onSelect: () => setMenuAction('delete') },
    ]} />
    <output data-testid="menu-open">{String(menuOpen)}</output>
    <output data-testid="menu-action">{menuAction}</output>
  </main>;
}

createRoot(document.getElementById('root')!).render(<Fixture />);
