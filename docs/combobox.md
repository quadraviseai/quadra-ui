# Combobox

`Combobox` is a controlled, searchable single-select field. The selected `value` is an option value, while the visible input shows its label. Filtering matches labels and descriptions case-insensitively.

```tsx
import { useState } from 'react';
import { Combobox } from '@quadravise/quadraui';
import '@quadravise/quadraui/styles.css';

export function ProjectOwner() {
  const [owner, setOwner] = useState('');
  return <Combobox label="Project owner" value={owner} onValueChange={setOwner}
    name="owner" placeholder="Search your team" options={[
      { value: 'alex', label: 'Alex Morgan', description: 'Product design' },
      { value: 'sam', label: 'Sam Lee', description: 'Engineering' },
      { value: 'jordan', label: 'Jordan Kim', disabled: true },
    ]} />;
}
```

The optional `name` submits the selected value using a hidden input. Use `hint` for supporting text and `error` for validation feedback. `required` announces that a selection is required, but application-level form validation must still reject an empty value; hidden inputs do not support native required validation.

Typing filters suggestions. Arrow keys move the active suggestion, Enter selects it, Escape closes the list, and Tab exits. Clicking or tapping a suggestion also selects it. The popover repositions to fit the viewport and inherits QuadraUI theme tokens from the control. `emptyMessage` changes the message shown when there are no matches. Each option needs a unique, nonempty `value`.
