# QuadraUI

A small React component library and living showcase for Quadravise products. The library provides shared CSS tokens and accessible, composable building blocks; the Vite app demonstrates their states and usage.

## Development

```bash
npm install
npm run dev
npm run build
```

## Using the library

The package is private until your team publishes it to a registry or consumes it from a workspace. Build it first, then import the components and styles:

```tsx
import { Button, Field, Input } from '@quadravise/quadraui';
import '@quadravise/quadraui/styles.css';

<Field label="Work email" hint="We'll only use this to contact you.">
  <Input type="email" name="email" autoComplete="email" />
</Field>
<Button>Continue</Button>
```

Exports include `Button`, `Badge`, `Input`, `Textarea`, `Select`, `Field`, `Card`, `Avatar`, `Switch`, `Checkbox`, `Radio`, `Alert`, `Progress`, `Spinner`, `Skeleton`, `EmptyState`, `Accordion`, `Breadcrumbs`, `Table`, `Separator`, and `Kbd`. Browse the Components page for live examples and import snippets. Components accept native props where appropriate. `Switch` is controlled through `checked` and `onChange`. `Field` supplies the input ID and associates its hint or error with the control.

The `--q-*` CSS custom properties in `src/lib/styles.css` provide the starting theme. Override them on a parent element to adapt the visual system for a product. The showcase uses Lucide icons and Google Fonts; the library itself does not require either.

## Publishing

Choose a package registry and scope, remove `private` from `package.json`, and publish the built package through your normal release process. The installation command in the showcase is illustrative until that happens. Review branding, browser support, accessibility with assistive technologies, and component API requirements with product teams before production adoption.

`Select` uses an `options` array and supports controlled (`value` / `onValueChange`) and uncontrolled (`defaultValue`) usage. It uses Radix Select for keyboard navigation and focus management.

## Foundations and theming

QuadraUI exposes CSS custom properties including `--q-brand`, `--q-brand-dark`, `--q-brand-soft`, `--q-ink`, `--q-muted`, `--q-border`, `--q-surface`, `--q-bg`, `--q-focus`, `--q-overlay`, `--q-space-1` through `--q-space-8`, and `--q-radius-sm`, `--q-radius-md`, and `--q-radius-lg`. Override tokens on a shared product root. Components still contain some fixed colors, so a complete dark theme is not yet supported.

```css
.my-product { --q-brand: #155e75; --q-brand-dark: #164e63; --q-brand-soft: #ecfeff; }
```

`Dialog` is controlled with `open` and `onOpenChange`; return focus to the trigger when closing. `Tabs` accepts a label and an array of items and supports arrow-key navigation. `DropdownMenu` provides a compact action list. Keep `Toast` mounted with an empty message before setting its message so assistive technologies can announce updates.

See [the component reference](docs/components.md) for props, behavior, and theming notes. Set `data-q-theme="dark"` on the document element to try the dark starting palette; review component coverage before production use.

Product recipes are in [patterns](docs/patterns.md); a composed project editing flow is in [the starter example](examples/starter/Starter.tsx). Release history is tracked in [CHANGELOG.md](CHANGELOG.md).

For a complete submit-time validation example with field-associated error text and focus management, see [form validation](docs/forms.md).

## Browser checks

The browser smoke checks use Python Playwright and a locally installed Chrome browser. With the project dependencies installed, run `python tests/combobox.spec.py` and `python tests/file-upload.spec.py`; these start their own local development servers. For `python tests/toast-provider.spec.py`, start the Vite app first and set `QUADRAUI_TEST_URL` to its local URL (the default is `http://localhost:5175`). These checks do not replace assistive-technology testing.

The Playground offers light/dark and narrow preview controls for checking surrounding layouts. Run `python tests/playground-mobile.spec.py` for a 320px/375px render and overflow sweep, and `python tests/packaged-demo.spec.py` after `npm run build` to exercise the built package in a small sample application. Focused overlay, MultiSelect, theme and command palette checks are also in `tests/`.
