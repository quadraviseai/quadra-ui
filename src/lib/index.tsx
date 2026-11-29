import React, { forwardRef, useId } from 'react';
import './styles.css';
import './accessibility.css';
import './motion.css';
import './datepicker.css';
import { useControllableState } from './useControllableState';
import logoUrl from './logo.svg';
export * from './PasswordInput';
export * from './OTPInput';
import * as SelectPrimitive from '@radix-ui/react-select';
import { createPortal } from 'react-dom';
import { useFloating, autoUpdate, offset, flip, shift, size } from '@floating-ui/react-dom';

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? React.useEffect : React.useLayoutEffect;

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'; size?: 'sm' | 'md' | 'lg'; loading?: boolean; startIcon?: React.ReactNode; endIcon?: React.ReactNode };
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ variant = 'primary', size = 'md', loading, disabled, className = '', children, startIcon, endIcon, ...props }, ref) { return <button ref={ref} className={`q-button q-button--${variant} q-button--${size} ${className}`} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>{startIcon && <span className="q-button__icon" aria-hidden="true">{startIcon}</span>}{loading && <img className="q-logo-loader q-logo-loader--button" src={logoUrl} alt="" />}{children}{endIcon && <span className="q-button__icon" aria-hidden="true">{endIcon}</span>}</button>; });
export function Badge({ children, tone = 'neutral', dot = false }: { children: React.ReactNode; tone?: 'neutral' | 'brand' | 'success' | 'warning' | 'danger'; dot?: boolean }) { return <span className={`q-badge q-badge--${tone}`}>{dot && <span className="q-badge__dot" aria-hidden="true" />}{children}</span>; }
export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Input({ className = '', ...props }, ref) { return <input ref={ref} className={`q-input ${className}`} {...props} />; });
export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: React.ReactElement<{ id?: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }> }) {
  const generatedId = useId();
  const id = children.props.id ?? generatedId;
  const description = error || hint;
  const describedBy = [...new Set([
    ...(children.props['aria-describedby'] ?? '').split(/\s+/).filter(Boolean),
    ...(description ? [`${id}-description`] : []),
  ])].join(' ') || undefined;
  return <div className="q-field">
    <label htmlFor={id}>{label}</label>
    {React.cloneElement(children, {
      id,
      'aria-describedby': describedBy,
      'aria-invalid': error ? true : children.props['aria-invalid'],
    })}
    {description && <span id={`${id}-description`} className={error ? 'q-field__error' : 'q-field__hint'}>{description}</span>}
  </div>;
}
export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) { return <div className={`q-card ${className}`}>{children}</div>; }
export function Avatar({ name, src, size = 'md' }: { name: string; src?: string; size?: 'sm' | 'md' | 'lg' }) { const initials = name.trim().split(/\s+/).slice(0, 2).map(x => x[0]).join('').toUpperCase(); return <span className={`q-avatar q-avatar--${size}`} title={name}>{src ? <img src={src} alt={name} /> : <span aria-label={name} role="img">{initials}</span>}</span>; }
export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (checked: boolean) => void; label: string }) { return <label className="q-switch-label"><input type="checkbox" role="switch" checked={checked} onChange={e => onChange(e.target.checked)} /><span className="q-switch" aria-hidden="true"><span /></span><span>{label}</span></label>; }
export function Checkbox({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) { return <label className="q-checkbox"><input type="checkbox" {...props}/><span>{label}</span></label>; }

export const Textarea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ className = '', ...props }, ref) { return <textarea ref={ref} className={`q-input q-textarea ${className}`} {...props}/>; });
export type SelectOption = { value: string; label: string; description?: string; disabled?: boolean };
export type SelectProps = { options: SelectOption[]; value?: string; defaultValue?: string; onValueChange?: (value: string) => void; placeholder?: string; name?: string; disabled?: boolean; required?: boolean; id?: string; className?: string; 'aria-label'?: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean };
export const Select = forwardRef<HTMLButtonElement, SelectProps>(function Select({ options, value, defaultValue, onValueChange, placeholder = 'Select an option', name, disabled, required, className = '', ...triggerProps }, ref) {
  const trigger = React.useRef<HTMLButtonElement | null>(null);
  const [container, setContainer] = React.useState<HTMLElement | undefined>();
  const [theme, setTheme] = React.useState<string | undefined>();
  const [tokens, setTokens] = React.useState<React.CSSProperties>({});
  const setTrigger = React.useCallback((node: HTMLButtonElement | null) => { trigger.current = node; if (typeof ref === 'function') ref(node); else if (ref) ref.current = node; if (node) setContainer(node.closest('dialog') ?? undefined); }, [ref]);
  const onOpenChange = (open: boolean) => { if (!open || !trigger.current) return; const styles = getComputedStyle(trigger.current); const copied: Record<string,string> = {}; for (let i=0; i<styles.length; i++) { const key=styles[i]; if (key.startsWith('--q-')) copied[key]=styles.getPropertyValue(key); } setTokens(copied as React.CSSProperties); setTheme(trigger.current.closest('[data-q-theme]')?.getAttribute('data-q-theme') ?? undefined); };
  return <SelectPrimitive.Root value={value} defaultValue={defaultValue} onValueChange={onValueChange} onOpenChange={onOpenChange} name={name} disabled={disabled} required={required}><SelectPrimitive.Trigger ref={setTrigger} className={`q-select-trigger ${className}`} {...triggerProps}><SelectPrimitive.Value placeholder={placeholder}/><SelectPrimitive.Icon className="q-select-chevron" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none"><path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg></SelectPrimitive.Icon></SelectPrimitive.Trigger><SelectPrimitive.Portal container={container}><SelectPrimitive.Content className="q-select-content" style={tokens} data-q-theme={theme} position="popper" sideOffset={7} collisionPadding={12} collisionBoundary={container ? [container] : undefined}><SelectPrimitive.ScrollUpButton className="q-select-scroll">&#9652;</SelectPrimitive.ScrollUpButton><SelectPrimitive.Viewport className="q-select-viewport">{options.map(option=><SelectPrimitive.Item className="q-select-item" key={option.value} value={option.value} disabled={option.disabled}><span className="q-select-item-copy"><SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>{option.description && <span className="q-select-description">{option.description}</span>}</span><SelectPrimitive.ItemIndicator className="q-select-indicator"><svg viewBox="0 0 20 20" fill="none"><path d="m4.5 10 3.5 3.5 7.5-7.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg></SelectPrimitive.ItemIndicator></SelectPrimitive.Item>)}</SelectPrimitive.Viewport><SelectPrimitive.ScrollDownButton className="q-select-scroll">&#9662;</SelectPrimitive.ScrollDownButton></SelectPrimitive.Content></SelectPrimitive.Portal></SelectPrimitive.Root>;
});
export function Radio({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) { return <label className="q-checkbox"><input type="radio" {...props}/><span>{label}</span></label>; }
export function Alert({ title, children, tone = 'brand' }: { title: string; children?: React.ReactNode; tone?: 'brand' | 'success' | 'warning' | 'danger' }) { return <div className={`q-alert q-alert--${tone}`} role={tone === 'danger' ? 'alert' : undefined}><span aria-hidden="true">{tone === 'success' ? '\u2713' : tone === 'warning' ? '!' : tone === 'danger' ? '!' : 'i'}</span><div><strong>{title}</strong>{children && <div>{children}</div>}</div></div>; }
export function Progress({ value, max = 100, label }: { value: number; max?: number; label: string }) { return <div className="q-progress-wrap"><div><span>{label}</span><span>{Math.round(Math.max(0, Math.min(value / max, 1)) * 100)}%</span></div><progress className="q-progress" aria-label={label} value={value} max={max}/></div>; }
export function Separator() { return <hr className="q-separator"/>; }
export function Skeleton({ width = '100%', height = 16 }: { width?: React.CSSProperties['width']; height?: React.CSSProperties['height'] }) { return <span className="q-skeleton" aria-hidden="true" style={{width,height}}/>; }
export function Spinner({ label = 'Loading' }: { label?: string }) { return <span className="q-loading" role="status"><img className="q-logo-loader" src={logoUrl} alt=""/><span>{label}</span></span>; }
export function Kbd({ children }: { children: React.ReactNode }) { return <kbd className="q-kbd">{children}</kbd>; }
export function Accordion({ items }: { items: { title: string; content: React.ReactNode }[] }) { return <div className="q-accordion">{items.map((item,i)=><details key={i}><summary>{item.title}<span aria-hidden="true">+</span></summary><div>{item.content}</div></details>)}</div>; }
export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) { return <nav aria-label="Breadcrumb"><ol className="q-breadcrumbs">{items.map((item,i)=><li key={i}>{i>0 && <span aria-hidden="true">/</span>}{item.href && i < items.length-1 ? <a href={item.href}>{item.label}</a> : <span aria-current={i === items.length-1 ? 'page' : undefined}>{item.label}</span>}</li>)}</ol></nav>; }
export function Table({ headers, rows }: { headers: string[]; rows: React.ReactNode[][] }) { return <div className="q-table-wrap"><table className="q-table"><thead><tr>{headers.map((h,i)=><th scope="col" key={i}>{h}</th>)}</tr></thead><tbody>{rows.map((row,i)=><tr key={i}>{row.map((cell,j)=><td key={j}>{cell}</td>)}</tr>)}</tbody></table></div>; }
export function EmptyState({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) { return <div className="q-empty"><span aria-hidden="true">&#9671;</span><strong>{title}</strong>{description && <p>{description}</p>}{action}</div>; }

export function Dialog({ open, onOpenChange, title, description, children }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; description?: string; children: React.ReactNode }) {
  const ref = React.useRef<HTMLDialogElement>(null); const titleId = useId(); const descriptionId = useId();
  React.useEffect(() => { const dialog = ref.current; if (!dialog) return; if (open && !dialog.open) dialog.showModal(); else if (!open && dialog.open) dialog.close(); }, [open]);
  return <dialog ref={ref} className="q-dialog" aria-labelledby={titleId} aria-describedby={description ? descriptionId : undefined} onCancel={event => { event.preventDefault(); onOpenChange(false); }} onClose={() => { if (open) onOpenChange(false); }}><div className="q-dialog-header"><div><h2 id={titleId}>{title}</h2>{description && <p id={descriptionId}>{description}</p>}</div><button type="button" className="q-icon-button" aria-label="Close dialog" onClick={() => onOpenChange(false)}>×</button></div><div className="q-dialog-body">{children}</div></dialog>;
}
export type TabItem = { value: string; label: string; content: React.ReactNode; disabled?: boolean };
export type TabsProps = { items: TabItem[]; defaultValue?: string; value?: string; onValueChange?: (value: string) => void; label: string };
export function Tabs({ items, defaultValue, value: controlledValue, onValueChange, label }: TabsProps) {
  const id = useId();
  const enabled = items.filter(item => !item.disabled);
  const initialValue = enabled.some(item => item.value === defaultValue) ? defaultValue! : enabled[0]?.value ?? '';
  const [value, setValue] = useControllableState(controlledValue, initialValue, onValueChange);
  React.useEffect(() => {
    if (controlledValue !== undefined || !enabled.length || enabled.some(item => item.value === value)) return;
    setValue(enabled[0].value);
  }, [controlledValue, items, setValue, value]);
  return <div className="q-tabs"><div className="q-tabs-list" role="tablist" aria-label={label} onKeyDown={event => { if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key) || !enabled.length) return; event.preventDefault(); const index = enabled.findIndex(item => item.value === value); const next = event.key === 'Home' ? 0 : event.key === 'End' ? enabled.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + enabled.length) % enabled.length; setValue(enabled[next].value); document.getElementById(`${id}-tab-${items.indexOf(enabled[next])}`)?.focus(); }}>{items.map((item, index) => <button key={item.value} id={`${id}-tab-${index}`} role="tab" type="button" aria-selected={value === item.value} aria-controls={`${id}-panel-${index}`} tabIndex={value === item.value ? 0 : -1} disabled={item.disabled} onClick={() => setValue(item.value)}>{item.label}</button>)}</div>{items.map((item,index) => <div key={item.value} id={`${id}-panel-${index}`} role="tabpanel" aria-labelledby={`${id}-tab-${index}`} hidden={value !== item.value} tabIndex={0} className="q-tab-panel">{item.content}</div>)}</div>;
}
function useAdaptiveOverlay(open: boolean) {
  const { refs, floatingStyles } = useFloating({ open, placement: 'bottom-start', strategy: 'fixed', middleware: [offset(6), flip(({ elements }) => ({ padding: 12, boundary: typeof Element !== 'undefined' && elements.reference instanceof Element ? elements.reference.closest('dialog[open]') ?? 'clippingAncestors' : 'clippingAncestors' })), shift(({ elements }) => ({ padding: 12, boundary: typeof Element !== 'undefined' && elements.reference instanceof Element ? elements.reference.closest('dialog[open]') ?? 'clippingAncestors' : 'clippingAncestors' })), size(({ elements }) => ({ padding: 12, boundary: typeof Element !== 'undefined' && elements.reference instanceof Element ? elements.reference.closest('dialog[open]') ?? 'clippingAncestors' : 'clippingAncestors', apply({ availableHeight, availableWidth, elements: positioned }) { Object.assign(positioned.floating.style, { maxHeight: `${Math.max(0, availableHeight)}px`, maxWidth: `${Math.max(0, availableWidth)}px`, overflowY: 'auto' }); } }))], whileElementsMounted: autoUpdate });
  const anchor = typeof Element !== 'undefined' && refs.reference.current instanceof Element ? refs.reference.current : null;
  const container = anchor?.closest('dialog[open]') ?? (typeof document !== 'undefined' ? document.body : null);
  const theme = anchor?.closest('[data-q-theme]')?.getAttribute('data-q-theme') ?? undefined;
  const [tokens, setTokens] = React.useState<React.CSSProperties>({});
  useIsomorphicLayoutEffect(() => { if (!open || !anchor) return; const computed = getComputedStyle(anchor); const vars: Record<string,string> = {}; for (let i=0;i<computed.length;i++) { const key=computed[i]; if (key.startsWith('--q-')) vars[key]=computed.getPropertyValue(key); } setTokens(vars as React.CSSProperties); }, [open, anchor]);
  return { refs, floatingStyles: { ...floatingStyles, ...tokens }, container, theme };
}
export type DropdownMenuItem = { label: string; onSelect: () => void; disabled?: boolean };
export type DropdownMenuProps = {
  label: string;
  items: DropdownMenuItem[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};
export function DropdownMenu({ label, items, open: controlledOpen, defaultOpen = false, onOpenChange }: DropdownMenuProps) {
  const [open, setOpen] = useControllableState(controlledOpen, defaultOpen, onOpenChange);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const overlay = useAdaptiveOverlay(open);
  const id = useId();
  const triggerId = `${id}-trigger`;
  const initialFocus = React.useRef<'first' | 'last'>('first');
  const typeahead = React.useRef('');
  const typeaheadTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const close = (restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) trigger.current?.focus();
  };

  React.useEffect(() => {
    if (!open) return;
    const menu = overlay.refs.floating.current as HTMLElement | null;
    const items = menu?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)');
    const initialItem = initialFocus.current === 'last' ? items?.[items.length - 1] : items?.[0];
    const timer = window.setTimeout(() => (initialItem ?? menu)?.focus({ preventScroll: true }), 0);
    const isOutside = (target: Node) => !trigger.current?.contains(target) && !menu?.contains(target);
    const onPointerDown = (event: PointerEvent) => {
      if (isOutside(event.target as Node)) close(false);
    };
    const onFocusIn = (event: FocusEvent) => {
      if (isOutside(event.target as Node)) close(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('focusin', onFocusIn);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('focusin', onFocusIn);
    };
  }, [open, overlay.refs.floating]);

  const moveFocus = (current: HTMLElement, direction: 1 | -1) => {
    const menu = overlay.refs.floating.current as HTMLElement | null;
    const enabledItems = Array.from(menu?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)') ?? []);
    if (!enabledItems.length) return;
    const currentIndex = enabledItems.indexOf(current as HTMLButtonElement);
    const nextIndex = currentIndex < 0
      ? (direction === 1 ? 0 : enabledItems.length - 1)
      : (currentIndex + direction + enabledItems.length) % enabledItems.length;
    enabledItems[nextIndex].focus();
  };

  const onMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      moveFocus(event.target as HTMLElement, event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      const menu = overlay.refs.floating.current as HTMLElement | null;
      const enabledItems = menu?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)');
      const item = event.key === 'Home' ? enabledItems?.[0] : enabledItems?.[enabledItems.length - 1];
      item?.focus();
    } else if (event.key.length === 1 && !event.altKey && !event.ctrlKey && !event.metaKey) {
      const menu = overlay.refs.floating.current as HTMLElement | null;
      const enabledItems = Array.from(menu?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)') ?? []);
      if (!enabledItems.length) return;
      typeahead.current += event.key.toLocaleLowerCase();
      window.clearTimeout(typeaheadTimer.current);
      typeaheadTimer.current = window.setTimeout(() => { typeahead.current = ''; }, 500);
      const currentIndex = enabledItems.indexOf(event.target as HTMLButtonElement);
      const ordered = [...enabledItems.slice(currentIndex + 1), ...enabledItems.slice(0, currentIndex + 1)];
      const match = ordered.find(item => item.textContent?.trim().toLocaleLowerCase().startsWith(typeahead.current));
      match?.focus();
    }
  };

  React.useEffect(() => () => window.clearTimeout(typeaheadTimer.current), []);

  return <div className="q-dropdown">
    <button
      id={triggerId}
      type="button"
      className="q-dropdown-trigger"
      ref={node => { trigger.current = node; overlay.refs.setReference(node); }}
      aria-haspopup="menu"
      aria-expanded={open}
      aria-controls={open ? id : undefined}
      onClick={() => setOpen(value => !value)}
      onKeyDown={event => {
        if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && !open) {
          event.preventDefault();
          initialFocus.current = event.key === 'ArrowUp' ? 'last' : 'first';
          setOpen(true);
        } else if (event.key === 'Escape' && open) {
          event.preventDefault();
          close();
        }
      }}
    >
      {label}
      <svg className="q-dropdown-chevron" aria-hidden="true" viewBox="0 0 20 20" fill="none"><path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>
    </button>
    {open && overlay.container && createPortal(
      <div
        ref={overlay.refs.setFloating}
        style={overlay.floatingStyles}
        data-q-theme={overlay.theme}
        className="q-dropdown-content q-floating"
        id={id}
        role="menu"
        aria-labelledby={triggerId}
        tabIndex={-1}
        onKeyDown={onMenuKeyDown}
      >
        {items.map((item, index) => <button
          type="button"
          role="menuitem"
          key={`${item.label}-${index}`}
          tabIndex={-1}
          disabled={item.disabled}
          onClick={() => { close(); item.onSelect(); }}
        >{item.label}</button>)}
      </div>,
      overlay.container,
    )}
  </div>;
}
export function Toast({ message, onDismiss }: { message: string; onDismiss?: () => void }) { return <div role="status" aria-live="polite" className={`q-toast-region ${message ? 'q-toast-region--visible' : ''}`}>{message && <div className="q-toast"><span aria-hidden="true">✓</span><span>{message}</span>{onDismiss && <button type="button" onClick={onDismiss} aria-label="Dismiss notification">×</button>}</div>}</div>; }

