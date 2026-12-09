import { useEffect, useMemo } from 'react';
import type { Pack } from '../../kinship/src/engine.ts';
import { citedSources } from '../../kinship/src/sources.ts';
import { STRINGS } from './strings.ts';
import type { Lang } from './strings.ts';

/** What the site is, how the terms were compiled, and everything they cite. */
export function About(props: { lang: Lang; packs: Pack[]; onClose: () => void }) {
  const { lang, packs, onClose } = props;
  const t = STRINGS[lang];
  const a = t.about;
  const sources = useMemo(() => citedSources(packs.flatMap((p) => p.rules.flatMap((r) => r.sources ?? []))), [packs]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <article className="about" role="dialog" aria-modal="true" aria-label={a.title}>
        <button className="close" onClick={onClose} aria-label={t.close} title={t.close} autoFocus>
          ×
        </button>
        <h2>{a.title}</h2>
        {a.sections.map((s) => (
          <section key={s.h}>
            <h3>{s.h}</h3>
            {s.p?.map((text) => <p key={text}>{text}</p>)}
            {s.list && (
              <ul>
                {s.list.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
        <section>
          <h3>{a.confTitle}</h3>
          <dl className="levels">
            {(['high', 'medium', 'low'] as const).map((level) => (
              <div key={level}>
                <dt className={`conf ${level}`}>{t.confidence[level]}</dt>
                <dd>{a.confMeaning[level]}</dd>
              </div>
            ))}
          </dl>
          {packs.map((p) => {
            const n = (level: string) => p.rules.filter((r) => r.confidence === level).length;
            return <p key={p.id}>{a.count(t.packNames[p.id], p.rules.length, n('high'), n('medium'), n('low'))}</p>;
          })}
        </section>
        <section>
          <h3>{a.sourcesTitle}</h3>
          <p>{a.sourcesIntro}</p>
          <ul className="sources">
            {sources.map(({ source, entries }) => (
              <li key={source.title}>
                <a href={source.url} target="_blank" rel="noreferrer">
                  {source.title}
                </a>
                {entries > 0 && <span> {a.entries(entries)}</span>}
              </li>
            ))}
          </ul>
        </section>
      </article>
    </div>
  );
}
