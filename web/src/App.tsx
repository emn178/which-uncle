import { useEffect, useMemo, useRef, useState } from 'react';
import { labelAll, labelFor, relate, spellOut } from '../../kinship/src/engine.ts';
import type { Family, Label, Pack, Rule, Sex } from '../../kinship/src/engine.ts';
import { CHART_ME as ME, CHART_SPOUSE as SPOUSE, chartFamily } from '../../kinship/src/chart-family.ts';
import { enUS } from '../../kinship/src/packs/en-US.ts';
import { zhTW } from '../../kinship/src/packs/zh-TW.ts';
import { resolveSource } from '../../kinship/src/sources.ts';
import { folding } from '../../kinship/src/fold.ts';
import { search, searchIndex } from '../../kinship/src/search.ts';
import { About } from './About.tsx';
import { FamilyMap } from './FamilyMap.tsx';
import { STRINGS } from './strings.ts';
import type { Lang } from './strings.ts';

const PACKS: Record<string, Pack> = { 'zh-TW': zhTW, 'en-US': enUS };
const ALL_PACKS = Object.values(PACKS);
const termLang = (pack: Pack) => (pack.id === 'zh-TW' ? 'zh-Hant' : 'en');

/** The chart with me as a man or a woman; my spouse flips with me. */
function withSex(family: Family, sex: Sex): Family {
  if (sex === 'M') return family;
  return {
    ...family,
    people: family.people.map((p) =>
      p.id === ME ? { ...p, sex: 'F' as Sex } : p.id === SPOUSE ? { ...p, sex: 'M' as Sex } : p,
    ),
  };
}