export function Drawer({ open, onOpenChange, title, description, children }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; description?: string; children: React.ReactNode }) {
  const ref = React.useRef<HTMLDialogElement>(null); const titleId = useId(); const descriptionId = useId();
  React.useEffect(() => { const dialog = ref.current; if (!dialog) return; if (open && !dialog.open) dialog.showModal(); else if (!open && dialog.open) dialog.close(); }, [open]);
  return <dialog ref={ref} className="q-dialog q-drawer" aria-labelledby={titleId} aria-describedby={description ? descriptionId : undefined} onCancel={event => { event.preventDefault(); onOpenChange(false); }} onClose={() => { if (open) onOpenChange(false); }}><div className="q-dialog-header"><div><h2 id={titleId}>{title}</h2>{description && <p id={descriptionId}>{description}</p>}</div><button type="button" className="q-icon-button" aria-label="Close drawer" onClick={() => onOpenChange(false)}>×</button></div><div className="q-dialog-body">{children}</div></dialog>;
}
export function Tooltip({ label, children }: { label: string; children: React.ReactElement<{ 'aria-describedby'?: string }> }) {
  const id = useId();
  const tooltipId = `${id}-tooltip`;
  const [open, setOpen] = React.useState(false);
  const overlay = useAdaptiveOverlay(open);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const describedBy = [...new Set([
    ...(children.props['aria-describedby'] ?? '').split(/\s+/).filter(Boolean),
    id,
  ])].join(' ');
  const show = () => { clearTimeout(timer.current); setOpen(true); };
  const hide = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(false), 120); };
  React.useEffect(() => () => clearTimeout(timer.current), []);
  return <span
    className="q-tooltip-wrap"
    ref={overlay.refs.setReference}
    onPointerEnter={show}
    onPointerLeave={hide}
    onFocus={show}
    onBlur={hide}
    onKeyDown={event => { if (event.key === 'Escape') setOpen(false); }}
  >
    {React.cloneElement(children, { 'aria-describedby': describedBy })}
    <span id={id} className="q-sr-only">{label}</span>
    {open && overlay.container && createPortal(
      <span
        ref={overlay.refs.setFloating}
        style={overlay.floatingStyles}
        data-q-theme={overlay.theme}
        className="q-tooltip q-floating"
        id={tooltipId}
        aria-hidden="true"
        onPointerEnter={show}
        onPointerLeave={hide}
      >{label}</span>,
      overlay.container,
    )}
  </span>;
}
export function Pagination({ page, totalPages, onPageChange, label = 'Pagination', previousLabel = 'Previous', nextLabel = 'Next', pageLabel = number => `Page ${number}` }: { page: number; totalPages: number; onPageChange: (page: number) => void; label?: string; previousLabel?: string; nextLabel?: string; pageLabel?: (page: number) => string }) { const total = Math.max(1, Math.floor(totalPages)); const current = Math.min(total, Math.max(1, Math.floor(page))); const start = Math.max(1, Math.min(current - 2, total - 4)); const pages = Array.from({length: Math.min(total, 5)}, (_, i) => start + i); return <nav className="q-pagination" aria-label={label}><button type="button" disabled={current === 1} onClick={() => onPageChange(current - 1)}>{previousLabel}</button>{pages.map(number => <button type="button" key={number} aria-label={pageLabel(number)} aria-current={number === current ? 'page' : undefined} onClick={() => onPageChange(number)}>{number}</button>)}<button type="button" disabled={current === total} onClick={() => onPageChange(current + 1)}>{nextLabel}</button></nav>; }

