import { label, spellOut } from './engine.ts';
import { chainParts } from './join.ts';
import type { Age, Family, Label, Pack, Rel, Sex, Step } from './engine.ts';

// Working a term out from the relationship alone, said link by link:
// 爸爸的爸爸的妹妹的女兒 is 表姑 whether or not anyone like her is on a chart.
// The links are first reduced (哥哥的爸爸 is 爸爸; 爸爸的兒子 is me or a brother),
// then every reading left is looked up in the pack.

/** One link of a chain. `sp` is a husband or wife, whichever the person before can have. */
export type Link = 'f' | 'm' | 'eb' | 'yb' | 'ez' | 'yz' | 'b' | 'z' | 's' | 'd' | 'sp' | 'h' | 'w';
export const LINKS: Link[] = ['f', 'm', 'eb', 'yb', 'ez', 'yz', 's', 'd', 'sp'];

type Hop = { rel: Rel; age?: Age };
const MALE = 'FBSH';
const sexOf = (rel: Rel): Sex => (MALE.includes(rel) ? 'M' : 'F');
const flip = (age?: Age): Age | undefined => (age === 'e' ? 'y' : age === 'y' ? 'e' : undefined);
const codeOf = (path: Hop[]) => path.map((h) => (h.age ?? '') + h.rel).join('');

/** Every path the chain can mean, shortest reading of each. Empty when a link is impossible (a man's husband). */
function walk(links: Link[], egoSex: Sex): Hop[][] {
  let paths: Hop[][] = [[]];
  for (const link of links) {
    const next = new Map<string, Hop[]>();
    for (const path of paths) for (const p of step(path, link, egoSex)) next.set(codeOf(p), p);
    paths = [...next.values()];
    if (!paths.length) return [];
  }
  return paths;
}

function step(path: Hop[], link: Link, egoSex: Sex): Hop[][] {
  const last = path[path.length - 1];
  const before = path.slice(0, -1);
  const sexAt = (p: Hop[]) => (p.length ? sexOf(p[p.length - 1].rel) : egoSex);
  const here = sexAt(path);

  if (link === 'f' || link === 'm') {
    const rel: Rel = link === 'f' ? 'F' : 'M';
    // A brother's or sister's parent is the same parent.
    if (last && 'BZ'.includes(last.rel)) return step(before, link, egoSex);
    // A child's parent is the person we came from, or their husband or wife.
    if (last && 'SD'.includes(last.rel)) return sexAt(before) === sexOf(rel) ? [before] : step(before, 'sp', egoSex);
    return [[...path, { rel }]];
  }

  if (link === 'sp' || link === 'h' || link === 'w') {
    const rel: Rel = here === 'M' ? 'W' : 'H';
    if ((link === 'h' && rel !== 'H') || (link === 'w' && rel !== 'W')) return [];
    if (last && 'HW'.includes(last.rel)) return [before];
    if (last && 'FM'.includes(last.rel)) return [[...before, { rel: last.rel === 'F' ? 'M' : 'F' }]];
    return [[...path, { rel }]];
  }

  if (link === 's' || link === 'd') {
    const rel: Rel = link === 's' ? 'S' : 'D';
    // A husband's or wife's child is one's own.
    if (last && 'HW'.includes(last.rel)) return step(before, link, egoSex);
    // A parent's child is a brother or sister, or the person we came from.
    if (last && 'FM'.includes(last.rel)) {
      const sib: Rel = link === 's' ? 'B' : 'Z';
      const out: Hop[][] = [[...before, { rel: sib, age: 'e' }], [...before, { rel: sib, age: 'y' }]];
      return sexAt(before) === sexOf(rel) ? [before, ...out] : out;
    }
    return [[...path, { rel }]];
  }

  // Brothers and sisters.
  const rel: Rel = link === 'eb' || link === 'yb' || link === 'b' ? 'B' : 'Z';
  const age: Age | undefined = link === 'eb' || link === 'ez' ? 'e' : link === 'yb' || link === 'yz' ? 'y' : undefined;
  if (last && 'BZ'.includes(last.rel)) {
    // An elder brother's elder brother is an elder brother; otherwise it may be any of them, or the person we came from.
    if (age && last.age === age) return [[...before, { rel, age }]];
    const out: Hop[][] = [[...before, { rel, age: 'e' }], [...before, { rel, age: 'y' }]];
    return sexAt(before) === sexOf(rel) ? [before, ...out] : out;
  }
  // A child's brother or sister is another child of the same parent.
  if (last && 'SD'.includes(last.rel)) return [[...before, { rel: rel === 'B' ? 'S' : 'D', age: age && last.age === age ? age : undefined }]];
  return [[...path, { rel, age }]];
}

