import { useState } from 'react';
import { Button, Card, Dialog, Field, Input, Toast } from '@quadravise/quadraui';
import '@quadravise/quadraui/styles.css';

export function Starter() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('My project');
  const [message, setMessage] = useState('');
  return <main style={{maxWidth: 640, margin: '64px auto', padding: 24}}>
    <Card><h1>{name}</h1><p>Manage your project in one place.</p><Button onClick={() => setOpen(true)}>Edit project</Button></Card>
    <Dialog open={open} onOpenChange={setOpen} title="Edit project" description="Give your project a name.">
      <form onSubmit={event => { event.preventDefault(); setOpen(false); setMessage('Project updated'); }}>
        <Field label="Project name"><Input value={name} onChange={event => setName(event.target.value)} required /></Field>
        <div style={{marginTop: 20}}><Button type="submit">Save changes</Button></div>
      </form>
    </Dialog>
    <Toast message={message} onDismiss={() => setMessage('')} />
  </main>;
}
