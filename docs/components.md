# QuadraUI component reference

Import components from `@quadravise/quadraui` and import `@quadravise/quadraui/styles.css` once in your application. Types are included. Components that accept native props pass them to the underlying HTML element.

## Actions and navigation

- **Button**: `variant` (`primary`, `secondary`, `outline`, `ghost`, `danger`), `size` (`sm`, `md`, `lg`), `loading`, and native button props. Set `type="submit"` for form submission.
- **DropdownMenu**: `label` and `items` (`label`, `onSelect`, optional `disabled`). Escape closes the list. Use it for actions, not navigation links.
- **Tooltip**: `label` and one focusable child. The label describes the child on hover and focus. Do not use a tooltip as the only way to communicate essential information.
- **Breadcrumbs**: `items` containing `label` and optional `href`. The final item is the current page.
- **Pagination**: controlled `page`, `totalPages`, `onPageChange`, and optional accessible `label`.
- **Tabs**: accessible `label`, `items` (`value`, `label`, `content`, optional `disabled`), and optional `defaultValue`. Arrow keys, Home and End move between enabled tabs.

## Form controls

- **Input** and **Textarea**: native input and textarea attributes, including `name`, `value`, `onChange`, and `disabled`.
- **Select**: `options` (`value`, `label`, optional `description` and `disabled`), `value` or `defaultValue`, `onValueChange`, `placeholder`, `name`, `disabled`, and `required`. Provide an accessible label directly or with Field. Arrow keys navigate the open list; Escape closes it.
- **Field**: `label`, optional `hint` or `error`, and one compatible control as `children`. Field associates the label and description with the control.
- **Checkbox** and **Radio**: `label` and native input attributes. Give radios in the same group the same `name`.
- **Switch**: `label`, controlled `checked`, and `onChange(checked)`.

## Content

- **Card**: `children` and optional `className`.
- **Badge**: `children`, `tone` (`neutral`, `brand`, `success`, `warning`, `danger`), optional `dot`.
- **Avatar**: `name`, optional `src`, and `size` (`sm`, `md`, `lg`). Initials are used when no image is provided.
- **Accordion**: `items` with `title` and `content`; each disclosure uses native details and summary elements.
- **Table**: `headers` and `rows`, an array of arrays of React nodes. The table scrolls horizontally when needed. For sorting, selection, server pagination, or virtualization, use a dedicated data-table implementation.
- **Separator**: a semantic horizontal rule.
- **Kbd**: keyboard shortcut content as `children`.
- **EmptyState**: `title`, optional `description`, and optional `action`.

## Feedback and overlays

- **Alert**: `title`, optional `children`, and `tone` (`brand`, `success`, `warning`, `danger`). Danger alerts use an assertive announcement.
- **Dialog** and **Drawer**: controlled `open`, `onOpenChange`, `title`, optional `description`, and `children`. Escape invokes `onOpenChange(false)`. Modal behavior uses the browser's native dialog implementation; provide a visible close or cancel action and restore focus to the trigger when necessary.
- **Toast**: `message` and optional `onDismiss`. Keep the component mounted with an initially empty message before updating it. Actionable or important notices should remain available until dismissed.
- **Progress**: `label`, `value`, and optional `max` (default 100).
- **Spinner**: optional `label`; announces loading as status and respects reduced motion.
- **Skeleton**: optional `width` and `height`; decorative only, so provide loading status separately.

## Theme tokens

Set tokens on a common parent. `data-q-theme="dark"` on the document element applies the provided dark starting palette, including portaled Select menus. Validate your product's contrast and overrides in context. Current component coverage of tokens is incomplete; check each component before relying on custom colors. Semantic status colors intentionally remain distinct.

```css
:root {
  --q-brand: #c2410c;
  --q-brand-dark: #9a3412;
  --q-brand-soft: #fff1e8;
  --q-ink: #1e293b;
  --q-muted: #64748b;
  --q-surface: #fff;
  --q-bg: #f8fafc;
  --q-border: #cbd5e1;
}
```

Spacing tokens: `--q-space-1`, `--q-space-2`, `--q-space-3`, `--q-space-4`, `--q-space-6`, `--q-space-8`. Radius tokens: `--q-radius-sm`, `--q-radius-md`, `--q-radius-lg`. Focus and overlays: `--q-focus`, `--q-overlay`.

- **DatePicker**: controlled `value` in `YYYY-MM-DD` format, `onChange`, visible `label`, optional `name`. The calendar exposes named day buttons and supports Escape to close.
- **DataTable**: `label`, `columns` (`key`, `label`, `sortable`, optional `render`), `rows`, and optional `pageSize`. Sorting and pagination run locally; server-side data, selection and virtualization are outside this component's scope.

## Search and file input

- **Combobox**: controlled `label`, `options`, `value`, and `onValueChange`; optional `name`, `placeholder`, `hint`, `error`, `required`, `disabled`, and `emptyMessage`. Options contain `value`, `label`, and optional `description` or `disabled`. The required flag is announced but the application must validate the selected value before submitting. See [Combobox usage](combobox.md).
- **FileUpload**: `label`, `onFilesChange`, and optional `name`, `accept`, `multiple`, `disabled`, `required`, `maxFileSize` (bytes), `maxFiles`, and `hint`. The callback receives the complete current selection. File extension, type, size, and count checks improve feedback; validate files again on the server.

## Toast provider

Wrap your application in `ToastProvider` once. Within its descendants, call `useToast()` to obtain `toast` and `dismiss`. Toasts stay until dismissed.

```tsx
import { ToastProvider, useToast, Button } from '@quadravise/quadraui';

function SaveButton() {
  const { toast } = useToast();
  return <Button onClick={() => toast({ title: 'Saved', tone: 'success' })}>Save</Button>;
}

export function App() {
  return <ToastProvider><SaveButton /></ToastProvider>;
}
```

`toast` accepts `title`, optional `description`, and `tone` (`info`, `success`, or `error`), and returns an ID accepted by `dismiss(id)`.

- **MultiSelect**: controlled `label`, `options`, `value` (an array of option values), and `onValueChange`; optional `name`, `placeholder`, `disabled`, `required`, `hint`, `error`, and `emptyMessage`. Named values are submitted as repeated form entries. Validate required selection in application logic. See [MultiSelect usage](multiselect.md).
- **CommandPalette**: controlled `open` and `onOpenChange`, plus `commands` containing unique `id`, `label`, `onSelect`, and optional `description`, `keywords`, or `disabled`. Optional `title`, `placeholder`, and `emptyMessage` customize the dialog. Connect keyboard shortcuts in the consuming product if desired; no global shortcut is installed automatically.

Additional semantic theme roles include `--q-on-brand`, `--q-brand-hover`, `--q-brand-text`, `--q-control-border`, `--q-control-track`, `--q-control-hover`, `--q-selected-bg`, `--q-error-text`, `--q-error-border`, and `--q-placeholder`, alongside semantic success, warning, danger, and neutral colors. When changing a brand palette, set `--q-brand`, `--q-brand-hover`, and `--q-on-brand` together and verify their contrast in context.
