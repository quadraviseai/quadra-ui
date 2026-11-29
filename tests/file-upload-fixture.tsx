import React from 'react';
import { createRoot } from 'react-dom/client';
import { FileUpload } from '../src/lib/FileUpload';
function App(){const [files,setFiles]=React.useState<File[]>([]);return <form><FileUpload label="Attachments" name="attachments" accept=".txt" multiple maxFileSize={10} maxFiles={2} labels={{browseFiles:'Choose attachments',selectedCount:count=>`${count} attachment(s) ready`}} onFilesChange={setFiles}/><output data-testid="state">{files.map(file=>file.name).join(',')}</output></form>}
createRoot(document.getElementById('root')!).render(<App/>);
