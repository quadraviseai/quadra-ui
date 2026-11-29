import { ArrowDownRight, ArrowUpRight, Check, PackageCheck, Sparkles } from 'lucide-react';
import { releaseNotes } from './release-notes';
import './release-notes.css';

type ReleaseNotesProps = {
  selectedVersion: string;
  onSelectVersion: (version: string) => void;
  onOpenDocs: () => void;
};

export function ReleaseNotes({ selectedVersion, onSelectVersion, onOpenDocs }: ReleaseNotesProps) {
  const selected = releaseNotes.find(release => release.version === selectedVersion) ?? releaseNotes[0];
  const latestPublished = releaseNotes.find(release => release.status === 'published');

  return <div className="content destination release-page">
    <div className="eyebrow"><span className="eyebrow-line" /> QUADRAUI <span className="eyebrow-index">/ WHAT'S NEW</span></div>
    <header className="release-page__hero">
      <div>
        <div className="release-page__overline"><Sparkles size={14} /> RELEASE NOTES</div>
        <h1>{selected.heroTitle}<br /><span>{selected.heroAccent}</span></h1>
        <p>{selected.heroDescription}</p>
      </div>
      <div className="release-page__count"><strong>{String(releaseNotes.length).padStart(2, '0')}</strong><span>VERSIONS<br />DOCUMENTED</span></div>
    </header>

    <div className="release-page__layout">
      <aside className="release-page__rail">
        <div className="release-page__rail-label">CHOOSE A VERSION <span>{String(releaseNotes.length).padStart(2, '0')}</span></div>
        <nav aria-label="Release versions" className="release-page__versions">
          {releaseNotes.map(release => <a
            key={release.version}
            href={`#releases/${release.version}`}
            aria-current={selected.version === release.version ? 'page' : undefined}
            onClick={event => { event.preventDefault(); onSelectVersion(release.version); }}
          >
            <span className={`release-page__version-mark release-page__version-mark--${release.status}`} aria-hidden="true" />
            <span className="release-page__version-copy"><strong>v{release.version}</strong><small>{release.statusLabel}</small></span>
            {selected.version === release.version && <ArrowUpRight size={15} aria-hidden="true" />}
          </a>)}
        </nav>
        <div className="release-page__latest">
          <span className="release-page__latest-icon"><PackageCheck size={16} /></span>
          <strong>Latest on npm</strong>
          <span>Version {latestPublished?.version}</span>
          <p>The selected release may be newer than the version currently available to install.</p>
        </div>
      </aside>

      <article className="release-page__article" aria-labelledby="release-title">
        <div className="release-page__article-head">
          <div>
            <span className={`release-page__status release-page__status--${selected.status}`}><i aria-hidden="true" />{selected.statusLabel}</span>
            <h2 id="release-title">Version <span>{selected.version}</span></h2>
            <h3>{selected.title}</h3>
          </div>
          <span className="release-page__edition">QUADRAUI<br />RELEASE / {String(releaseNotes.indexOf(selected) + 1).padStart(2, '0')}</span>
        </div>
        <p className="release-page__summary">{selected.summary}</p>

        {selected.status === 'candidate' && <div className="release-page__notice" role="note">
          <span className="release-page__notice-mark" aria-hidden="true"><ArrowDownRight size={16} /></span>
          <p><strong>This version is prepared, but not published.</strong> It is not available from npm yet. The latest installable version is {latestPublished?.version}.</p>
        </div>}

        <div className="release-page__highlights">
          <div className="release-page__section-heading"><div><span>INSIDE THIS RELEASE</span><h4>What changed</h4></div><span>{String(selected.highlights.length).padStart(2, '0')} AREAS</span></div>
          {selected.highlights.map((highlight, index) => <section className="release-page__highlight" key={highlight.title}>
            <div className="release-page__highlight-index">{String(index + 1).padStart(2, '0')}</div>
            <div className="release-page__highlight-body">
              <h5>{highlight.title}</h5>
              <p>{highlight.description}</p>
              <ul>{highlight.items.map(item => <li key={item}><Check size={14} aria-hidden="true" /><span>{item}</span></li>)}</ul>
            </div>
          </section>)}
        </div>

        <footer className="release-page__footer">
          {selected.installVersion
            ? <div><span>INSTALL THIS RELEASE</span><code>npm install @quadravise/quadraui@{selected.installVersion}</code></div>
            : <div><span>INSTALLATION</span><p>Install instructions will be available when this release is published.</p></div>}
          <button type="button" onClick={onOpenDocs}>Read the documentation <ArrowUpRight size={15} /></button>
        </footer>
      </article>
    </div>
  </div>;
}
