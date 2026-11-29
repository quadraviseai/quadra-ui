import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { autoUpdate, flip, offset, shift, size, useFloating } from '@floating-ui/react-dom';
import { useControllableState } from './useControllableState';
import './combobox.css';

export type ComboboxOption = { value: string; label: string; disabled?: boolean; description?: string };
export type ComboboxProps = {
  label: string;
  options: ComboboxOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  hint?: string;
  error?: string;
  emptyMessage?: string;
};

/** A controlled, single-select searchable field. Use an empty value for no selection. */
export function Combobox({ label, options, value: controlledValue, defaultValue = '', onValueChange, name, placeholder = 'Search options', disabled = false, required = false, hint, error, emptyMessage = 'No results found.' }: ComboboxProps) {
  const [value, setValue] = useControllableState(controlledValue, defaultValue, onValueChange);
  const baseId = useId();
  const listId = `${baseId}-list`;
  const selected = options.find(option => option.value === value);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const { refs, floatingStyles } = useFloating({
    open, placement: 'bottom-start', strategy: 'fixed',
    middleware: [offset(6), flip(({ elements }) => ({ padding: 12, boundary: typeof Element !== 'undefined' && elements.reference instanceof Element ? elements.reference.closest('dialog[open]') ?? 'clippingAncestors' : 'clippingAncestors' })), shift(({ elements }) => ({ padding: 12, boundary: typeof Element !== 'undefined' && elements.reference instanceof Element ? elements.reference.closest('dialog[open]') ?? 'clippingAncestors' : 'clippingAncestors' })), size(({ elements }) => ({ padding: 12, boundary: typeof Element !== 'undefined' && elements.reference instanceof Element ? elements.reference.closest('dialog[open]') ?? 'clippingAncestors' : 'clippingAncestors', apply({ availableHeight, availableWidth, rects, elements: positioned }) { Object.assign(positioned.floating.style, { width: `${Math.min(rects.reference.width, Math.max(0, availableWidth))}px`, maxWidth: `${Math.max(0, availableWidth)}px`, maxHeight: `${Math.max(0, availableHeight)}px` }); } }))],
    whileElementsMounted: autoUpdate,
  });
  const [styleVars, setStyleVars] = useState<CSSProperties>({});
  useLayoutEffect(() => {
    if (!open || !inputRef.current) return;
    const css = getComputedStyle(inputRef.current);
    const vars: Record<string, string> = {};
    for (let i = 0; i < css.length; i++) if (css[i].startsWith('--q-')) vars[css[i]] = css.getPropertyValue(css[i]);
    setStyleVars(vars as CSSProperties);
  }, [open]);
  const matches = useMemo(() => {
    const search = editing ? query.trim().toLocaleLowerCase() : '';
    return options.filter(option => !search || `${option.label} ${option.description ?? ''}`.toLocaleLowerCase().includes(search));
  }, [options, query, editing]);
  const enabled = matches.filter(option => !option.disabled);
  const activeOption = enabled.find(option => option.value === active);
  const activeIndex = activeOption ? matches.indexOf(activeOption) : -1;
  const reference = inputRef.current;
  const portalTarget = reference?.closest('dialog[open]') ?? (typeof document === 'undefined' ? null : document.body);
  const theme = reference?.closest('[data-q-theme]')?.getAttribute('data-q-theme') ?? undefined;
  const close = () => { setOpen(false); setEditing(false); setQuery(''); setActive(null); };
  const choose = (option: ComboboxOption) => { if (option.disabled) return; setValue(option.value); close(); inputRef.current?.focus(); };
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => { const node = event.target as Node; if (!inputRef.current?.contains(node) && !(refs.floating.current as Element | null)?.contains(node)) close(); };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open, refs.floating]);
  useEffect(() => { if (open && activeIndex >= 0) document.getElementById(`${listId}-option-${activeIndex}`)?.scrollIntoView({ block: 'nearest' }); }, [activeIndex, listId, open]);
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape' && open) { event.preventDefault(); close(); return; }
    if (event.key === 'Tab') { close(); return; }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault(); setOpen(true);
      if (!enabled.length) return;
      const index = enabled.findIndex(option => option.value === active);
      const next = index < 0 ? (event.key === 'ArrowDown' ? 0 : enabled.length - 1) : Math.max(0, Math.min(enabled.length - 1, index + (event.key === 'ArrowDown' ? 1 : -1)));
      setActive(enabled[next].value); return;
    }
    if (event.key === 'Enter' && open && activeOption) { event.preventDefault(); choose(activeOption); }
  };
  const description = error || hint;
  return <div className="q-combobox">
    <label className="q-combobox-label" htmlFor={`${baseId}-input`}>{label}</label>
    {name && <input type="hidden" name={name} value={value} disabled={disabled} />}
    <div className="q-combobox-input-wrap">
      <input ref={node => { inputRef.current = node; refs.setReference(node); }} id={`${baseId}-input`} className="q-combobox-input" role="combobox" type="text" autoComplete="off" aria-autocomplete="list" aria-expanded={open} aria-controls={open ? listId : undefined} aria-activedescendant={open && activeIndex >= 0 ? `${listId}-option-${activeIndex}` : undefined} aria-describedby={description ? `${baseId}-description` : undefined} aria-invalid={error ? true : undefined} aria-required={required || undefined} disabled={disabled} placeholder={placeholder} value={editing ? query : selected?.label ?? ''} onFocus={() => { if (!disabled) setOpen(true); }} onChange={event => { setQuery(event.target.value); setEditing(true); setOpen(true); setActive(null); }} onKeyDown={onKeyDown} />
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5" stroke="currentColor" strokeWidth="1.6"/><path d="m12.2 12.2 3.3 3.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
    </div>
    {description && <span id={`${baseId}-description`} className={error ? 'q-combobox-error' : 'q-combobox-hint'}>{description}</span>}
    {open && portalTarget && createPortal(<div ref={refs.setFloating} className="q-combobox-popup" data-q-theme={theme} style={{...floatingStyles,...styleVars}}><div id={listId} role="listbox" aria-label={`${label} options`}>{matches.map((option, index) => <div key={option.value} id={`${listId}-option-${index}`} role="option" aria-selected={value === option.value} aria-disabled={option.disabled || undefined} className="q-combobox-option" data-active={active === option.value || undefined} onPointerMove={() => { if (!option.disabled) setActive(option.value); }} onPointerDown={event => event.preventDefault()} onClick={() => choose(option)}><span><strong>{option.label}</strong>{option.description && <small>{option.description}</small>}</span>{value === option.value && <span aria-hidden="true">✓</span>}</div>)}</div>{matches.length === 0 && <div className="q-combobox-empty">{emptyMessage}</div>}<span className="q-combobox-sr" role="status">{matches.length} {matches.length === 1 ? 'result' : 'results'} available.</span></div>,portalTarget)}
  </div>;
}
