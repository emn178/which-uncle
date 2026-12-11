import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { labelAll, labelFor, relate, spellOut } from '../../kinship/src/engine.ts';
import type { Family, Label, Pack, Rule, Sex } from '../../kinship/src/engine.ts';
import { CHART_ME as ME, chartFamily, chartSideOf } from '../../kinship/src/chart-family.ts';
import { sidesFor } from '../../kinship/src/sides.ts';
import { ME_ONLY, NAME_MAX, applyEdits, isEdited, nextId, noEdits, reach, removePerson, recentre } from '../../kinship/src/my-family.ts';
import type { AddRel, Edits, MyFamily } from '../../kinship/src/my-family.ts';
import { KEY, cleanSaved, loadLocal, saveLocal } from './store.ts';
import type { Mode, Saved } from './store.ts';
import { AccountRow, SignInDialog } from './Account.tsx';
import type { Sync } from './Account.tsx';
import { createFamily, currentUser, hasBackend, loadFamily, loadShared, saveFamily, signOut } from './cloud.ts';
import type { User } from './cloud.ts';

/** The share id in the address, when the page was opened from someone's share link. */
/** JSON with every object's keys in order, so the same content always gives the same text. */
const stable = (value: unknown): string =>
  JSON.stringify(value, (_key, v) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v as Record<string, unknown>).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
      : v,
  );

/** The address says which chart is showing: `/` the standard one, `/#mine` a family of one's own. */
const modeInAddress = (): Mode => (window.location.hash === '#mine' ? 'mine' : 'chart');

/** Addresses from before there were two kinds of Chinese said `zh`. */
const langNamed = (asked: string | null | undefined): Lang | undefined =>
  LANGS.find((l) => l === (asked === 'zh' ? 'zh-tw' : asked?.toLowerCase()));

/**
 * The first part of the path decides the language: `/ja/` is the chart in Japanese. Each has a
 * page of its own, so a link and a search result arrive in the right one; `/` follows the browser.
 */
const langInAddress = (): Lang | undefined => langNamed(window.location.pathname.split('/')[1]);

/** Puts the language into the path and keeps everything after it. */
const setLangInAddress = (lang: Lang) => {
  const url = new URL(window.location.href);
  url.pathname = `/${lang}/`;
  url.searchParams.delete('lang');
  window.history.replaceState(null, '', url);
};

// Older links said `?lang=ja` or `/zh/`: they still open, at the address used now.
{
  const asked = langNamed(new URLSearchParams(window.location.search).get('lang')) ?? langInAddress();
  if (asked && window.location.pathname !== `/${asked}/`) setLangInAddress(asked);
  // A language is never compared with itself.
  const vs = new URLSearchParams(window.location.search).get('vs');
  if (vs && langNamed(vs) === (asked ?? langInAddress())) {
    const url = new URL(window.location.href);
    url.searchParams.delete('vs');
    window.history.replaceState(null, '', url);
  }
}

/** `?me=f` shows the standard chart as a woman sees it, `?me=m` as a man does. */
const sexInAddress = (): Sex | undefined => {
  const asked = new URLSearchParams(window.location.search).get('me')?.toLowerCase();
  return asked === 'f' ? 'F' : asked === 'm' ? 'M' : undefined;
};

/** `?vs=ko` puts a second language beside the first. */
const compareInAddress = (): string => {
  const asked = new URLSearchParams(window.location.search).get('vs');
  const vs = langNamed(asked);
  return vs ? STRINGS[vs].packId : '';
};

/** Writes one setting into the address without adding a step to the history; empty takes it out. */
const setInAddress = (key: string, value: string) => {
  const url = new URL(window.location.href);
  if (value) url.searchParams.set(key, value);
  else url.searchParams.delete(key);
  window.history.replaceState(null, '', url);
};

const SHARE_ID = new URLSearchParams(window.location.search).get('f') ?? '';

/** The standard chart is for looking terms up: every position is there and none can be changed. */
const STANDARD: MyFamily = { family: chartFamily, rootOf: (id) => id, canAdd: () => [] };
import { enUS } from '../../kinship/src/packs/en-US.ts';
import { zhTW } from '../../kinship/src/packs/zh-TW.ts';
import { describePage } from './seo.ts';
import { jaJP } from '../../kinship/src/packs/ja-JP.ts';
import { koKR } from '../../kinship/src/packs/ko-KR.ts';
import { zhCN } from '../../kinship/src/packs/zh-CN.ts';
import { resolveSource } from '../../kinship/src/sources.ts';
import { folding, foldsWithin } from '../../kinship/src/fold.ts';
import { search, searchChain, searchIndex } from '../../kinship/src/search.ts';
import { readChain, trail, work } from '../../kinship/src/chain.ts';
import type { Reading } from '../../kinship/src/chain.ts';
import { About } from './About.tsx';
import { FamilyMap } from './FamilyMap.tsx';
import { LANGS, STRINGS, TAGS } from './strings.ts';
import type { Lang } from './strings.ts';
import { chainParts } from '../../kinship/src/join.ts';
import type { Link } from '../../kinship/src/chain.ts';

