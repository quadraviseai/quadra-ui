import { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, ConfirmDialog, PasswordInput } from '../src/lib';
import { OTPInput } from '../src/lib/OTPInput';

function Fixture() {
  const [open, setOpen] = useState(false);
  const attempts = useRef(0);
  const [otp, setOtp] = useState('');
  return <main>
    <form>
      <label htmlFor="secret">Password</label>
      <PasswordInput id="secret" name="secret" autoComplete="current-password" />
      <OTPInput label="Verification code" name="verificationCode" value={otp} onValueChange={setOtp} required />
      <button type="submit">Submit</button>
      <output data-testid="otp-value">{otp}</output>
    </form>
    <Button onClick={() => setOpen(true)}>Open confirmation</Button>
    <ConfirmDialog open={open} onOpenChange={setOpen} title="Delete project?" description="This cannot be undone." confirmLabel="Delete" tone="danger" onConfirm={async () => { await new Promise(resolve => setTimeout(resolve, 80)); attempts.current += 1; if (attempts.current === 1) throw new Error('Please retry.'); }} />
  </main>;
}

createRoot(document.getElementById('root')!).render(<Fixture />);
