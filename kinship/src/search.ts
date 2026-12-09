import { labelAll, relate, spellOut } from './engine.ts';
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
      for (const r of l.rules) [r.term, r.formal, ...(r.address ?? []), ...(r.variants ?? [])].forEach(add);
      const steps = relate(family, egoId, id);
      if (steps) add(spellOut(pack, steps));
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
