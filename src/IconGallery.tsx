import { useMemo, useState } from 'react';
import { Check, Copy, Search } from 'lucide-react';
import { QuadraIcon, quadraIconGroups, type QuadraIconName } from './lib/icons';
import './icon-gallery.css';

const iconCount = Object.values(quadraIconGroups).reduce((total, names) => total + names.length, 0);

export function IconGallery() {
  const [query, setQuery] = useState('');
  const [size, setSize] = useState(24);
  const [copied, setCopied] = useState('');
  const groups = useMemo(() => Object.entries(quadraIconGroups).map(([group, names]) => ({
    group,
    names: names.filter(name => name.toLowerCase().includes(query.trim().toLowerCase())),
  })).filter(group => group.names.length), [query]);
  const resultCount = groups.reduce((total, group) => total + group.names.length, 0);

  const copyUsage = async (name: QuadraIconName) => {
    const component = `${name}Icon`;
    try {
      await navigator.clipboard.writeText(`import { ${component} } from '@quadravise/quadraui/icons';\n\n<${component} aria-label="${name}" />`);
      setCopied(name);
      window.setTimeout(() => setCopied(current => current === name ? '' : current), 1600);
    } catch {
      setCopied('');
    }
  };

  return <div className="content destination icon-gallery">
    <div className="eyebrow"><span className="eyebrow-line" /> QUADRAUI <span className="eyebrow-index">/ ICONS</span></div>
    <header className="icon-gallery__hero">
      <div>
        <div className="icon-gallery__overline"><span aria-hidden="true" /> THE QUADRAUI ICON SET</div>
        <h1>One clear visual<br /><span>language.</span></h1>
        <p>A considered set of crisp, consistent icons for the everyday moments in your product.</p>
      </div>
      <div className="icon-gallery__count"><strong>{String(iconCount).padStart(2, '0')}</strong><span>ICONS<br />READY TO USE</span></div>
    </header>

    <section className="icon-gallery__browser" aria-label="Browse QuadraUI icons">
      <div className="icon-gallery__toolbar">
        <label className="icon-gallery__search"><Search size={17} aria-hidden="true" /><span className="icon-gallery__sr-only">Search icons</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search icons by name..." /></label>
        <div className="icon-gallery__sizes" role="group" aria-label="Icon preview size">
          {[16, 20, 24, 32].map(value => <button key={value} type="button" aria-pressed={size === value} className={size === value ? 'is-selected' : ''} onClick={() => setSize(value)}>{value}</button>)}
          <span>PX</span>
        </div>
      </div>

      <div className="icon-gallery__results">
        <p className="icon-gallery__sr-only" role="status">{query ? `${resultCount} icon${resultCount === 1 ? '' : 's'} found` : `${iconCount} icons available`}</p>
        {groups.length ? groups.map(({ group, names }) => <section className="icon-gallery__group" key={group} aria-label={`${group} icons`}>
          <div className="icon-gallery__group-heading"><h2>{group}</h2><span>{String(names.length).padStart(2, '0')}</span></div>
          <div className="icon-gallery__grid">
            {names.map(name => <article className="icon-gallery__card" key={name}>
              <div className="icon-gallery__preview"><QuadraIcon name={name} size={size} aria-hidden="true" /></div>
              <div className="icon-gallery__card-footer"><span>{name}</span><button type="button" onClick={() => void copyUsage(name)} aria-label={`${copied === name ? 'Copied' : 'Copy'} ${name} icon usage`} title={`Copy ${name} usage`}>
                {copied === name ? <Check size={15} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
              </button></div>
            </article>)}
          </div>
        </section>) : <div className="icon-gallery__empty"><Search size={19} aria-hidden="true" /><strong>No icons match "{query}"</strong><p>Try another name, such as "arrow", "user", or "calendar".</p></div>}
      </div>
      <p className="icon-gallery__hint"><span aria-hidden="true" /> Click an icon's copy button to get its import and accessible JSX usage.</p>
    </section>

    <section className="icon-gallery__usage" aria-labelledby="icon-usage-title">
      <div><span>IN YOUR PRODUCT</span><h2 id="icon-usage-title">Use the icons you need.</h2><p>Import from the dedicated icon entry. Each icon inherits its color from <code>currentColor</code> and supports native SVG props.</p></div>
      <pre><code>{`import { ArrowRightIcon, SearchIcon } from '@quadravise/quadraui/icons';\n\n<SearchIcon aria-label="Search" size={20} />\n<ArrowRightIcon aria-hidden="true" />`}</code></pre>
    </section>
  </div>;
}
