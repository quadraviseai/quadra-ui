import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { DatePicker } from '../src/lib';
import '../src/lib/styles.css';

function Fixture() {
  const [value, setValue] = useState('2024-04-15');
  return <main>
    <form>
      <DatePicker label="Delivery date" name="deliveryDate" value={value} onChange={setValue} locale="en-GB" weekStartsOn={1} />
      <output data-testid="value">{value}</output>
    </form>
  </main>;
}

createRoot(document.getElementById('root')!).render(<Fixture />);
