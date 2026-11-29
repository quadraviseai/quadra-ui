import { useEffect, useRef, useState, type HTMLAttributes, type CSSProperties, type ReactNode } from 'react';
import './layout.css';

type Gap = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
type Align = 'start' | 'center' | 'end' | 'stretch' | 'baseline';
type Justify = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';

export type StackProps = HTMLAttributes<HTMLDivElement> & {
  direction?: 'row' | 'column';
  gap?: Gap;
  align?: Align;
  justify?: Justify;
  wrap?: boolean;
  /** Stack direction switches to column at this viewport width (defaults to 640px). */
  collapseAt?: number;
};

export function Stack({ direction = 'column', gap = 'md', align, justify, wrap = false, collapseAt = 640, className = '', style, ...props }: StackProps) {
  const responsive = direction === 'row' && collapseAt > 0;
  const ref = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!responsive || !element || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => setCompact(entry.contentRect.width <= collapseAt));
    observer.observe(element);
    return () => observer.disconnect();
  }, [collapseAt, responsive]);
  const mergedStyle = { ...style, ...(responsive ? { '--q-stack-collapse': `${collapseAt}px` } : {}) } as CSSProperties;
  return <div ref={ref} data-compact={compact || undefined} className={`q-stack q-stack--${direction} q-stack--gap-${gap}${wrap ? ' q-stack--wrap' : ''}${responsive ? ' q-stack--responsive' : ''} ${className}`} style={{ ...mergedStyle, alignItems: align, justifyContent: justify === 'between' ? 'space-between' : justify === 'around' ? 'space-around' : justify === 'evenly' ? 'space-evenly' : justify }} {...props} />;
}

export type GridProps = HTMLAttributes<HTMLDivElement> & {
  /** Fixed columns on wide viewports. Omit for a fully container-aware auto-fit grid. */
  columns?: number;
  /** Minimum width of each auto-fit column. */
  minItemWidth?: number | string;
  gap?: Gap;
  alignItems?: Align;
};

export function Grid({ columns, minItemWidth = 240, gap = 'md', alignItems = 'start', className = '', style, ...props }: GridProps) {
  const minWidth = typeof minItemWidth === 'number' ? `${minItemWidth}px` : minItemWidth;
  const gridStyle = { ...style, '--q-grid-columns': columns, '--q-grid-min': minWidth, alignItems } as CSSProperties;
  return <div className={`q-grid q-grid--gap-${gap} ${className}`} style={gridStyle} {...props} />;
}

export type ContainerProps = HTMLAttributes<HTMLDivElement> & {
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  gutter?: Gap;
};

export function Container({ size = 'lg', gutter = 'md', className = '', ...props }: ContainerProps) {
  return <div className={`q-container q-container--${size} q-container--gutter-${gutter} ${className}`} {...props} />;
}

export type CenterProps = HTMLAttributes<HTMLDivElement> & {
  inline?: boolean;
  minHeight?: number | string;
  children: ReactNode;
};

export function Center({ inline = false, minHeight, className = '', style, ...props }: CenterProps) {
  return <div className={`q-center${inline ? ' q-center--inline' : ''} ${className}`} style={{ ...style, minHeight }} {...props} />;
}
