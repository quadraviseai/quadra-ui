import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, CommandPalette, DatePicker, MultiSelect } from '../dist-lib/index.js';
import '../dist-lib/index.css';
function Sample(){const [date,setDate]=useState('');const [team,setTeam]=useState<string[]>([]);const [open,setOpen]=useState(false);return <main style={{padding:16,maxWidth:440,margin:'auto'}}><h1>Project settings</h1><div style={{display:'grid',gap:20}}><DatePicker label="Due date" value={date} onChange={setDate}/><MultiSelect label="Team" value={team} onValueChange={setTeam} options={[{value:'alex',label:'Alex'},{value:'sam',label:'Sam'}]}/><Button onClick={()=>setOpen(true)}>Open commands</Button><CommandPalette open={open} onOpenChange={setOpen} commands={[{id:'save',label:'Save project',onSelect:()=>{}}]}/></div></main>}
createRoot(document.getElementById('root')!).render(<Sample/>);