export function App() {
  const [lang, setLang] = useState<Lang>(() => (navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en'));
  const [compareId, setCompareId] = useState('');
  const [selected, setSelected] = useState('');
  const [sex, setSex] = useState<Sex>('M');
  const t = STRINGS[lang];
  const pack = PACKS[t.packId];
  const compare = compareId && compareId !== pack.id ? PACKS[compareId] : undefined;

  const family = useMemo(() => withSex(chartFamily, sex), [sex]);
  const mine = useMemo(() => labelAll(family, ME, pack), [family, pack]);
  const theirs = useMemo(() => (compare ? labelAll(family, ME, compare) : undefined), [family, compare]);
  const steps = selected ? relate(family, ME, selected) : null;

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en';
  }, [lang]);

  // Folded branches: the chart draws only who is left; the terms still come from the whole family.
  const [folded, setFolded] = useState<Set<string>>(() => new Set());
  const fold = useMemo(() => folding(family, [ME, SPOUSE]), [family]);
  const [foldedUp, setFoldedUp] = useState<Set<string>>(() => new Set());
  const hidden = useMemo(() => fold.hidden(folded, foldedUp), [fold, folded, foldedUp]);
  const groups = useMemo(() => [{ title: '', family: fold.visible(folded, foldedUp) }], [fold, folded, foldedUp]);
  const foldsUp = useMemo(() => {
    const out = new Map<string, { folded: boolean; count: number }>();
    for (const [id, count] of fold.countsUp) if (!hidden.has(id)) out.set(id, { folded: foldedUp.has(id), count });
    return out;
  }, [fold, foldedUp, hidden]);
  const folds = useMemo(() => {
    const out = new Map<string, { folded: boolean; count: number }>();
    for (const [id, count] of fold.counts) if (!hidden.has(id)) out.set(id, { folded: folded.has(id), count });
    return out;
  }, [fold, folded, hidden]);
  const toggleFold = (id: string, up: boolean) =>
    (up ? setFoldedUp : setFolded)((old) => {
      const next = new Set(old);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  /** Selecting someone in a folded branch opens the folds that hide them. */
  const select = (id: string) => {
    if (id && hidden.has(id)) {
      // Open every fold that hides them on its own.
      setFolded((old) => new Set([...old].filter((x) => !fold.hidden(new Set([x])).has(id))));
      setFoldedUp((old) => new Set([...old].filter((x) => !fold.hidden(new Set(), new Set([x])).has(id))));
    }
    setSelected(id);
  };
  useEffect(() => {
    if (selected && hidden.has(selected)) setSelected('');
  }, [hidden]);

  // Space the floating panel takes from the map, so a selected box is centred in what is left.
  const [narrow, setNarrow] = useState(() => window.matchMedia('(max-width: 720px)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 720px)');
    const on = () => setNarrow(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const [about, setAbout] = useState(false);
  const [settings, setSettings] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !about && setSelected('');
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [about]);

  // Search: any word for someone, in any of the systems, whatever language the page is in.
  const [query, setQuery] = useState('');
  const index = useMemo(() => searchIndex(family, ME, ALL_PACKS), [family]);
  const hits = useMemo(() => search(index, query, 30), [index, query]);
  const pick = (id: string) => {
    select(id);
    if (narrow) setQuery('');
  };

  // On a phone the controls sit across the top; the map centres things below them.
  // Only the title bar counts: search results come and go.
  const side = useRef<HTMLElement>(null);
  const [sideH, setSideH] = useState(150);
  useEffect(() => {
    const el = side.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSideH(el.offsetHeight + 8));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const open = !!selected && !!steps;
  const pad = narrow
    ? { top: sideH + 16, bottom: open ? Math.round(window.innerHeight * 0.48) : 56 }
    : { left: open || query ? 404 : 0 };

  return (
    <div className={`app${open ? ' panel-open' : ''}`}>
      <FamilyMap
        groups={groups}
        meId={ME}
        meText={t.me}
        pack={pack}
        compare={compare}
        mine={mine}
        theirs={theirs}
        selected={selected}
        onSelect={select}
        folds={folds}
        foldsUp={foldsUp}
        onFold={toggleFold}
        onFoldAll={(all) => {
          setFolded(new Set(all ? fold.all : []));
          // Folding everything leaves just the two of us; every level is folded, so each button opens one generation.
          setFoldedUp(new Set(all ? fold.countsUp.keys() : []));
        }}
        termLang={termLang}
        labels={t.map}
        sideNames={t.sides}
        pad={pad}
      />

      <div className="side">
        <header className="bar" ref={side}>
          <div className="bar-top">
            <h1>{t.title}</h1>
            <div className="seg" role="group" aria-label="Language">
              {(['zh', 'en'] as Lang[]).map((l) => (
                <button key={l} className={lang === l ? 'on' : ''} aria-pressed={lang === l} onClick={() => setLang(l)}>
                  {STRINGS[l].switchLabel}
                </button>
              ))}
            </div>
            <button
              className={`icon settings-toggle${settings ? ' on' : ''}`}
              onClick={() => setSettings(!settings)}
              aria-expanded={settings}
              aria-label={t.settings}
              title={t.settings}
            >
              ⚙
            </button>
            <button className="icon" onClick={() => setAbout(true)} aria-label={t.about.open} title={t.about.open}>
              i
            </button>
          </div>
          <div className={`controls${settings ? ' open' : ''}`}>
            <div className="sex">
              {t.iAm}
              <div className="seg" role="group">
                {(['M', 'F'] as Sex[]).map((x) => (
                  <button key={x} className={sex === x ? 'on' : ''} aria-pressed={sex === x} onClick={() => setSex(x)}>
                    {t.sexes[x]}
                  </button>
                ))}
              </div>
            </div>
            <label className="compare">
              {t.compare}
              <select value={compare?.id ?? ''} onChange={(e) => setCompareId(e.target.value)}>
                <option value="">{t.noCompare}</option>
                {Object.keys(PACKS)
                  .filter((id) => id !== pack.id)
                  .map((id) => (
                    <option key={id} value={id}>
                      {t.packNames[id]}
                    </option>
                  ))}
              </select>
            </label>
          </div>
          <div className="search">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && hits[0]) pick(hits[0].id);
                if (e.key === 'Escape' && query) {
                  e.stopPropagation();
                  setQuery('');
                }
              }}
              placeholder={narrow ? t.search.short : t.search.placeholder}
              aria-label={t.search.label}
              enterKeyHint="search"
            />
            {!query && (
              <button className="try" onClick={() => setQuery('uncle')}>
                {t.tryShort}
              </button>
            )}
            {query && (
              <button className="clear" onClick={() => setQuery('')} aria-label={t.search.clear} title={t.search.clear}>
                ×
              </button>
            )}
          </div>
        </header>

        {query.trim() && (
          <div className="results">
            {hits.length === 0 && <p className="empty">{t.search.none}</p>}
            <ul>
              {hits.map((h) => {
                const term = mine.get(h.id)!.term;
                const path = spellOut(pack, relate(family, ME, h.id)!);
                return (
                  <li key={h.id}>
                    <button className={selected === h.id ? 'on' : ''} onClick={() => pick(h.id)}>
                      <b lang={termLang(pack)}>{term}</b>
                      {h.matched !== term && h.matched !== path && <em>{h.matched}</em>}
                      {path !== term && <span>{path}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {open && (
          <aside className="detail">
            <button className="close" onClick={() => setSelected('')} aria-label={t.close} title={t.close}>
              ×
            </button>
            {selected === ME ? (
              <>
                <h2>{t.me}</h2>
                <p className="path">{t.thisIsMe}</p>
              </>
            ) : (
              <>
                <h2>{spellOut(pack, steps!)}</h2>
                <Pair family={family} pack={pack} lang={lang} selected={selected} showName={!!compare} />
                {compare && <Pair family={family} pack={compare} lang={lang} selected={selected} showName />}
              </>
            )}
            <p className="credit">
              {t.footerShort}{' '}
              <button className="linkish" onClick={() => setAbout(true)}>
                {t.about.open}
              </button>
            </p>
          </aside>
        )}
        {!open && !query.trim() && (
          <p className="intro">
            {t.explain} {t.tryUncle[0]}
            <button className="linkish" onClick={() => setQuery('uncle')}>
              {t.tryUncle[1]}
            </button>
            {t.tryUncle[2]}
          </p>
        )}
      </div>

      <ul className="legend">
        {(['paternal', 'maternal', 'spouse', 'self'] as const).map((side) => (
          <li key={side}>
            <i className={side} />
            {t.sides[side]}
          </li>
        ))}
      </ul>
      <p className="attribution">
        {t.footerShort}{' '}
        <button className="linkish" onClick={() => setAbout(true)}>
          {t.about.open}
        </button>
      </p>
      {about && <About lang={lang} packs={ALL_PACKS} onClose={() => setAbout(false)} />}
    </div>
  );
}

/** Both directions in one system: what I call them, what they call me. */
function Pair(props: { family: Family; pack: Pack; lang: Lang; selected: string; showName: boolean }) {
  const { family, pack, lang, selected, showName } = props;
  const t = STRINGS[lang];
  return (
    <section className="pair">
      {showName && <h3>{t.packNames[pack.id]}</h3>}
      <Direction title={t.iCall} pack={pack} lang={lang} result={labelFor(family, ME, selected, pack)} />
      <p className="relation">
        {t.iAmTheir}
        <b lang={termLang(pack)}>{spellOut(pack, relate(family, selected, ME)!)}</b>
      </p>
      <Direction title={t.theyCall} pack={pack} lang={lang} result={labelFor(family, selected, ME, pack)} />
    </section>
  );
}

function Direction({ title, pack, lang, result }: { title: string; pack: Pack; lang: Lang; result: Label }) {
  const t = STRINGS[lang];
  return (
    <div className="direction">
      <p className="dir-title">{title}</p>
      <p className={`big ${result.status}`} lang={termLang(pack)}>
        {result.term}
      </p>
      {result.status === 'none' && <p className="hint">{t.none}</p>}
      {result.status === 'ambiguous' && <p className="hint">{t.ambiguous}</p>}
      {result.status === 'follow' && <p className="hint">{t.follow}</p>}
      {(result.status === 'exact' || result.status === 'follow') && result.rules.length === 1 && (
        <RuleDetail rule={result.rules[0]} pack={pack} lang={lang} />
      )}
    </div>
  );
}

function RuleDetail({ rule, pack, lang }: { rule: Rule; pack: Pack; lang: Lang }) {
  const t = STRINGS[lang];
  const sep = pack.id === 'zh-TW' ? '、' : ', ';
  const rows: [string, string, boolean][] = [];
  const spoken = (rule.address ?? []).filter((a) => a !== rule.term);
  if (rule.byName) rows.push([t.toFace, [t.byName, ...spoken].join(sep), false]);
  else if (spoken.length) rows.push([t.toFace, spoken.join(sep), true]);
  if (rule.formal) rows.push([t.formal, rule.formal, true]);
  if (rule.variants?.length) rows.push([t.also, rule.variants.join(sep), true]);
  return (
    <>
      {rows.length > 0 && (
        <dl>
          {rows.map(([k, v, isTerm]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd lang={isTerm ? termLang(pack) : undefined}>{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {rule.note && (
        <p className="note" lang={termLang(pack)}>
          {rule.note}
        </p>
      )}
      <details>
        <summary className={`conf ${rule.confidence ?? 'unchecked'}`}>
          {rule.confidence ? t.confidence[rule.confidence] : t.unchecked}
          {rule.sources?.length ? t.sourceCount(rule.sources.length) : ''}
        </summary>
        <ul>
          {(rule.sources ?? []).map((key) => {
            const s = resolveSource(key);
            return (
              <li key={key}>
                {s ? (
                  <a href={s.url} target="_blank" rel="noreferrer">
                    {s.title}
                  </a>
                ) : (
                  key
                )}
              </li>
            );
          })}
        </ul>
      </details>
    </>
  );
}
