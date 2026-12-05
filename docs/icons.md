# QuadraUI icons

QuadraUI includes a growing set of 100+ product and interface icons in a dedicated entry point. Icons are inline SVG components, inherit `currentColor`, and do not need the QuadraUI stylesheet.

```tsx
import { ArrowRightIcon, SearchIcon } from '@quadravise/quadraui/icons';

<SearchIcon aria-label="Search" size={20} />
<ArrowRightIcon aria-hidden="true" />
```

## Accessibility

Icons are decorative by default and render with `aria-hidden="true"`. For an icon that communicates meaning without adjacent text, give it an accessible name with `aria-label`, `aria-labelledby`, or `title`. For an icon inside a button that already has a label, keep the icon decorative and label the button.

```tsx
<button type="button" aria-label="Open settings">
  <SettingsIcon aria-hidden="true" />
</button>
```

## Sizing and styling

`size` defaults to `24`; `strokeWidth` defaults to `1.75`. Standard SVG props, refs, and CSS classes are forwarded. The line color inherits from `currentColor`, so icons adapt to text colors and themes without special variants.

```tsx
<ArrowRightIcon className="toolbar-icon" size={18} strokeWidth={2} />
```

Named exports end in `Icon`, such as `HomeIcon`, `CalendarIcon`, `ShieldCheckIcon`, `SettingsIcon`, and `ZapIcon`. Import icons from the dedicated icon entry. The `QuadraIcon` component supports dynamic selection with a typed `name` prop; browse `quadraIconNames` for the available names. `quadraIconGroups` provides the categorized names used by the live reference.

```tsx
import { QuadraIcon } from '@quadravise/quadraui/icons';

<QuadraIcon name="Home" aria-label="Home" />
```

Browse and copy icon usage examples in the [live icon reference](https://ui.quadravise.com/#icons).
