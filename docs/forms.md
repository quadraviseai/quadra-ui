# Form validation pattern

Validate when the user submits. Keep submit enabled, show a specific error next to each invalid field, and move focus to the first invalid field. Keep the entered value so the user can correct it.

```tsx
import { useRef, useState } from 'react';
import { Button, Field, Input } from '@quadravise/quadraui';

export function InviteForm() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!input.current?.validity.valid) {
      setError('Enter a valid email address.');
      input.current?.focus();
      return;
    }
    setError('');
    // Send the invite with your application logic.
  }
  return <form onSubmit={submit} noValidate>
    <Field label="Work email" error={error}>
      <Input ref={input} type="email" name="email" autoComplete="email" required
        value={email} onChange={event => setEmail(event.target.value)} />
    </Field>
    <Button type="submit">Send invite</Button>
  </form>;
}
```

`Field` connects its label and error to the input. Announce request-wide failures separately with an alert and keep successful confirmations in a polite status region.
