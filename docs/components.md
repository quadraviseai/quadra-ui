# QuadraUI component reference

Import components from `@quadravise/quadraui` and import `@quadravise/quadraui/styles.css` once in your application. Types are included. Components that accept native props pass them to the underlying HTML element.

## Actions and navigation

- **Button**: `variant` (`primary`, `secondary`, `outline`, `ghost`, `danger`), `size` (`sm`, `md`, `lg`), `loading`, optional decorative `startIcon`/`endIcon` slots, and native button props. Set `type="submit"` for form submission.
- **DropdownMenu**: `label` and `items` (`label`, `onSelect`, optional `disabled`). Escape closes the list. Use it for actions, not navigation links.
- **Tooltip**: `label` and one focusable child. The label describes the child on hover and focus. Do not use a tooltip as the only way to communicate essential information.
- **Breadcrumbs**: `items` containing `label` and optional `href`. The final item is the current page.
- **Pagination**: controlled `page`, `totalPages`, `onPageChange`, and optional accessible `label`.
- **Tabs**: accessible `label`, `items` (`value`, `label`, `content`, optional `disabled`), and either controlled `value`/`onValueChange` or uncontrolled `defaultValue` with optional `onValueChange`. Arrow keys, Home and End move between enabled tabs.
- **DropdownMenu**: `label` and `items` (`label`, `onSelect`, optional `disabled`). Use `open`/`onOpenChange` to control it or `defaultOpen` for an initial state. Arrow keys, Home/End, typeahead, and Escape are supported; Escape and item selection return focus to the trigger.

## Form controls

- **Input** and **Textarea**: native input and textarea attributes, including `name`, `value`, `onChange`, and `disabled`.
- **PasswordInput**: native password input attributes plus accessible show/hide labels; forwards its input ref and supports normal form names/autocomplete.
- **OTPInput**: `label`, optional `length` (default 6), controlled `value`/`onValueChange` or `defaultValue`, and optional `name`, `autoComplete`, `disabled`, and `required`. Supports digit entry, paste, arrow navigation, and one-time-code autofill. Application code should also verify the expected code length before accepting it.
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

- **DatePicker**: `label`, `onChange`, and either controlled `value` or uncontrolled `defaultValue` in `YYYY-MM-DD` format; optional `name`, `locale`, `weekStartsOn` (`0` Sunday through `6` Saturday), and localized `labels` (`chooseDate`, `previousMonth`, `nextMonth`). The calendar uses a roving tab stop with arrow, Home/End, and PageUp/PageDown navigation. Escape closes and returns focus to the trigger.
- **DataTable**: `label`, `columns` (`key`, `label`, optional `sortable`, `hideable`, and `render`), `rows`, and optional `pageSize`. Sorting and pagination run locally by default; `manualSorting`/`manualPagination` enable server modes with controlled sort/page props. Optional stable `getRowId` enables selection, bulk actions, and selection callbacks. `stickyHeader`, `loading`, `exportCsv`, column visibility state, and customizable navigation/status `labels` are also supported. CSV includes the currently visible columns and currently supplied rows.

## Search and file input

- **Combobox**: `label` and `options`, with either controlled `value`/`onValueChange` or uncontrolled `defaultValue` and optional `onValueChange`; optional `name`, `placeholder`, `hint`, `error`, `required`, `disabled`, and `emptyMessage`. Options contain `value`, `label`, and optional `description` or `disabled`. The required flag is announced but the application must validate the selected value before submitting. See [Combobox usage](combobox.md).
- **FileUpload**: `label`, `onFilesChange`, and optional `name`, `accept`, `multiple`, `disabled`, `required`, `maxFileSize` (bytes), `maxFiles`, `hint`, and localized `labels` for prompts, actions, and validation messages. The callback receives the complete current selection. File extension, type, size, and count checks improve feedback; validate files again on the server.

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