/** The same path seen from its far end: what the last person would say to get back to me. */
function backwards(path: Hop[], egoSex: Sex): { path: Hop[]; sex: Sex } {
  const sexes = [egoSex, ...path.map((h) => sexOf(h.rel))];
  const out: Hop[] = [];
  for (let i = path.length - 1; i >= 0; i--) {
    const h = path[i];
    const from = sexes[i];
    if ('FM'.includes(h.rel)) out.push({ rel: from === 'M' ? 'S' : 'D' });
    else if ('SD'.includes(h.rel)) out.push({ rel: from === 'M' ? 'F' : 'M' });
    else if ('BZ'.includes(h.rel)) out.push({ rel: from === 'M' ? 'B' : 'Z', age: flip(h.age) });
    else out.push({ rel: from === 'M' ? 'H' : 'W' });
  }
  // A cousin older than me sees someone younger: the engine reads a child step's age as "than the speaker".
  const told = path.find((h) => 'SD'.includes(h.rel) && h.age)?.age;
  if (told) for (const h of out) if ('SD'.includes(h.rel)) h.age = flip(told);
  return { path: out, sex: sexes[sexes.length - 1] };
}

const asSteps = (path: Hop[]): Step[] => path.map((h, i) => ({ ...h, to: `#${i}` }));

/** Looks a bare path up; a husband's or wife's relative without a term of its own takes theirs. */
function lookUp(pack: Pack, path: Hop[], egoSex: Sex): Label {
  const own = label(pack, asSteps(path), egoSex);
  if (own.status !== 'none' || path.length < 2 || !'HW'.includes(path[0].rel)) return own;
  const theirs = label(pack, asSteps(path.slice(1)), sexOf(path[0].rel));
  return theirs.status === 'exact' || theirs.status === 'ambiguous' ? { ...theirs, status: 'follow', code: own.code } : own;
}

export interface Reading {
  /** The reduced relationship, spelled out: 爸爸的哥哥的兒子. Empty for me myself. */
  path: string;
  /** Set when the term depends on it: this person is older or younger than me (than my husband or wife when `follow`). */
  age?: Age;
  label: Label;
  /** What they call me. */
  back: Label;
  /** The links that lead there from me, for adding the person to a family. */
  links: Link[];
}

const toLinks = (path: Hop[]): Link[] =>
  path.map((h) => {
    if (h.rel === 'F') return 'f';
    if (h.rel === 'M') return 'm';
    if (h.rel === 'S') return 's';
    if (h.rel === 'D') return 'd';
    if (h.rel === 'H' || h.rel === 'W') return 'sp';
    return ((h.age ?? 'e') + (h.rel === 'B' ? 'b' : 'z')) as Link;
  });

/**
 * What I call the person at the end of the chain, and what they call me.
 * Several readings when the words leave it open: 爸爸的兒子 is me, 哥哥 or 弟弟,
 * and a cousin is 堂哥 or 堂弟 by age.
 */
