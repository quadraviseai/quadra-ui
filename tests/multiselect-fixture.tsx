import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MultiSelect } from '../src/lib/MultiSelect';
import '../src/lib/styles.css';
function Demo() { const [value,setValue]=useState<string[]>([]); return <main style={{padding:'8px',paddingTop:'430px'}}><form><div style={{width:'100%',maxWidth:'250px',height:'80px',overflow:'hidden',marginLeft:'auto'}}><MultiSelect label="Members" name="members" options={[{value:'a',label:'Alice'},{value:'b',label:'Beta',disabled:true},{value:'c',label:'Charlie'},{value:'d',label:'Diana'}]} value={value} onValueChange={setValue}/></div><output data-testid="value">{value.join(',')}</output></form></main> }
createRoot(document.getElementById('root')!).render(<Demo/>);