- **MultiSelect**: `label` and `options`, with either controlled `value`/`onValueChange` (an array of option values) or uncontrolled `defaultValue` and optional `onValueChange`; optional `name`, `placeholder`, `disabled`, `required`, `hint`, `error`, and `emptyMessage`. Named values are submitted as repeated form entries. Validate required selection in application logic. See [MultiSelect usage](multiselect.md).
- **CommandPalette**: controlled `open` and `onOpenChange`, plus `commands` containing unique `id`, `label`, `onSelect`, and optional `description`, `keywords`, or `disabled`. Optional `title`, `placeholder`, `emptyMessage`, and footer/close `labels` customize the dialog. Connect keyboard shortcuts in the consuming product if desired; no global shortcut is installed automatically.

Additional semantic theme roles include `--q-on-brand`, `--q-brand-hover`, `--q-brand-text`, `--q-control-border`, `--q-control-track`, `--q-control-hover`, `--q-selected-bg`, `--q-error-text`, `--q-error-border`, and `--q-placeholder`, alongside semantic success, warning, danger, and neutral colors. When changing a brand palette, set `--q-brand`, `--q-brand-hover`, and `--q-on-brand` together and verify their contrast in context.
# Layout primitives

`Stack`, `Grid`, `Container`, and `Center` are exported from the package root and adapt to their parent width. They accept normal `div` attributes (`className`, `style`, `id`, and ARIA/data attributes).

```tsx
import { Button, Center, Container, Grid, Stack } from '@quadravise/quadraui';
import '@quadravise/quadraui/styles.css';

<Container size="lg">
  <Stack direction="row" collapseAt={560} align="center" justify="between" wrap>
    <h2>Projects</h2>
    <Button>New project</Button>
  </Stack>
  <Grid minItemWidth={220} gap="md">
    {projects.map(project => <Card key={project.id}>{project.name}</Card>)}
  </Grid>
</Container>
<Center minHeight="12rem">Nothing to show yet</Center>
```

`Grid` uses an auto-fit layout by default and has `alignItems="start"` to avoid stretching form fields and upload zones. `columns` sets a maximum column count, and the grid reduces that count when its available width is too small. `Stack` can switch a row to a column based on its own measured width with `collapseAt`.

# DataTable enhancements

`DataTable` retains local sorting and pagination and adds optional controlled server modes, row selection, column visibility, sticky headers, loading feedback, bulk actions, and CSV export. Selection requires a stable unique `getRowId`.

```tsx
<DataTable
  label="Projects"
  columns={columns}
  rows={projects}
  getRowId={project => project.id}
  selectedRowIds={selectedIds}
  onSelectionChange={setSelectedIds}
  stickyHeader
  exportCsv
  renderBulkActions={ids => <Button onClick={() => archive(ids)}>Archive</Button>}
/>
```

For server pagination, pass `manualPagination`, `page`, `onPageChange`, and `totalPages`; pass the rows for the active page. For server sorting, pass `manualSorting`, `sort`, and `onSortChange`, then fetch rows in response to sort changes. CSV export contains the currently supplied rows and neutralizes spreadsheet formula prefixes.

# Additional product controls

```tsx
import { ConfirmDialog, OTPInput, PasswordInput } from '@quadravise/quadraui';

<Field label="Password"><PasswordInput name="password" autoComplete="current-password" /></Field>
<OTPInput label="Verification code" name="verificationCode" autoComplete="one-time-code" required />
<ConfirmDialog
  open={confirming}
  onOpenChange={setConfirming}
  title="Archive project?"
  description="You can restore it later."
  confirmLabel="Archive"
  tone="danger"
  onConfirm={() => archiveProject(project.id)}
/>
```

`PasswordInput` is a native password input with a keyboard-accessible show/hide control. `OTPInput` groups individual digits while submitting one named value. `ConfirmDialog` stays open while its async `onConfirm` is pending, closes on success, and announces a thrown error in an alert region so the user can retry. These controls adapt to narrow form widths.