export function work(pack: Pack, links: Link[], egoSex: Sex, limit = 8): Reading[] {
  const out: Reading[] = [];
  const seen = new Set<string>();
  for (const path of walk(links, egoSex)) {
    // What can still be open is whether that branch of the family is older or younger than me.
    const open = path.some((h) => 'SD'.includes(h.rel) && !h.age);
    const ages: (Age | undefined)[] = open ? ['e', 'y'] : [undefined];
    const made = ages.map((age) => {
      const filled = age ? path.map((h) => ('SD'.includes(h.rel) && !h.age ? { ...h, age } : h)) : path;
      const back = backwards(filled, egoSex);
      return { age, filled, label: lookUp(pack, filled, egoSex), back: lookUp(pack, back.path, back.sex) };
    });
    // When the age changes nothing, one reading says it all.
    const same = made.length > 1 && made.every((m) => m.label.term === made[0].label.term && m.back.term === made[0].back.term);
    for (const m of same ? [{ ...made[0], age: undefined, filled: path }] : made) {
      const key = `${m.label.term}|${m.back.term}|${m.age ?? ''}|${codeOf(path)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ path: spellOut(pack, asSteps(path), egoSex), age: m.age, label: m.label, back: m.back, links: toLinks(m.filled) });
    }
  }
  return out.slice(0, limit);
}

const norm = (s: string) => s.trim().toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ');

/** The words each pack has for a single link, for reading a typed chain. */
function vocabulary(packs: Pack[]): Map<string, Link> {
  const words = new Map<string, Link>();
  const hops: [Link, Hop, Sex][] = [
    ['f', { rel: 'F' }, 'M'], ['m', { rel: 'M' }, 'M'], ['s', { rel: 'S' }, 'M'], ['d', { rel: 'D' }, 'M'],
    // Plain "brother" first, so that English keeps it open and only "older brother" says the age.
    ['b', { rel: 'B' }, 'M'], ['z', { rel: 'Z' }, 'M'],
    ['eb', { rel: 'B', age: 'e' }, 'M'], ['yb', { rel: 'B', age: 'y' }, 'M'], ['ez', { rel: 'Z', age: 'e' }, 'M'], ['yz', { rel: 'Z', age: 'y' }, 'M'],
    ['h', { rel: 'H' }, 'F'], ['w', { rel: 'W' }, 'M'],
    // Where the word depends on who is speaking (Korean 형 and 오빠), a woman's words are known too.
    ['eb', { rel: 'B', age: 'e' }, 'F'], ['yb', { rel: 'B', age: 'y' }, 'F'], ['ez', { rel: 'Z', age: 'e' }, 'F'], ['yz', { rel: 'Z', age: 'y' }, 'F'],
    ['f', { rel: 'F' }, 'F'], ['m', { rel: 'M' }, 'F'], ['s', { rel: 'S' }, 'F'], ['d', { rel: 'D' }, 'F'],
  ];
  for (const pack of packs) {
    for (const [link, hop, sex] of hops) {
      const l = label(pack, asSteps([hop]), sex);
      const add = (w?: string) => {
        if (w && !words.has(norm(w))) words.set(norm(w), link);
      };
      add(pack.words[(hop.age ?? '') + hop.rel]);
      if (l.status !== 'exact') continue;
      add(l.term);
      for (const r of l.rules) [r.reading, r.formal, ...(r.address ?? []), ...(r.variants ?? [])].forEach(add);
    }
  }
  return words;
}

const vocab = new WeakMap<Pack[], Map<string, Link>>();

/** Reads 老婆的爸爸 or wife's father into links; null when a word is not a link. `extra` adds words such as 另一半. */
export function readChain(packs: Pack[], text: string, extra: Record<string, Link> = {}): Link[] | null {
  let words = vocab.get(packs);
  if (!words) vocab.set(packs, (words = vocabulary(packs)));
  const parts = chainParts(packs, norm(text));
  if (!parts.length) return null;
  const out: Link[] = [];
  for (const part of parts) {
    const link = extra[part] ?? words.get(part);
    if (!link) return null;
    out.push(link);
  }
  return out;
}

/**
 * The people on a chart that a chain passes through, link by link: for 爸爸的哥哥的兒子,
 * my father, then his elder brothers, then their sons. A chart draws one aunt where a
 * family may have several, so a link for a sister of the other age still finds her.
 * The list stops at the first link nobody on the chart answers to.
 */
export function trail(family: Family, egoId: string, links: Link[]): string[][] {
  const byId = new Map(family.people.map((p) => [p.id, p]));
  const out: string[][] = [];
  let at = [egoId];
  for (const link of links) {
    const exact: string[] = [];
    const loose: string[] = [];
    const add = (list: string[], id: string) => {
      if (!list.includes(id)) list.push(id);
    };
    for (const from of at) {
      const me = byId.get(from);
      if (!me) continue;
      if (link === 'f' || link === 'm') {
        for (const p of me.parents ?? []) if (byId.get(p)?.sex === (link === 'f' ? 'M' : 'F')) add(exact, p);
      } else if (link === 's' || link === 'd') {
        for (const p of family.people) if (p.parents?.includes(from) && p.sex === (link === 's' ? 'M' : 'F')) add(exact, p.id);
      } else if (link === 'sp' || link === 'h' || link === 'w') {
        for (const [a, b] of family.couples) {
          const other = a === from ? b : b === from ? a : undefined;
          const sex = other && byId.get(other)?.sex;
          if (other && sex && (link === 'sp' || sex === (link === 'h' ? 'M' : 'F'))) add(exact, other);
        }
      } else {
        const sex = link.endsWith('b') ? 'M' : 'F';
        const age = link.length === 2 ? link[0] : undefined;
        for (const p of family.people) {
          if (p.id === from || p.sex !== sex || !p.parents?.some((q) => me.parents?.includes(q))) continue;
          const known = p.birth !== undefined && me.birth !== undefined && p.birth !== me.birth;
          const theirs = known ? (p.birth! < me.birth! ? 'e' : 'y') : undefined;
          add(!age || !theirs || theirs === age ? exact : loose, p.id);
        }
      }
    }
    const found = exact.length ? exact : loose;
    if (!found.length) break;
    out.push(found);
    at = found;
  }
  return out;
}
