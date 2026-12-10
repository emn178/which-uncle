import { label, labelAll, relate, spellOut } from './engine.ts';
import { chainParts } from './join.ts';
import type { Family, Pack } from './engine.ts';

// Finding people on the chart by a word for them: any term, spoken form, written form
// or variant in any of the given systems, or the spelled-out relationship
// (媽媽的弟弟, mother's younger brother).

export interface SearchEntry {
  id: string;
  /** Every searchable name, normalised, with the text to show for it. */
  names: { key: string; text: string }[];
}

export interface SearchHit {
  id: string;
  /** The name that matched, as written in the data. */
  matched: string;
  /** 0: the whole name, 1: its beginning, 2: somewhere inside. */
  rank: number;
}

const norm = (s: string) => s.trim().toLowerCase().replace(/[-‐‑’']/g, (c) => (c === '’' || c === "'" ? "'" : ' ')).replace(/\s+/g, ' ');

export function searchIndex(family: Family, egoId: string, packs: Pack[]): SearchEntry[] {
  const out = new Map<string, Map<string, string>>();
  for (const pack of packs) {
    for (const [id, l] of labelAll(family, egoId, pack)) {
      if (l.status === 'self' || l.status === 'unrelated') continue;
      const names = out.get(id) ?? new Map<string, string>();
      out.set(id, names);
      const add = (text?: string) => {
        if (text && !names.has(norm(text))) names.set(norm(text), text);
      };
      // 堂伯／堂叔 and "a / b" hold several words.
      for (const part of l.term.split(/／| \/ /)) add(part);
      add(l.term);
      for (const r of l.rules) [r.term, r.reading, r.formal, ...(r.address ?? []), ...(r.variants ?? [])].forEach(add);
      const steps = relate(family, egoId, id);
      if (steps) {
        // Said either way round, so 어머니의 오빠 and the neutral wording both find the person.
        add(spellOut(pack, steps, family.people.find((p) => p.id === egoId)?.sex));
        add(spellOut(pack, steps));
      }
    }
  }
  return [...out].map(([id, names]) => ({ id, names: [...names].map(([key, text]) => ({ key, text })) }));
}

export function search(index: SearchEntry[], query: string, limit = 20): SearchHit[] {
  const q = norm(query);
  if (!q) return [];
  const hits: SearchHit[] = [];
  for (const entry of index) {
    let best: SearchHit | undefined;
    for (const n of entry.names) {
      const at = n.key.indexOf(q);
      if (at < 0) continue;
      const rank = n.key === q ? 0 : at === 0 ? 1 : 2;
      if (!best || rank < best.rank) best = { id: entry.id, matched: n.text, rank };
    }
    if (best) hits.push(best);
  }
  // Stable: within a rank people stay in chart order.
  return hits.sort((a, b) => a.rank - b.rank).slice(0, limit);
}

// Working out what one person calls everybody takes a moment, and a chain asks again
// with every key pressed; each family remembers the answers it has given.
const linkCache = new WeakMap<Family, Map<string, { own: Map<string, string[]>; loose: { get(word: string): string[] | undefined }; either: Map<string, string[]> }>>();

function linksFrom(family: Family, from: string, packs: Pack[]) {
  const key = `${from}|${packs.map((p) => p.id).join(',')}`;
  const cache = linkCache.get(family) ?? new Map();
  linkCache.set(family, cache);
  const had = cache.get(key);
  if (had) return had;
  const put = (map: Map<string, string[]>, word: string, id: string) => {
    const k = norm(word);
    const ids = map.get(k) ?? [];
    if (!ids.includes(id)) map.set(k, [...ids, id]);
  };
  // The word for the relationship itself comes first: a wife also says 爸爸 to her
  // husband's father, but 老婆的爸爸 means her own.
  const own = new Map<string, string[]>();
  for (const pack of packs) {
    for (const [id, l] of labelAll(family, from, pack)) {
      if (l.status === 'self' || l.status === 'unrelated') continue;
      for (const w of [l.term, ...l.term.split(/／| \/ /)]) put(own, w, id);
    }
  }
  // A link has to be the whole word, or 哥 would lead to every 表哥 and 堂哥.
  // Only looked at when no relationship goes by that word, so it is built when first needed.
  let all: Map<string, string[]> | undefined;
  const loose = {
    get(word: string) {
      if (!all) {
        all = new Map();
        for (const entry of searchIndex(family, from, packs)) for (const n of entry.names) put(all, n.key, entry.id);
      }
      return all.get(word);
    },
  };
  // 爸爸的妹妹 when the chart's aunt happens to be his elder sister: the chart draws one
  // of each, so a brother or sister also answers to the word for the other age.
  const either = new Map<string, string[]>();
  const sex = family.people.find((p) => p.id === from)?.sex ?? 'M';
  for (const p of family.people) {
    const steps = relate(family, from, p.id);
    if (steps?.length !== 1 || !steps[0].age || (steps[0].rel !== 'B' && steps[0].rel !== 'Z')) continue;
    const flipped = [{ ...steps[0], age: steps[0].age === 'e' ? 'y' : 'e', rank: undefined, alike: undefined }] as typeof steps;
    for (const pack of packs) {
      const l = label(pack, flipped, sex);
      for (const w of [l.term, ...l.rules.flatMap((r) => [...(r.address ?? []), ...(r.variants ?? [])])]) put(either, w, p.id);
    }
  }
  const made = { own, loose, either };
  cache.set(key, made);
  return made;
}

/**
 * A relationship said link by link: 老婆的爸爸, 爸爸的哥哥的兒子, wife's father.
 * Each word is looked up from the person the words before it led to, so it works
 * for anything the chart holds, whether or not the whole phrase is a stock one.
 * Returns the people it ends on; empty when the query is one word or a link is not found.
 */
export function searchChain(family: Family, egoId: string, packs: Pack[], query: string, limit = 20): SearchHit[] {
  const parts = chainParts(packs, norm(query));
  if (parts.length < 2) return [];
  let at = [egoId];
  for (const part of parts) {
    const next: string[] = [];
    for (const from of at) {
      const { own, loose, either } = linksFrom(family, from, packs);
      // Her own sister of the other age comes before an in-law she merely addresses as 姊姊.
      const found = own.get(part) ?? either.get(part) ?? loose.get(part) ?? [];
      for (const id of found) if (!next.includes(id)) next.push(id);
    }
    if (!next.length) return [];
    at = next.slice(0, 12);
  }
  return at.filter((id) => id !== egoId).slice(0, limit).map((id) => ({ id, matched: query.trim(), rank: 0 }));
}
