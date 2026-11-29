import { createRoot } from 'react-dom/client';
import { Button, Spinner, Switch } from '../src/lib';
import '../src/lib/styles.css';

function Fixture() {
  return <main>
    <Switch label="Alerts" checked onChange={() => {}} />
    <Button loading>Saving</Button>
    <Spinner label="Loading report" />
    <span className="q-spinner" aria-hidden="true" />
  </main>;
}

createRoot(document.getElementById('root')!).render(<Fixture />);