const PACKS: Record<string, Pack> = { 'zh-TW': zhTW, 'zh-CN': zhCN, 'en-US': enUS, 'ja-JP': jaJP, 'ko-KR': koKR };
const ALL_PACKS = Object.values(PACKS);
const termLang = (pack: Pack) => TAGS[LANGS.find((l) => STRINGS[l].packId === pack.id) ?? 'en'];
/** The heading for how a term is read aloud, where its writing does not say. */
const READ_AS: Record<Lang, string> = { 'zh-tw': '讀音', 'zh-cn': '读音', en: 'Read as', ja: '読み', ko: '읽기' };
const sexOf = (family: Family, id: string) => family.people.find((p) => p.id === id)?.sex;
/** The language the browser asks for, when the address does not say. */
const browserLang = (): Lang => {
  const asked = navigator.language.toLowerCase();
  if (asked.startsWith('zh')) return /^zh-(cn|sg|my|hans)/.test(asked) ? 'zh-cn' : 'zh-tw';
  return asked.startsWith('ja') ? 'ja' : asked.startsWith('ko') ? 'ko' : 'en';
};
/** Every word the link buttons write, in every language, so a chain built by pressing reads back in any of them. */
const LINK_WORDS: Record<string, Link> = Object.fromEntries([
  ...LANGS.flatMap((l) => STRINGS[l].calc.links.map(([link, word]) => [word.toLowerCase(), link] as [string, Link])),
  ['另一半', 'sp'],
  ['spouse', 'sp'],
]);

/** The chart with me as a man or a woman; my spouse flips with me. */
function withSex(family: Family, sex: Sex): Family {
  if (sex === 'M') return family;
  const spouse = family.couples.find((c) => c.includes(ME))?.find((id) => id !== ME);
  return {
    ...family,
    people: family.people.map((p) =>
      p.id === ME ? { ...p, sex: 'F' as Sex } : p.id === spouse ? { ...p, sex: 'M' as Sex } : p,
    ),
  };
}

