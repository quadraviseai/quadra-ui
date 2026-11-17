import { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Combobox } from '../src/lib/Combobox';
import { MultiSelect } from '../src/lib/MultiSelect';
import '../src/lib/styles.css';
const options = Array.from({length:12}, (_,i)=>({value:`v${i}`,label:`Option ${i+1}`}));
function Fixture(){ const dialog=useRef<HTMLDialogElement>(null); const [value,setValue]=useState(''); const [values,setValues]=useState<string[]>([]); return <><button onClick={()=>dialog.current?.showModal()}>Open dialog</button><dialog ref={dialog} style={{width:'min(250px, calc(100vw - 36px))',height:230,maxHeight:'calc(100dvh - 36px)',overflow:'auto',padding:12,border:'1px solid'}}><h1 style={{fontSize:16,margin:'0 0 6px'}}>Dialog</h1><div style={{height:60}}/><Combobox label="Owner" value={value} onValueChange={setValue} options={options}/><div style={{height:15}}/><MultiSelect label="Members" value={values} onValueChange={setValues} options={options}/><div style={{height:6}}/><button onClick={()=>dialog.current?.close()}>Close</button></dialog><output data-testid="value">{value}|{values.join(',')}</output></> }
createRoot(document.getElementById('root')!).render(<Fixture/>);
