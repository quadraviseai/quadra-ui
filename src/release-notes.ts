export type ReleaseStatus = 'candidate' | 'published' | 'initial';

export type ReleaseNote = {
  version: string;
  status: ReleaseStatus;
  statusLabel: string;
  heroTitle: string;
  heroAccent: string;
  heroDescription: string;
  title: string;
  summary: string;
  highlights: { title: string; description: string; items: string[] }[];
  installVersion?: string;
};

/** Detailed release history shown on the public What's New page. */
export const releaseNotes: ReleaseNote[] = [
  {
    version: '0.2.1',
    status: 'published',
    statusLabel: 'Published on npm',
    heroTitle: 'A calmer focus,',
    heroAccent: 'still easy to find.',
    heroDescription: 'Keyboard focus stays clear across QuadraUI controls, with a softer visual treatment that fits the design system.',
    title: 'Clear keyboard focus with a lighter touch.',
    installVersion: '0.2.1',
    summary: 'This patch release refines active and keyboard focus states throughout the component library. It replaces heavy outlines with softer, token-based focus halos while preserving invalid-field cues and forced-colors support.',
    highlights: [
      {
        title: 'Softer focus states',
        description: 'Keep keyboard navigation easy to follow without a harsh ring around every control.',
        items: ['Inputs, text areas, comboboxes, OTP fields, and multi-select use a subtle theme-aware halo.', 'Select, file upload, and command palette focus styling now follows the same visual language.'],
      },
      {
        title: 'Clear error and accessibility cues',
        description: 'Visual refinement does not hide important state or reduce keyboard access.',
        items: ['Invalid fields retain their error border and receive a matching focus halo.', 'Forced-colors mode keeps a high-contrast system focus indicator.'],
      },
    ],
  },
  {
    version: '0.2.0',
    status: 'published',
    statusLabel: 'Published on npm',
    heroTitle: 'A fuller visual language',
    heroAccent: 'for every product.',
    heroDescription: 'Explore a complete set of QuadraUI icons, now ready to install and use in your product.',
    title: 'A dedicated icon library for product teams.',
    installVersion: '0.2.0',
    summary: 'This release adds 112 accessible, consistent SVG icons to the QuadraUI package, with a dedicated import path and a searchable reference gallery.',
    highlights: [
      {
        title: '112 ready-to-use icons',
        description: 'Cover the common actions, navigation, product concepts, and status states in modern interfaces.',
        items: ['Import named React icon components from @quadravise/quadraui/icons.', 'Use QuadraIcon for typed, data-driven icon selection.'],
      },
      {
        title: 'Icons easy to explore',
        description: 'Find the right icon and copy an accessible usage example from the QuadraUI reference.',
        items: ['Search and browse icons by category with adjustable preview sizes.', 'Open the icon gallery from the home page, Docs, Playground, or global navigation.'],
      },
      {
        title: 'Consistent by default',
        description: 'Keep icons aligned with your product styles and accessibility needs.',
        items: ['Icons inherit currentColor and support SVG props, sizing, stroke width, and refs.', 'Icons are decorative by default and support accessible names when they convey meaning.'],
      },
    ],
  },
  {
    version: '0.1.2',
    status: 'published',
    statusLabel: 'Published on npm',
    heroTitle: 'Ready for the realities',
    heroAccent: 'of product work.',
    heroDescription: 'Build with more adaptive layouts, richer controls, and confident accessibility defaults.',
    title: 'More capable components for real product work.',
    installVersion: '0.1.2',
    summary: 'This release makes QuadraUI easier to adapt to product layouts, safer to use in forms and data-heavy screens, and clearer to work with using assistive technology.',
    highlights: [
      {
        title: 'New building blocks',
        description: 'Add common product flows without assembling every interaction from scratch.',
        items: ['Stack, Grid, Container, and Center for layouts that adapt to their available width.', 'OTPInput for sign-in codes, PasswordInput with an accessible visibility toggle, and async ConfirmDialog.'],
      },
      {
        title: 'A more useful DataTable',
        description: 'Use the same table for local data or server-backed screens.',
        items: ['Controlled server pagination and sorting, with loading and sticky-header states.', 'Stable-ID row selection, bulk actions, hideable columns, and CSV export with spreadsheet-formula protection.'],
      },
      {
        title: 'More reliable interactions',
        description: 'Make keyboard and assistive-technology use more predictable.',
        items: ['Keyboard navigation for DropdownMenu and DatePicker, plus clearer Field and Tooltip descriptions.', 'Reduced-motion and forced-colors support, RTL-aware placement, and improved responsive behavior.'],
      },
      {
        title: 'More consistent APIs',
        description: 'Give product teams more control over state and interface language.',
        items: ['Controlled and uncontrolled state for key selection components.', 'Customizable labels for date, file, table, and command controls; decorative start and end icon slots for Button.'],
      },
    ],
  },
  {
    version: '0.1.1',
    status: 'published',
    statusLabel: 'Published on npm',
    heroTitle: 'Easier to find,',
    heroAccent: 'easier to adopt.',
    heroDescription: 'Clear package details, setup guidance, and an MIT license make QuadraUI simpler to evaluate and install.',
    title: 'A clearer, easier-to-find package.',
    summary: 'This maintenance release made QuadraUI easier to discover, install, and evaluate before adopting it in a product.',
    highlights: [
      {
        title: 'Better package information',
        description: 'Give teams the details they need before installing.',
        items: ['Added package keywords, a project homepage, and an issue tracker.', 'Added direct links to the documentation and component reference.'],
      },
      {
        title: 'Clear license and setup guidance',
        description: 'Make the terms and first steps easy to understand.',
        items: ['Added the MIT license.', 'Expanded the README with package setup and starter-project guidance.'],
      },
    ],
    installVersion: '0.1.1',
  },
  {
    version: '0.1.0',
    status: 'initial',
    statusLabel: 'Initial release',
    heroTitle: 'A shared starting point',
    heroAccent: 'for every product.',
    heroDescription: 'The first release brings reusable React components, design tokens, and a hands-on playground to Quadravise teams.',
    title: 'The first shared QuadraUI toolkit.',
    summary: 'The initial release established the React component library, its design tokens, and the interactive documentation playground.',
    highlights: [
      {
        title: 'Core interface components',
        description: 'A starting set of reusable controls and patterns for Quadravise products.',
        items: ['Buttons, badges, fields, selection controls, cards, avatars, and tables.', 'Dialogs, drawers, tabs, dropdowns, tooltips, toasts, pagination, and date picking.'],
      },
      {
        title: 'Product-ready flows',
        description: 'Cover common search, upload, command, and feedback interactions.',
        items: ['Combobox, MultiSelect, FileUpload, CommandPalette, and ToastProvider.', 'A form validation recipe, plus responsive overlay positioning and mobile previews.'],
      },
      {
        title: 'Shared design foundations',
        description: 'Give product interfaces a consistent visual starting point.',
        items: ['CSS design tokens, scoped theming, and an initial dark palette.', 'A documentation site and interactive playground for exploring components.'],
      },
    ],
    installVersion: '0.1.0',
  },
];

export const defaultReleaseVersion = releaseNotes[0].version;

export function isReleaseVersion(value: string | undefined): value is string {
  return releaseNotes.some(release => release.version === value);
}