export function App() {
  const [lang, setLangState] = useState<Lang>(() => langInAddress() ?? browserLang());
  /** Choosing a language writes it into the address, so a reload or a copied link keeps it. */
  const setLang = (next: Lang) => {
    setLangState(next);
    setLangInAddress(next);
    // A language is never compared with itself.
    if (STRINGS[next].packId === compareId) setCompare('');
  };
  const [compareId, setCompareId] = useState(compareInAddress);
  /** The language compared with goes into the address too, so the pair can be linked to. */
  const setCompare = (id: string) => {
    setCompareId(id);
    setInAddress('vs', LANGS.find((l) => STRINGS[l].packId === id) ?? '');
  };
  const [selected, setSelected] = useState('');
  const [saved] = useState(loadLocal);
  const [ownSex, setOwnSex] = useState<Sex>(saved.sex);
  // A link may ask for the standard chart as a man or a woman sees it; that never changes my own family.
  const [askedSex, setAskedSex] = useState<Sex | undefined>(sexInAddress);
  const [mode, setMode] = useState<Mode>(modeInAddress);
  // A family opened from a share link: shown as it is, and never mixed with my own.
  const [shared, setShared] = useState<Saved | null>(null);
  const [sharedMissing, setSharedMissing] = useState(false);
  const [ownLink, setOwnLink] = useState(false);
  const mineMode = !!shared || mode === 'mine';
  const canEdit = mineMode && !shared;
  const sex = (!mineMode && askedSex) || ownSex;
  const setSex = (next: Sex) => {
    setOwnSex(next);
    if (mineMode) return;
    setAskedSex(next);
    setInAddress('me', next === 'F' ? 'f' : '');
  };
  // A share link shows nothing until its family arrives, so the standard chart never flashes by.
  const sharedLoading = !!SHARE_ID && hasBackend && !shared && !sharedMissing;
  // My own family: it starts as just me, and relatives are added beside whoever is already there.
  const [ownEdits, setEdits] = useState<Edits>(saved.edits);
  const edits = shared ? shared.edits : ownEdits;
  useEffect(() => saveLocal({ mode, sex: ownSex, edits: ownEdits }), [mode, ownSex, ownEdits]);
  // Another tab of this browser changed my family: follow it, so no tab ever writes an old copy back.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== KEY || !e.newValue) return;
      try {
        const other = cleanSaved(JSON.parse(e.newValue));
        setEdits((mine) => (stable(mine) === stable(other.edits) ? mine : other.edits));
        setOwnSex(other.sex);
      } catch {
        // Not ours to read.
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  const t = STRINGS[lang];
  const pack = PACKS[t.packId];
  const compare = compareId && compareId !== pack.id ? PACKS[compareId] : undefined;

  const my = useMemo(() => (mineMode ? applyEdits(ME_ONLY, edits, ME) : STANDARD), [mineMode, edits]);
  const family = useMemo(() => withSex(my.family, shared ? shared.sex : sex), [my, sex, shared]);
  // The blocks the chart is arranged in: drawn by hand for the standard chart, by side of my family for my own.
  const blockOf = useMemo(() => {
    if (!mineMode) return chartSideOf;
    const blocks = sidesFor(family, ME);
    return (id: string) => blocks.get(id) ?? 'other';
  }, [mineMode, family]);
  const names = mineMode ? edits.names : undefined;
  // Whose eyes the chart is seen through. It opens on the middle of the chart; anyone can be picked.
  const [ego, setEgo] = useState(ME);
  // Taking people away can cut off whoever was looking; go back to the middle of the chart.
  useEffect(() => {
    if (!family.people.some((p) => p.id === ego)) setEgo(ME);
  }, [family, ego]);
  const mine = useMemo(() => labelAll(family, ego, pack), [family, ego, pack]);
  const theirs = useMemo(() => (compare ? labelAll(family, ego, compare) : undefined), [family, ego, compare]);
  const steps = selected ? relate(family, ego, selected) : null;
  const sides = useMemo(() => sidesFor(family, ego), [family, ego]);
  const sideOf = useMemo(() => (id: string) => sides.get(id) ?? 'other', [sides]);
  const usedSides = useMemo(() => new Set(sides.values()), [sides]);
  /** What the middle of the chart calls the person now looking: the name of the viewpoint. */
  const egoName = useMemo(() => (ego === ME ? '' : labelFor(family, ME, ego, pack).term), [family, ego, pack]);

  useEffect(() => {
    document.documentElement.lang = TAGS[lang];
    describePage(lang);
  }, [lang]);

  // Folded branches: the chart draws only who is left; the terms still come from the whole family.
  const [folded, setFolded] = useState<Set<string>>(() => new Set());
  const fold = useMemo(() => {
    const partner = family.couples.find((c) => c.includes(ego))?.find((id) => id !== ego);
    return folding(family, partner ? [ego, partner] : [ego]);
  }, [family, ego]);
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
  // For someone whose term depends on being older or younger than me (堂哥 or 堂弟), the two to choose from.
  const ageChoice = useMemo(() => {
    if (!canEdit || ego !== ME || !selected || selected === ME || !ownEdits.added.some((a) => a.id === selected)) return null;
    const termIf = (age: 'e' | 'y') => {
      const tried = applyEdits(ME_ONLY, { ...ownEdits, ages: { ...ownEdits.ages, [selected]: age } }, ME).family;
      return labelFor(withSex(tried, sex), ME, selected, pack).term;
    };
    const older = termIf('e');
    const younger = termIf('y');
    if (older === younger) return null;
    // A relative of my husband or wife is compared with them: I use the term they use.
    const first = relate(family, ME, selected)?.[0];
    const who = first && (first.rel === 'H' || first.rel === 'W') ? (mine.get(first.to)?.term ?? t.me) : t.me;
    return { e: older, y: younger, now: mine.get(selected)?.term, who };
  }, [canEdit, ego, selected, ownEdits, sex, pack, mine, family, t]);
  const setAge = (id: string, age: 'e' | 'y') => {
    setEdits((e) => ({ ...e, ages: { ...e.ages, [id]: age } }));
    setUndo(null);
  };

  // Signing in keeps my family in the cloud; it is saved a moment after each change.
  const [user, setUser] = useState<User | null>(null);
  const [cloud, setCloud] = useState<{ id: string; shareId: string | null } | null>(null);
  const [sync, setSync] = useState<Sync>('idle');
  const [signingIn, setSigningIn] = useState(false);
  // Until the browser's session has been looked up, the row offers neither signing in nor signing out.
  const [checking, setChecking] = useState(hasBackend && !SHARE_ID);
  const latest = useRef({ sex: ownSex, edits: ownEdits });
  latest.current = { sex: ownSex, edits: ownEdits };
  // `since` is what this device held when the page opened: when the cloud still matches it,
  // anything changed while the session was being looked up simply carries on and is saved.
  const adopt = async (u: User, since?: Edits) => {
    setUser(u);
    const { family: stored, problem } = await loadFamily();
    const mine: Saved = { mode: 'mine', ...latest.current };
    if (problem) return setSync('error');
    if (!stored) {
      const made = await createFamily(mine);
      setCloud(made);
      return setSync(made ? 'saved' : 'error');
    }
    // The database hands the keys back in its own order, so the two are compared key by key.
    const differs = stable(stored.saved.edits) !== stable(mine.edits) && !(since && stable(stored.saved.edits) === stable(since));
    if (isEdited(stored.saved.edits) && differs && (!isEdited(mine.edits) || window.confirm(t.account.useCloud))) {
      setEdits(stored.saved.edits);
      setOwnSex(stored.saved.sex);
      setEgo(ME);
      setSelected('');
    }
    setCloud(stored);
    // The view stays where it was: being signed in is no reason to leave the standard chart.
  };
  useEffect(() => {
    if (!hasBackend) return;
    if (SHARE_ID) {
      loadShared(SHARE_ID)
        .then((found) => (found ? setShared(found) : setSharedMissing(true)))
        .catch(() => setSharedMissing(true));
      // Whether the family shared is this account's own: there is nothing to copy then.
      currentUser()
        .then((u) => (u ? loadFamily() : null))
        .then((found) => setOwnLink(found?.family?.shareId === SHARE_ID))
        .catch(() => {});
      return;
    }
    currentUser()
      .then((u) => u && adopt(u, saved.edits))
      .catch(() => {})
      .finally(() => setChecking(false));
  }, []);
  // Signing in or out in another tab shows here when this one is looked at again.
  const signedIn = useRef(false);
  signedIn.current = !!user;
  useEffect(() => {
    if (!hasBackend || SHARE_ID) return;
    let busy = false;
    const check = async () => {
      if (busy || document.visibilityState !== 'visible') return;
      busy = true;
      try {
        const u = await currentUser();
        if (u && !signedIn.current) await adopt(u);
        else if (!u && signedIn.current) {
          setUser(null);
          setCloud(null);
          setSync('idle');
        }
      } finally {
        busy = false;
      }
    };
    window.addEventListener('focus', check);
    document.addEventListener('visibilitychange', check);
    return () => {
      window.removeEventListener('focus', check);
      document.removeEventListener('visibilitychange', check);
    };
  }, []);
  useEffect(() => {
    if (!user || !cloud) return;
    setSync('saving');
    const timer = setTimeout(async () => {
      setSync((await saveFamily(cloud.id, { mode: 'mine', sex: ownSex, edits: ownEdits })) ? 'saved' : 'error');
    }, 700);
    return () => clearTimeout(timer);
  }, [user, cloud, ownSex, ownEdits]);
  const share = async () => {
    if (!cloud?.shareId) return false;
    // The family opens in the language I am reading it in, whatever their phone is set to.
    const link = `${window.location.origin}/${lang}/?f=${cloud.shareId}${compare ? `&vs=${LANGS.find((l) => STRINGS[l].packId === compare.id)}` : ''}`;
    try {
      await navigator.clipboard.writeText(link);
      return true;
    } catch {
      window.prompt(t.account.share, link);
      return false;
    }
  };

  // Editing. Someone taken away can be put back until the next change.
  const [undo, setUndo] = useState<{ edits: Edits; name: string } | null>(null);
  const rename = (id: string, name: string) =>
    setEdits((e) => {
      const names = { ...e.names };
      if (name.trim()) names[id] = name.slice(0, NAME_MAX);
      else delete names[id];
      return { ...e, names };
    });
  const addBeside = (of: string, rel: AddRel) => {
    const id = nextId(edits);
    setEdits({ ...edits, added: [...edits.added, { id, of, rel }] });
    setUndo(null);
    // The selection stays where it is, so father, mother and the rest can be added one after another.
  };
  const remove = (id: string) => {
    setUndo({ edits, name: edits.names[id] || mine.get(id)?.term || '' });
    setEdits(removePerson(edits, id));
    setSelected('');
  };
  const resetAll = () => {
    if (!window.confirm(t.edit.resetConfirm)) return;
    setEdits(noEdits());
    setUndo(null);
    setEgo(ME);
    setSelected(ME);
  };
  const switchMode = (next: Mode) => {
    if (next === mode) return;
    // Each chart has its own address, so reloading stays put and Back goes back.
    if (modeInAddress() !== next) window.history.pushState(null, '', next === 'mine' ? '#mine' : window.location.pathname + window.location.search);
    setMode(next);
    setEgo(ME);
    setFolded(new Set());
    setFoldedUp(new Set());
    setUndo(null);
    setQuery('');
    // An empty family of my own opens on me, where the first relatives are added.
    setSelected(next === 'mine' && !isEdited(edits) ? ME : '');
  };

  const followAddress = useRef(switchMode);
  followAddress.current = switchMode;
  useEffect(() => {
    const onMove = () => {
      followAddress.current(modeInAddress());
      const asked = langInAddress();
      if (asked) setLangState(asked);
      setCompareId(compareInAddress());
      setAskedSex(sexInAddress());
    };
    window.addEventListener('popstate', onMove);
    window.addEventListener('hashchange', onMove);
    return () => {
      window.removeEventListener('popstate', onMove);
      window.removeEventListener('hashchange', onMove);
    };
  }, []);

  /** Look at the family as this person: every term is worked out again from where they stand. */
  const viewAs = (id: string) => {
    setEgo(id);
    // Which branches can fold depends on who is looking, so start from the whole chart.
    setFolded(new Set());
    setFoldedUp(new Set());
    setSelected('');
    setQuery('');
  };

  // Space the floating panel takes from the map, so a selected box is centred in what is left.
  const [narrow, setNarrow] = useState(() => window.matchMedia('(max-width: 720px)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 720px)');
    const on = () => setNarrow(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const [about, setAbout] = useState(false);
  // Copying a shared family into my own, around the person I am looking as.
  const [copying, setCopying] = useState(false);
  const [copyAll, setCopyAll] = useState(false);
  // My own family opened through its share link is not offered: copying it around someone else
  // would replace the family it was shared from. Signed out, the copy on this device tells.
  const sharedIsMine = !!shared && (ownLink || (stable(shared.edits) === stable(saved.edits) && shared.sex === saved.sex));
  const copies = useMemo(() => {
    if (!shared || !copying) return null;
    const named = (whole: Family, id: string) => ['exact', 'ambiguous', 'follow'].includes(labelFor(whole, ego, id, pack).status);
    const some = recentre(shared.edits, shared.sex, ego, named);
    const all = recentre(shared.edits, shared.sex, ego);
    return some && all ? { some, all } : null;
  }, [shared, copying, ego, pack]);
  const copyShared = () => {
    if (!copies) return;
    const made = copyAll ? copies.all : copies.some;
    // Saved first, then opened as my own family: the share link is left behind with its address.
    saveLocal({ mode: 'mine', sex: made.sex, edits: made.edits });
    window.location.assign(`/${lang}/#mine`);
  };
  const [settings, setSettings] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !about && setSelected('');
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [about]);

  // Search: any word for someone, in any of the systems, whatever language the page is in.
  const [query, setQuery] = useState('');
  const index = useMemo(() => searchIndex(family, ego, ALL_PACKS), [family, ego]);
  // The box shows each key at once; the looking-up follows when the browser has a moment.
  const asked = useDeferredValue(query);
  const hits = useMemo(() => {
    const direct = search(index, asked, 30);
    // Nothing by that name: try it as a chain, 老婆的爸爸 or wife's father.
    if (direct.length) return direct;
    const chained = searchChain(family, ego, ALL_PACKS, asked, 30);
    if (chained.length) return chained;
    // A chain built with the buttons may use a word no one is called by (配偶者, 형·오빠):
    // the people it ends at are found by walking the links themselves.
    const links = readChain(ALL_PACKS, asked, LINK_WORDS);
    if (!links || links.length < 2) return chained;
    const steps = trail(family, ego, links);
    return steps.length === links.length ? steps[steps.length - 1].map((id) => ({ id, matched: asked.trim(), rank: 0 })) : chained;
  }, [index, asked, family, ego]);
  // The same words worked out as a relationship, whether or not the chart draws the person.
  const readings = useMemo(() => {
    const links = readChain(ALL_PACKS, asked, LINK_WORDS);
    if (!links || (links.length < 2 && hits.length > 0)) return [];
    return work(pack, links, family.people.find((p) => p.id === ego)?.sex ?? 'M');
  }, [asked, hits, pack, family, ego]);
  // The people the words so far pass through on the chart, lit up as the relationship is built.
  const passed = useMemo(() => {
    const links = asked.trim() ? readChain(ALL_PACKS, asked, LINK_WORDS) : null;
    return links ? trail(family, ego, links).map((ids) => ids.filter((id) => !hidden.has(id))).filter((ids) => ids.length) : [];
  }, [asked, family, ego, hidden]);
  /** Builds the relationship up a word at a time, for those who would rather press than type. */
  const addWord = (word: string) =>
    setQuery((q) => {
      const said = chainParts(ALL_PACKS, q).join(pack.joiner);
      return said ? said + pack.joiner + word : word;
    });
  const dropWord = () =>
    setQuery((q) => {
      return chainParts(ALL_PACKS, q).slice(0, -1).join(pack.joiner);
    });
  // A word that leads nowhere new is switched off: my wife's husband is me again,
  // and pressing it over and over would only go round in circles.
  const deadEnds = useMemo(() => {
    const said = query.trim() ? readChain(ALL_PACKS, query, LINK_WORDS) : [];
    const out = new Set<string>();
    if (!said) return out;
    const egoSex = family.people.find((p) => p.id === ego)?.sex ?? 'M';
    // Where each chain ends up, as the links that get there most directly.
    const ends = (links: typeof said) => work(pack, links, egoSex).map((r) => r.links.join('.') + (r.age ?? '')).sort().join('|');
    const before = said.length ? ends(said.slice(0, -1)) : undefined;
    for (const [rel] of t.calc.links) {
      const found = work(pack, [...said, rel], egoSex);
      // Back to me, or straight back to where the last word started from (爸爸的另一半的另一半).
      if (found.every((r) => r.label.status === 'self') || ends([...said, rel]) === before) out.add(rel);
    }
    return out;
  }, [query, pack, family, ego, t]);
  const [searching, setSearching] = useState(false);
  const addReading = (r: Reading) => {
    const made = reach(ownEdits, r.links as AddRel[], r.age);
    if (!made) return;
    setEdits(made.edits);
    setUndo(null);
    setQuery('');
    select(made.id);
  };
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
  }, [sharedLoading]);
  const open = !!selected && !!steps;
  const pad = narrow
    ? { top: sideH + 16, bottom: open ? Math.round(window.innerHeight * 0.48) : 56 }
    : { left: open || query ? 404 : 0 };

  if (sharedLoading) {
    return (
      <div className="app loading" role="status">
        <p>{t.account.sharedLoading}</p>
      </div>
    );
  }

  return (
    <div className={`app${open ? ' panel-open' : ''}`}>
      <FamilyMap
        groups={groups}
        meId={ego}
        meText={t.me}
        pack={pack}
        compare={compare}
        mine={mine}
        theirs={theirs}
        selected={selected}
        trail={passed}
        wideTools={!lang.startsWith('zh')}
        onSelect={select}
        folds={folds}
        foldsUp={foldsUp}
        onFold={toggleFold}
        onFoldAll={(all) => {
          setFolded(new Set(all ? fold.all : []));
          // Folding everything leaves just the two of us; every level is folded, so each button opens one generation.
          setFoldedUp(new Set(all ? fold.countsUp.keys() : []));
        }}
        onFoldWithin={(within) => {
          const near = foldsWithin(family, ego, fold, within);
          setFolded(new Set(near.down));
          setFoldedUp(new Set(near.up));
        }}
        termLang={termLang}
        labels={t.map}
        sideNames={t.sides}
        blockOf={blockOf}
        names={names}
        sideOf={sideOf}
        pad={pad}
      />

      <div className="side">
        <header className="bar" ref={side}>
          <div className="bar-top">
            <h1>{t.title}</h1>
            <select className="lang" aria-label="Language" value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
              {LANGS.map((l) => (
                <option key={l} value={l} lang={TAGS[l]}>
                  {STRINGS[l].switchLabel}
                </option>
              ))}
            </select>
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
          {shared ? (
            <p className="viewpoint shared">
              <span>{t.account.sharedBanner}</span>
              <a className="linkish" href={`/${lang}/`}>
                {t.account.sharedChart}
              </a>
              <a className="linkish" href={`/${lang}/#mine`}>
                {t.account.sharedMine}
              </a>
            </p>
          ) : (
            <div className="seg mode" role="group">
              {(['chart', 'mine'] as Mode[]).map((m) => (
                <button key={m} className={mode === m ? 'on' : ''} aria-pressed={mode === m} onClick={() => switchMode(m)}>
                  {t.modes[m]}
                </button>
              ))}
            </div>
          )}
          {sharedMissing && <p className="viewpoint">{t.account.sharedMissing}</p>}
          {canEdit && hasBackend && (
            <AccountRow
              lang={lang}
              user={user}
              checking={checking && !user}
              sync={sync}
              canShare={!!cloud?.shareId}
              onSignIn={() => setSigningIn(true)}
              onSignOut={async () => {
                await signOut();
                // What is safely in the cloud does not stay behind in this browser for the next person.
                if (sync === 'saved') {
                  setEdits(noEdits());
                  setEgo(ME);
                  setSelected(ME);
                  setUndo(null);
                }
                setUser(null);
                setCloud(null);
                setSync('idle');
              }}
              onShare={share}
            />
          )}
          {ego !== ME && (
            <p className="viewpoint">
              <span>
                {t.viewing[0]}
                <b lang={termLang(pack)}>{egoName}</b>
                {t.viewing[1]}
              </span>
              <button className="linkish" onClick={() => viewAs(ME)}>
                {t.viewBack}
              </button>
              {shared && !sharedIsMine && (
                <button className="pill" onClick={() => { setCopyAll(false); setCopying(true); }}>
                  {t.account.copy.button}
                </button>
              )}
            </p>
          )}
          {undo && (
            <p className="viewpoint">
              <span>
                {t.edit.removed[0]}
                <b>{undo.name}</b>
                {t.edit.removed[1]}
              </span>
              <button
                className="linkish"
                onClick={() => {
                  setEdits(undo.edits);
                  setUndo(null);
                }}
              >
                {t.edit.undo}
              </button>
            </p>
          )}
          <div className={`controls${settings ? ' open' : ''}${ego !== ME || shared ? ' no-sex' : ''}`}>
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
              <select value={compare?.id ?? ''} onChange={(e) => setCompare(e.target.value)}>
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
            {canEdit && isEdited(edits) && (
              <button className="linkish reset" onClick={resetAll}>
                {t.edit.reset}
              </button>
            )}
          </div>
          <div className="search">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setSearching(true)}
              onBlur={() => setSearching(false)}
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
            {!query && !mineMode && (
              <button className="try" onClick={() => setQuery(t.tryWord)}>
                {t.tryShort}
              </button>
            )}
            {query && (
              <button className="clear" onClick={() => setQuery('')} aria-label={t.search.clear} title={t.search.clear}>
                ×
              </button>
            )}
          </div>
          {
            // Pressing keeps the typing place, so words can be pressed and typed in turn.
            // On a phone the row only shows while searching, to leave the chart its room.
            <div className={`links${searching || query ? ' open' : ''}${t.calc.links.length <= 8 ? ' wide' : ''}`} onMouseDown={(e) => e.preventDefault()}>
              {t.calc.links.map(([rel, word]) => (
                <button key={rel} disabled={deadEnds.has(rel)} onClick={() => addWord(word)}>
                  {word}
                </button>
              ))}
              <button className="back" onClick={dropWord} disabled={!query} aria-label={t.calc.undo} title={t.calc.undo}>
                ⌫
              </button>
            </div>
          }
        </header>

        {query.trim() && (
          <div className="results">
            {readings.map((r, i) => (
              <div className="reading" key={i}>
                <p className="said">
                  <b lang={termLang(pack)}>{r.label.term}</b>
                  {r.age && <em>{t.calc.age(r.age, r.label.status === 'follow')}</em>}
                  {r.path && r.path !== r.label.term && <span>{r.path}</span>}
                </p>
                {r.label.status === 'none' && <p className="note">{t.none}</p>}
                {r.label.status === 'follow' && <p className="note">{t.follow}</p>}
                {r.label.status === 'ambiguous' && <p className="note">{t.ambiguous}</p>}
                {r.label.status !== 'self' && (
                  <p className="back">
                    {t.theyCall}
                    <b lang={termLang(pack)}>{r.back.term}</b>
                  </p>
                )}
                {hits.length === 0 && r.label.status !== 'self' && (
                  <p className="note">
                    {t.calc.notDrawn}
                    {canEdit && ego === ME && (
                      <button className="linkish" onClick={() => addReading(r)}>
                        {t.calc.add}
                      </button>
                    )}
                  </p>
                )}
              </div>
            ))}
            {hits.length === 0 && readings.length === 0 && <p className="empty">{t.search.none}</p>}
            {hits.length > 0 && readings.length > 0 && <p className="heading">{t.calc.onChart}</p>}
            <ul>
              {hits.map((h) => {
                const term = mine.get(h.id)!.term;
                const path = spellOut(pack, relate(family, ego, h.id)!, sexOf(family, ego));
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
            <h2>{selected === ego ? t.me : spellOut(pack, steps!, sexOf(family, ego))}</h2>
            {canEdit && (
              <label className="nickname">
                {selected === ego ? t.edit.nicknameMine : t.edit.nicknameTheirs}
                <input
                  value={edits.names[selected] ?? ''}
                  maxLength={NAME_MAX}
                  placeholder={selected === ego ? '' : t.edit.nicknameHint}
                  onChange={(e) => rename(selected, e.target.value)}
                />
              </label>
            )}
            {ageChoice && (
              <div className="age-choice">
                <span>{t.edit.age(ageChoice.who)}</span>
                <div className="seg" role="group">
                  {(['e', 'y'] as const).map((age) => (
                    <button
                      key={age}
                      className={ageChoice.now === ageChoice[age] ? 'on' : ''}
                      aria-pressed={ageChoice.now === ageChoice[age]}
                      onClick={() => setAge(selected, age)}
                    >
                      {t.edit.ages[age]}
                      <b lang={termLang(pack)}>{ageChoice[age]}</b>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {canEdit && (
            <section className="editor">
              <p className="adds">
                <span>{selected === ego ? t.edit.addMine : t.edit.addTheirs}</span>
                {my.canAdd(selected).map((rel) => (
                  <button key={rel} onClick={() => addBeside(selected, rel)}>
                    {t.edit.rels[rel]}
                  </button>
                ))}
              </p>
              <p className="order-hint">{t.edit.orderHint}</p>
            </section>
            )}
            {selected === ego ? (
              !canEdit && <p className="path">{t.thisIsMe}</p>
            ) : (
              <>
                <Pair family={family} ego={ego} pack={pack} lang={lang} selected={selected} showName={!!compare} />
                {compare && <Pair family={family} ego={ego} pack={compare} lang={lang} selected={selected} showName />}
                <button className="view-as" onClick={() => viewAs(selected)}>
                  {t.viewAs}
                </button>
              </>
            )}
            {canEdit && selected !== ego && selected !== ME && (
              <button className="linkish remove" onClick={() => remove(selected)}>
                {t.edit.remove}
              </button>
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
            {shared ? (
              t.account.sharedIntro
            ) : mineMode ? (
              t.edit.intro
            ) : (
              <>
                {t.explain} {t.tryUncle[0]}
                <button className="linkish" onClick={() => setQuery(t.tryWord)}>
                  {t.tryUncle[1]}
                </button>
                {t.tryUncle[2]}
              </>
            )}
          </p>
        )}
      </div>

      <ul className="legend">
        {(['paternal', 'maternal', 'spouse', 'self', 'other'] as const).filter((side) => usedSides.has(side)).map((side) => (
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
      {copying && copies && (
        <div className="modal" onClick={(e) => e.target === e.currentTarget && setCopying(false)}>
          <article className="about copy" role="dialog" aria-modal="true" aria-label={t.account.copy.title}>
            <button className="close" onClick={() => setCopying(false)} aria-label={t.close} title={t.close}>
              ×
            </button>
            <h2>{t.account.copy.title}</h2>
            <p>{t.account.copy.body(Object.keys((copyAll ? copies.all : copies.some).ids).length - 1)}</p>
            {copies.some.dropped.length > 0 && (
              <label className="tick">
                <input type="checkbox" checked={copyAll} onChange={(e) => setCopyAll(e.target.checked)} />
                <span>{t.account.copy.all(copies.some.dropped.length)}</span>
              </label>
            )}
            {isEdited(saved.edits) && <p className="warn">{t.account.copy.replaces}</p>}
            <div className="row">
              <button className="linkish" onClick={() => setCopying(false)}>
                {t.account.copy.cancel}
              </button>
              <button className="submit" onClick={copyShared} autoFocus>
                {t.account.copy.go}
              </button>
            </div>
          </article>
        </div>
      )}
      {about && <About lang={lang} packs={ALL_PACKS} onClose={() => setAbout(false)} />}
      {signingIn && (
        <SignInDialog
          lang={lang}
          onClose={() => setSigningIn(false)}
          onDone={(u) => {
            setSigningIn(false);
            adopt(u);
          }}
        />
      )}
    </div>
  );
}

/** Both directions in one system: what I call them, what they call me. */
function Pair(props: { family: Family; ego: string; pack: Pack; lang: Lang; selected: string; showName: boolean }) {
  const { family, ego, pack, lang, selected, showName } = props;
  const t = STRINGS[lang];
  return (
    <section className="pair">
      {showName && <h3>{t.packNames[pack.id]}</h3>}
      <Direction title={t.iCall} pack={pack} lang={lang} result={labelFor(family, ego, selected, pack)} />
      <p className="relation">
        {t.iAmTheir}
        <b lang={termLang(pack)}>{spellOut(pack, relate(family, selected, ego)!, sexOf(family, selected))}</b>
      </p>
      <Direction title={t.theyCall} pack={pack} lang={lang} result={labelFor(family, selected, ego, pack)} />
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
      {result.plain && (
        <p className="hint" lang={TAGS[lang]}>
          {t.ranked(result.plain)}
        </p>
      )}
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
  const sep = pack.id.startsWith('zh') || pack.id === 'ja-JP' ? '、' : ', ';
  const rows: [string, string, boolean][] = [];
  if (rule.reading) rows.push([READ_AS[lang], rule.reading, true]);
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
