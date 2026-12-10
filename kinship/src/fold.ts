import { relate } from './engine.ts';
import type { Family } from './engine.ts';

// Folding branches of the chart, in two directions.
// The chart shows whoever can be reached from the people it is centred on (`keep`):
//   up    to the parents of someone on the way up, or of someone who married in;
//   down  to someone's children;
//   across to a husband or wife.
// Folding below a couple stops the walk down to their children; folding above a
// person stops the walk up to their parents. So folding 爺爺 hides my uncles'
// families but keeps 爸爸 and me, and folding above my spouse hides the in-laws.

export function folding(family: Family, keep: string[]) {
  const byId = new Map(family.people.map((p) => [p.id, p]));
  const realParents = (id: string) => (byId.get(id)?.parents ?? []).filter((p) => byId.has(p));
  const partners = new Map<string, string[]>();
  for (const [a, b] of family.couples) {
    if (!byId.has(a) || !byId.has(b)) continue;
    partners.set(a, [...(partners.get(a) ?? []), b]);
    partners.set(b, [...(partners.get(b) ?? []), a]);
  }
  const childrenOf = new Map<string, string[]>();
  for (const p of family.people) {
    for (const q of realParents(p.id)) childrenOf.set(q, [...(childrenOf.get(q) ?? []), p.id]);
  }
  // Brothers and sisters whose parents are not on the chart share a stand-in parent id; they stand together.
  const standIn = new Map<string, string[]>();
  for (const p of family.people) {
    for (const q of p.parents ?? []) if (!byId.has(q)) standIn.set(q, [...(standIn.get(q) ?? []), p.id]);
  }
  const besideOf = (id: string) => (byId.get(id)?.parents ?? []).flatMap((q) => standIn.get(q) ?? []).filter((x) => x !== id);
  /** A couple's fold button sits on the parent listed first. */
  const keyOf = (child: string) => realParents(child)[0];

  // With nothing folded: who is reached on the way up or by marriage (their parents
  // can be shown), and who only as somebody's child.
  const climbs = new Set<string>();
  {
    const seen = new Set<string>(keep.filter((id) => byId.has(id)));
    seen.forEach((id) => climbs.add(id));
    const queue = [...seen];
    const reach = (id: string, up: boolean) => {
      if (seen.has(id)) return;
      seen.add(id);
      if (up) climbs.add(id);
      queue.push(id);
    };
    while (queue.length) {
      const id = queue.shift()!;
      if (climbs.has(id)) realParents(id).forEach((q) => reach(q, true));
      (childrenOf.get(id) ?? []).forEach((c) => reach(c, false));
      (partners.get(id) ?? []).forEach((q) => reach(q, true));
      besideOf(id).forEach((q) => reach(q, true));
    }
  }

  const shown = (folded: Set<string>, foldedUp: Set<string>): Set<string> => {
    const seen = new Set<string>(keep.filter((id) => byId.has(id)));
    const queue = [...seen];
    const reach = (id: string) => {
      if (seen.has(id)) return;
      seen.add(id);
      queue.push(id);
    };
    while (queue.length) {
      const id = queue.shift()!;
      if (climbs.has(id) && !foldedUp.has(id)) realParents(id).forEach(reach);
      for (const c of childrenOf.get(id) ?? []) if (!folded.has(keyOf(c))) reach(c);
      (partners.get(id) ?? []).forEach(reach);
      besideOf(id).forEach(reach);
    }
    return seen;
  };

  const hiddenBy = (folded: Set<string>, foldedUp: Set<string> = new Set()): Set<string> => {
    const seen = shown(folded, foldedUp);
    return new Set(family.people.map((p) => p.id).filter((id) => !seen.has(id)));
  };
  // Anyone the chart cannot reach at all stays out of the counts.
  const never = hiddenBy(new Set()).size;

  /** For each person whose branch can be folded: how many people that hides. */
  const counts = new Map<string, number>();
  for (const p of family.people) {
    const key = keyOf(p.id);
    if (!key || counts.has(key)) continue;
    const n = hiddenBy(new Set([key])).size - never;
    if (n > 0) counts.set(key, n);
  }

  /** For each person whose elders can be folded away: how many people that hides. */
  const countsUp = new Map<string, number>();
  for (const id of climbs) {
    if (!realParents(id).length) continue;
    const n = hiddenBy(new Set(), new Set([id])).size - never;
    if (n > 0) countsUp.set(id, n);
  }

  return {
    counts,
    countsUp,
    all: [...counts.keys()],
    hidden: hiddenBy,
    /** The family with the hidden people removed. */
    visible(folded: Set<string>, foldedUp: Set<string> = new Set()): Family {
      const hidden = hiddenBy(folded, foldedUp);
      return {
        people: family.people.filter((p) => !hidden.has(p.id)),
        couples: family.couples.filter(([a, b]) => !hidden.has(a) && !hidden.has(b)),
      };
    },
  };
}

/**
 * How many steps of kinship away everyone is, the way civil law counts 親等:
 * a parent or child is one step, a brother or sister two (up to the parents and down again),
 * and a husband or wife none, so in-laws count as their own relative does.
 */
export function degrees(family: Family, egoId: string): Map<string, number> {
  const out = new Map<string, number>();
  for (const p of family.people) {
    const steps = relate(family, egoId, p.id);
    if (!steps) continue;
    out.set(p.id, steps.reduce((n, s) => n + (s.rel === 'H' || s.rel === 'W' ? 0 : s.rel === 'B' || s.rel === 'Z' ? 2 : 1), 0));
  }
  return out;
}

/**
 * The folds that leave the chart showing relatives within `within` steps:
 * every fold that hides nobody that close. Someone further away stays when
 * they stand between two close relatives.
 */
export function foldsWithin(family: Family, egoId: string, fold: ReturnType<typeof folding>, within: number) {
  const degree = degrees(family, egoId);
  const near = (id: string) => (degree.get(id) ?? Infinity) <= within;
  const far = (hidden: Set<string>) => ![...hidden].some(near);
  return {
    down: [...fold.counts.keys()].filter((id) => far(fold.hidden(new Set([id])))),
    up: [...fold.countsUp.keys()].filter((id) => far(fold.hidden(new Set(), new Set([id])))),
  };
}
