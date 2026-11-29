import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { DropdownMenu } from '../src/lib';
import '../src/lib/styles.css';

function Fixture() {
  const [selected, setSelected] = useState('');
  return <main>
    <DropdownMenu
      label="Project actions"
      items={[
        { label: 'Open project', onSelect: () => setSelected('open') },
        { label: 'Disabled action', disabled: true, onSelect: () => setSelected('disabled') },
        { label: 'Export project', onSelect: () => setSelected('export') },
        { label: 'Delete project', onSelect: () => setSelected('delete') },
      ]}
    />
    <button type="button">Outside action</button>
    <output data-testid="selected">{selected}</output>
  </main>;
}

createRoot(document.getElementById('root')!).render(<Fixture />);
