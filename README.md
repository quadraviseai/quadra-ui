# QuadraUI

A small React component library and living showcase for Quadravise products. The library provides shared CSS tokens and accessible, composable building blocks; the Vite app demonstrates their states and usage.

QuadraUI is available under the [MIT License](LICENSE).

## Documentation

- [Live documentation](https://ui.quadravise.com/#docs) - installation, foundations, and component overview.
- [What’s new](https://ui.quadravise.com/#releases) - plain-language release notes, version status, and install guidance for each published version.
- [Icon reference](https://ui.quadravise.com/#icons) - browse the icon set, adjust preview size, search by name, and copy accessible usage examples.
- [Interactive component playground](https://ui.quadravise.com/#playground) - explore component previews and usage snippets.
- [Component API reference](docs/components.md) - props, behavior, accessibility notes, and theme tokens.
- [Form validation](docs/forms.md), [overlay and interaction patterns](docs/patterns.md), [Combobox](docs/combobox.md), and [MultiSelect](docs/multiselect.md).
- [Starter example](examples/starter/README.md).

## Development

```bash
npm install
npm run dev
npm run build
```

## Using the library

Install the package in a React project:

```bash
npm install @quadravise/quadraui
```

Import the components and styles:

```tsx
import { Button, Field, Input } from '@quadravise/quadraui';
import '@quadravise/quadraui/styles.css';

<Field label="Work email" hint="We'll only use this to contact you.">
  <Input type="email" name="email" autoComplete="email" />
</Field>
<Button>Continue</Button>
```

See the [component API reference](docs/components.md) for the complete export list and usage details. Components accept native props where appropriate. `Switch` is controlled through `checked` and `onChange`. `Field` supplies the input ID and associates its hint or error with the control.

Import the icon set separately from `@quadravise/quadraui/icons`; see [icon usage](docs/icons.md).

The `--q-*` CSS custom properties in the packaged stylesheet provide the starting theme. Override them on a parent element to adapt the visual system for a product. The showcase uses Lucide icons and Google Fonts; the library itself does not require either.

## Publishing

Maintainers build the package and publish versioned releases to npm. Review browser support, accessibility with assistive technologies, and component API requirements with product teams before production adoption.

`Select` uses an `options` array and supports controlled (`value` / `onValueChange`) and uncontrolled (`defaultValue`) usage. It uses Radix Select for keyboard navigation and focus management. `Tabs`, `DatePicker`, `Combobox`, `MultiSelect`, and `DropdownMenu` also support controlled and uncontrolled state.

## Foundations and theming

QuadraUI exposes CSS custom properties including `--q-brand`, `--q-brand-dark`, `--q-brand-soft`, `--q-ink`, `--q-muted`, `--q-border`, `--q-surface`, `--q-bg`, `--q-focus`, `--q-overlay`, `--q-space-1` through `--q-space-8`, and `--q-radius-sm`, `--q-radius-md`, and `--q-radius-lg`. Override tokens on a shared product root. Dark mode covers the themed controls and tokens; check custom content and third-party widgets separately.

```css
.my-product { --q-brand: #155e75; --q-brand-dark: #164e63; --q-brand-soft: #ecfeff; }
```

`Dialog` is controlled with `open` and `onOpenChange`; return focus to the trigger when closing. `Tabs` accepts a label and an array of items and supports arrow-key navigation. `DropdownMenu` provides a compact action list. Keep `Toast` mounted with an empty message before setting its message so assistive technologies can announce updates.

See [the component reference](docs/components.md) for props, behavior, and theming notes. Set `data-q-theme="dark"` on the document element to try the dark starting palette; review component coverage before production use.

Product recipes are in [patterns](docs/patterns.md); a composed project editing flow is in [the starter example](examples/starter/Starter.tsx). Release history is tracked in [CHANGELOG.md](CHANGELOG.md).

For a complete submit-time validation example with field-associated error text and focus management, see [form validation](docs/forms.md).

## Browser checks

The browser smoke checks use Python Playwright and a locally installed Chrome browser. With the project dependencies and Playwright installed, run the `tests/*.spec.py` browser checks individually; most start their own local development servers. For `python tests/toast-provider.spec.py`, start the Vite app first and set `QUADRAUI_TEST_URL` to its local URL (the default is `http://localhost:5175`). These checks do not replace assistive-technology testing.

The Playground offers light/dark and narrow preview controls for checking surrounding layouts. Run `python tests/playground-mobile.spec.py` for a 320px/375px render and overflow sweep, and `python tests/packaged-demo.spec.py` after `npm run build` to exercise the built package in a small sample application. Focused overlay, MultiSelect, theme and command palette checks are also in `tests/`.
