import { Field, Input, Tooltip } from '../src/lib';
import { createRoot } from 'react-dom/client';
import '../src/lib/styles.css';

function Fixture() {
  return <main>
    <p id="external-note">This note is supplied by the consumer.</p>
    <Field label="Work email" hint="Enter your company email.">
      <Input id="work-email" aria-describedby="external-note" aria-invalid />
    </Field>
    <Input aria-label="Project name" id="project-name" placeholder="Project name" />
    <Tooltip label="Opens the project help panel.">
      <button type="button">Help action</button>
    </Tooltip>
  </main>;
}

createRoot(document.getElementById('root')!).render(<Fixture />);
