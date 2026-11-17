# MultiSelect

A controlled searchable selector for multiple values. The popup flips and shifts within the viewport and is rendered outside ordinary clipping containers. It can be used in the included Dialog or Drawer. The control uses repeated hidden inputs when `name` is supplied, so native `FormData.getAll(name)` returns the selected values.

```tsx
import { useState } from 'react';
import { MultiSelect } from '@quadravise/quadraui';

export function Members() {
  const [members, setMembers] = useState<string[]>([]);
  return <MultiSelect
    label="Team members"
    name="members"
    value={members}
    onValueChange={setMembers}
    options={[{ value: 'alex', label: 'Alex Morgan' }, { value: 'sam', label: 'Sam Lee' }]}
  />;
}
```

Options may include `description` and `disabled`. Other props: `placeholder`, `hint`, `error`, `disabled`, `required`, and `emptyMessage`. `required` is announced to assistive technology, but hidden inputs do not participate in native required validation: validate the array before submitting and provide `error` when invalid. Option values should be unique. Arrow keys navigate enabled options; Enter toggles an option; Escape closes the list; Backspace removes the last removable selection when the search is empty. Each selected item also has a named remove button.
