import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { autoUpdate, flip, offset, shift, size, useFloating } from '@floating-ui/react-dom';
import { useControllableState } from './useControllableState';
import './multi-select.css';

export type MultiSelectOption = { value: string; label: string; description?: string; disabled?: boolean };
export type MultiSelectProps = {
  label: string;
  options: MultiSelectOption[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  name?: string;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  hint?: string;
  error?: string;
  emptyMessage?: string;
};

/** Controlled searchable multiple selection. Native forms receive one entry per selected value. */
export function MultiSelect({ label, options, value: controlledValue, defaultValue, onValueChange, name, placeholder = 'Search options', disabled = false, required = false, hint, error, emptyMessage = 'No results found.' }: MultiSelectProps) {
  const [value, setValue] = useControllableState(controlledValue, defaultValue ?? [], onValueChange);
  const id = useId(); const listId = `${id}-list`;
  const [open, setOpen] = useState(false); const [query, setQuery] = useState(''); const [active, setActive] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null); const rootRef = useRef<HTMLDivElement | null>(null);
  const { refs, floatingStyles } = useFloating({
    open, placement: 'bottom-start', strategy: 'fixed',
    middleware: [offset(6), flip(({ elements }) => ({ padding: 12, boundary: typeof Element !== 'undefined' && elements.reference instanceof Element ? elements.reference.closest('dialog[open]') ?? 'clippingAncestors' : 'clippingAncestors' })), shift(({ elements }) => ({ padding: 12, boundary: typeof Element !== 'undefined' && elements.reference instanceof Element ? elements.reference.closest('dialog[open]') ?? 'clippingAncestors' : 'clippingAncestors' })), size(({ elements }) => ({ padding: 12, boundary: typeof Element !== 'undefined' && elements.reference instanceof Element ? elements.reference.closest('dialog[open]') ?? 'clippingAncestors' : 'clippingAncestors', apply({ availableHeight, availableWidth, rects, elements: positioned }) { Object.assign(positioned.floating.style, { width: `${Math.min(rects.reference.width, Math.max(0, availableWidth))}px`, maxWidth: `${Math.max(0, availableWidth)}px`, maxHeight: `${Math.max(0, availableHeight)}px` }); } }))],
    whileElementsMounted: autoUpdate,
  });
  const [styleVars, setStyleVars] = useState<CSSProperties>({});
  useLayoutEffect(() => {
    if (!open || !inputRef.current) return;
    const css = getComputedStyle(inputRef.current); const vars: Record<string, string> = {};
    for (let i = 0; i < css.length; i++) if (css[i].startsWith('--q-')) vars[css[i]] = css.getPropertyValue(css[i]);
    setStyleVars(vars as CSSProperties);
  }, [open]);
  const matches = useMemo(() => { const search = query.trim().toLocaleLowerCase(); return options.filter(option => !search || `${option.label} ${option.description ?? ''}`.toLocaleLowerCase().includes(search)); }, [options, query]);
  const enabled = matches.filter(option => !option.disabled); const activeOption = enabled.find(option => option.value === active); const activeIndex = activeOption ? matches.indexOf(activeOption) : -1;
  const selected = value.map(selectedValue => options.find(option => option.value === selectedValue) ?? { value: selectedValue, label: selectedValue });
  const reference = inputRef.current; const portalTarget = reference?.closest('dialog[open]') ?? (typeof document === 'undefined' ? null : document.body); const theme = reference?.closest('[data-q-theme]')?.getAttribute('data-q-theme') ?? undefined;
  const close = () => { setOpen(false); setQuery(''); setActive(null); };
  const toggle = (option: MultiSelectOption) => { if (disabled || option.disabled) return; setValue(value.includes(option.value) ? value.filter(item => item !== option.value) : [...value, option.value]); setQuery(''); setActive(option.value); inputRef.current?.focus(); };
  useEffect(() => { if (disabled) { setOpen(false); setQuery(''); setActive(null); } }, [disabled]);
  useEffect(() => { if (!open) return; const outside = (event: PointerEvent) => { const node = event.target as Node; if (!rootRef.current?.contains(node) && !(refs.floating.current as Element | null)?.contains(node)) close(); }; document.addEventListener('pointerdown', outside); return () => document.removeEventListener('pointerdown', outside); }, [open, refs.floating]);
  useEffect(() => { if (open && activeIndex >= 0) document.getElementById(`${listId}-option-${activeIndex}`)?.scrollIntoView({ block: 'nearest' }); }, [activeIndex, listId, open]);
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape' && open) { event.preventDefault(); close(); return; }
    if (event.key === 'Tab') { close(); return; }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); setOpen(true); if (!enabled.length) return; const index = enabled.findIndex(option => option.value === active); const next = index < 0 ? (event.key === 'ArrowDown' ? 0 : enabled.length - 1) : Math.max(0, Math.min(enabled.length - 1, index + (event.key === 'ArrowDown' ? 1 : -1))); setActive(enabled[next].value); return; }
    if (event.key === 'Enter' && open && activeOption) { event.preventDefault(); toggle(activeOption); }
    if (event.key === 'Backspace' && !query && value.length) { const last = selected[selected.length - 1]; if (!last.disabled) setValue(value.slice(0, -1)); }
  };
  const description = error || hint;
  return <div className="q-multiselect" ref={rootRef}>
    <label className="q-multiselect-label" htmlFor={`${id}-input`}>{label}</label>
    {name && value.map((item, index) => <input key={`${item}-${index}`} type="hidden" name={name} value={item} disabled={disabled} />)}
    <div className="q-multiselect-control" data-disabled={disabled || undefined} ref={refs.setReference}>
      {selected.map(option => <span className="q-multiselect-tag" key={option.value}><span>{option.label}</span><button type="button" aria-label={`Remove ${option.label}`} disabled={disabled || option.disabled} onClick={() => { setValue(value.filter(item => item !== option.value)); inputRef.current?.focus(); }}>×</button></span>)}
      <input ref={inputRef} id={`${id}-input`} className="q-multiselect-input" role="combobox" type="text" autoComplete="off" aria-autocomplete="list" aria-expanded={open} aria-controls={open ? listId : undefined} aria-activedescendant={open && activeIndex >= 0 ? `${listId}-option-${activeIndex}` : undefined} aria-describedby={description ? `${id}-description` : undefined} aria-invalid={error ? true : undefined} aria-required={required || undefined} disabled={disabled} placeholder={selected.length ? 'Add another' : placeholder} value={query} onFocus={() => { if (!disabled) setOpen(true); }} onChange={event => { setQuery(event.target.value); setOpen(true); setActive(null); }} onKeyDown={onKeyDown} />
    </div>
    {description && <span id={`${id}-description`} className={error ? 'q-multiselect-error' : 'q-multiselect-hint'}>{description}</span>}
    {open && portalTarget && createPortal(<div ref={refs.setFloating} className="q-multiselect-popup" data-q-theme={theme} style={{ ...floatingStyles, ...styleVars }}><div id={listId} role="listbox" aria-label={`${label} options`} aria-multiselectable="true">{matches.map((option, index) => <div key={option.value} id={`${listId}-option-${index}`} role="option" aria-selected={value.includes(option.value)} aria-disabled={option.disabled || undefined} className="q-multiselect-option" data-active={active === option.value || undefined} onPointerMove={() => { if (!option.disabled) setActive(option.value); }} onPointerDown={event => event.preventDefault()} onClick={() => toggle(option)}><span><strong>{option.label}</strong>{option.description && <small>{option.description}</small>}</span>{value.includes(option.value) && <span aria-hidden="true">✓</span>}</div>)}</div>{matches.length === 0 && <div className="q-multiselect-empty">{emptyMessage}</div>}<span className="q-multiselect-sr" role="status">{matches.length} {matches.length === 1 ? 'result' : 'results'} available.</span></div>, portalTarget)}
  </div>;
}
