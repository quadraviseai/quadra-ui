import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import './toast-provider.css';

export type ToastOptions = { title: string; description?: string; tone?: 'info' | 'success' | 'error' };
type ToastItem = ToastOptions & { id: number };
type ToastContextValue = { toast: (options: ToastOptions) => number; dismiss: (id: number) => void };
const ToastContext = createContext<ToastContextValue | null>(null);

/** Mount once around an application. Notifications remain until dismissed. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const [announcement, setAnnouncement] = useState('');
  const nextId = useRef(0);
  const announceTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(announceTimer.current), []);
  const dismiss = useCallback((id: number) => setItems(previous => previous.filter(item => item.id !== id)), []);
  const toast = useCallback((options: ToastOptions) => {
    const id = ++nextId.current;
    setItems(previous => [...previous, { ...options, id }]);
    setAnnouncement('');
    clearTimeout(announceTimer.current);
    announceTimer.current = setTimeout(() => setAnnouncement(`${options.title}${options.description ? `. ${options.description}` : ''}`), 50);
    return id;
  }, []);
  return <ToastContext.Provider value={{ toast, dismiss }}>{children}<div className="q-toast-announcer" role="status" aria-live="polite" aria-atomic="true">{announcement}</div><section className="q-toast-stack" aria-label="Notifications">{items.map(item => <div key={item.id} className={`q-toast-item q-toast-item--${item.tone ?? 'info'}`}><span className="q-toast-symbol" aria-hidden="true">{item.tone === 'success' ? '✓' : item.tone === 'error' ? '!' : 'i'}</span><div><strong>{item.title}</strong>{item.description && <p>{item.description}</p>}</div><button type="button" aria-label={`Dismiss ${item.title}`} onClick={() => dismiss(item.id)}>×</button></div>)}</section></ToastContext.Provider>;
}
export function useToast(): ToastContextValue { const context = useContext(ToastContext); if (!context) throw new Error('useToast must be used within ToastProvider'); return context; }
