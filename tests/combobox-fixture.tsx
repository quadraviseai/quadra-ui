import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Combobox } from '../src/lib/Combobox';
import '../src/lib/styles.css';
function Fixture(){const [value,setValue]=useState('');return <><div style={{overflow:'hidden',width:300,height:85,margin:'40px'}}><Combobox label="Owner" value={value} onValueChange={setValue} name="owner" options={[{value:'a',label:'Alpha'},{value:'b',label:'Beta',disabled:true},{value:'c',label:'Charlie'}]}/></div><output data-testid="value">{value}</output><Combobox label="Locked" value="" onValueChange={()=>{}} options={[]} disabled/></>}
createRoot(document.getElementById('root')!).render(<Fixture/>);