export type DatePickerProps = {
  label: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  locale?: string;
  weekStartsOn?: number;
  labels?: Partial<{ chooseDate: string; previousMonth: string; nextMonth: string }>;
};

export function DatePicker({ label, value: controlledValue, defaultValue = '', onChange, name, locale, weekStartsOn = 0, labels = {} }: DatePickerProps) {
  const [value, setValue] = useControllableState(controlledValue, defaultValue, onChange);
  const parseValue = (candidate: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(candidate)) return null;
    const parsed = new Date(`${candidate}T12:00:00`);
    return Number.isNaN(parsed.getTime()) || parsed.getFullYear() !== Number(candidate.slice(0, 4)) || parsed.getMonth() + 1 !== Number(candidate.slice(5, 7)) || parsed.getDate() !== Number(candidate.slice(8, 10)) ? null : parsed;
  };
  const toIsoDate = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const safeWeekStart = Number.isFinite(weekStartsOn) ? Math.trunc(weekStartsOn) : 0;
  const firstDay = ((safeWeekStart % 7) + 7) % 7;
  const selected = parseValue(value);
  const [open, setOpen] = React.useState(false);
  const [month, setMonth] = React.useState(() => {
    const initial = selected ?? new Date();
    return new Date(initial.getFullYear(), initial.getMonth(), 1);
  });
  const [focusedDate, setFocusedDate] = React.useState(() => selected ?? new Date());
  const root = React.useRef<HTMLDivElement>(null);
  const id = useId();
  const calendarId = `${id}-calendar`;
  const overlay = useAdaptiveOverlay(open);
  const format = (date: Date, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, options).format(date);

  const focusDate = (date: Date) => {
    const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    setFocusedDate(next);
    setMonth(new Date(next.getFullYear(), next.getMonth(), 1));
    window.requestAnimationFrame(() => document.getElementById(`${id}-day-${toIsoDate(next)}`)?.focus({ preventScroll: true }));
  };

  const shiftMonth = (amount: number) => {
    const nextMonth = new Date(month.getFullYear(), month.getMonth() + amount, 1);
    const day = Math.min(focusedDate.getDate(), new Date(nextMonth.getFullYear(), nextMonth.getMonth() + 1, 0).getDate());
    setMonth(nextMonth);
    setFocusedDate(new Date(nextMonth.getFullYear(), nextMonth.getMonth(), day));
  };

  React.useEffect(() => {
    if (!open) return;
    const panel = overlay.refs.floating.current as HTMLElement | null;
    const isOutside = (target: Node) => !root.current?.contains(target) && !panel?.contains(target);
    const pointer = (event: PointerEvent) => { if (isOutside(event.target as Node)) setOpen(false); };
    const focus = (event: FocusEvent) => { if (isOutside(event.target as Node)) setOpen(false); };
    const timer = window.setTimeout(() => document.getElementById(`${id}-day-${toIsoDate(focusedDate)}`)?.focus({ preventScroll: true }), 0);
    document.addEventListener('pointerdown', pointer);
    document.addEventListener('focusin', focus);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('pointerdown', pointer);
      document.removeEventListener('focusin', focus);
    };
  }, [open, overlay.refs.floating]);

  const onCalendarKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    let next: Date | undefined;
    if (event.key === 'ArrowLeft') next = new Date(focusedDate.getFullYear(), focusedDate.getMonth(), focusedDate.getDate() - 1);
    else if (event.key === 'ArrowRight') next = new Date(focusedDate.getFullYear(), focusedDate.getMonth(), focusedDate.getDate() + 1);
    else if (event.key === 'ArrowUp') next = new Date(focusedDate.getFullYear(), focusedDate.getMonth(), focusedDate.getDate() - 7);
    else if (event.key === 'ArrowDown') next = new Date(focusedDate.getFullYear(), focusedDate.getMonth(), focusedDate.getDate() + 7);
    else if (event.key === 'Home') next = new Date(focusedDate.getFullYear(), focusedDate.getMonth(), focusedDate.getDate() - ((focusedDate.getDay() - firstDay + 7) % 7));
    else if (event.key === 'End') next = new Date(focusedDate.getFullYear(), focusedDate.getMonth(), focusedDate.getDate() + (6 - ((focusedDate.getDay() - firstDay + 7) % 7)));
    else if (event.key === 'PageUp') next = new Date(focusedDate.getFullYear(), focusedDate.getMonth() - (event.shiftKey ? 12 : 1), Math.min(focusedDate.getDate(), new Date(focusedDate.getFullYear(), focusedDate.getMonth() - (event.shiftKey ? 12 : 1) + 1, 0).getDate()));
    else if (event.key === 'PageDown') next = new Date(focusedDate.getFullYear(), focusedDate.getMonth() + (event.shiftKey ? 12 : 1), Math.min(focusedDate.getDate(), new Date(focusedDate.getFullYear(), focusedDate.getMonth() + (event.shiftKey ? 12 : 1) + 1, 0).getDate()));
    if (next) {
      event.preventDefault();
      focusDate(next);
    }
  };

  const monthStart = new Date(month.getFullYear(), month.getMonth(), 1);
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const leadingDays = (monthStart.getDay() - firstDay + 7) % 7;
  const weekCount = Math.ceil((leadingDays + daysInMonth) / 7);
  const days = Array.from({ length: weekCount * 7 }, (_, index) => {
    const day = index - leadingDays + 1;
    return day < 1 || day > daysInMonth ? null : new Date(month.getFullYear(), month.getMonth(), day);
  });
  const weekDays = Array.from({ length: 7 }, (_, index) => new Date(2024, 0, 7 + ((firstDay + index) % 7)));

  return <div className="q-date" ref={root} onKeyDown={event => {
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      root.current?.querySelector<HTMLButtonElement>('.q-date-trigger')?.focus();
    }
  }}>
    <label id={id} className="q-date-label">{label}</label>
    {name && <input type="hidden" name={name} value={value} />}
    <button
      type="button"
      className="q-date-trigger"
      ref={overlay.refs.setReference}
      aria-labelledby={`${id} ${id}-value`}
      aria-haspopup="grid"
      aria-expanded={open}
      aria-controls={open ? calendarId : undefined}
      onClick={() => {
        if (!open) {
          const next = selected ?? new Date();
          setMonth(new Date(next.getFullYear(), next.getMonth(), 1));
          setFocusedDate(new Date(next.getFullYear(), next.getMonth(), next.getDate()));
        }
        setOpen(current => !current);
      }}
    >
      <span id={`${id}-value`}>{selected ? format(selected, { year: 'numeric', month: 'short', day: 'numeric' }) : (labels.chooseDate ?? 'Choose a date')}</span>
      <span aria-hidden="true">▦</span>
    </button>
    {open && overlay.container && createPortal(
      <div
        ref={overlay.refs.setFloating}
        style={overlay.floatingStyles}
        data-q-theme={overlay.theme}
        className="q-date-popover q-floating"
        id={calendarId}
        onKeyDown={onCalendarKeyDown}
      >
        <div className="q-date-header">
          <button type="button" aria-label={labels.previousMonth ?? 'Previous month'} onClick={() => shiftMonth(-1)}>‹</button>
          <strong id={`${id}-month`} aria-live="polite">{format(month, { month: 'long', year: 'numeric' })}</strong>
          <button type="button" aria-label={labels.nextMonth ?? 'Next month'} onClick={() => shiftMonth(1)}>›</button>
        </div>
        <table className="q-date-grid q-date-table" role="grid" aria-label={`${label} calendar`} aria-labelledby={`${id}-month`}>
          <thead><tr>{weekDays.map((day, index) => <th key={index} scope="col" role="columnheader" aria-label={format(day, { weekday: 'long' })}>{format(day, { weekday: 'short' })}</th>)}</tr></thead>
          <tbody>{Array.from({ length: weekCount }, (_, week) => <tr key={week} role="row">{days.slice(week * 7, week * 7 + 7).map((day, column) => {
            if (!day) return <td key={`empty-${week}-${column}`} role="gridcell" aria-disabled="true" />;
            const iso = toIsoDate(day);
            const isSelected = value === iso;
            return <td key={iso} role="gridcell" aria-selected={isSelected}>
              <button
                type="button"
                id={`${id}-day-${iso}`}
                aria-label={format(day, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                aria-current={toIsoDate(new Date()) === iso ? 'date' : undefined}
                tabIndex={toIsoDate(focusedDate) === iso ? 0 : -1}
                onClick={() => {
                  setValue(iso);
                  setFocusedDate(day);
                  setOpen(false);
                  root.current?.querySelector<HTMLButtonElement>('.q-date-trigger')?.focus();
                }}
              >{day.getDate()}</button>
            </td>;
          })}</tr>)}</tbody>
        </table>
      </div>,
      overlay.container,
    )}
  </div>;
}

export * from './Combobox';
export * from './FileUpload';
export * from './toast-provider';
export * from './CommandPalette';
export * from './MultiSelect';
export * from './DataTable';
export * from './Layout';

export function ConfirmDialog({ open, onOpenChange, title, description, confirmLabel = 'Confirm', cancelLabel = 'Cancel', onConfirm, tone = 'primary' }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; description?: string; confirmLabel?: string; cancelLabel?: string; onConfirm: () => void | Promise<void>; tone?: 'primary' | 'danger' }) {
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState('');
  const confirm = async () => {
    if (pending) return;
    setPending(true);
    setError('');
    try {
      await onConfirm();
      onOpenChange(false);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The action could not be completed. Try again.');
    } finally {
      setPending(false);
    }
  };
  return <Dialog open={open} onOpenChange={next => { if (!pending) onOpenChange(next); }} title={title} description={description}>
    {error && <p className="q-confirm-dialog__error" role="alert">{error}</p>}
    <div className="q-confirm-dialog__actions">
      <Button variant="outline" disabled={pending} onClick={() => onOpenChange(false)}>{cancelLabel}</Button>
      <Button variant={tone === 'danger' ? 'danger' : 'primary'} loading={pending} onClick={confirm}>{pending ? 'Working…' : confirmLabel}</Button>
    </div>
  </Dialog>;
}
