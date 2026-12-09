import type { Family } from './engine.ts';

// Folding branches of the chart, in two directions.
// Down: folding someone hides their descendants (and the people who married those
// descendants), except the direct line that leads to me and to my spouse: folding
// 爺爺 hides my uncles' families but keeps 爸爸 and me.
// Up: folding above someone on the direct line hides their ancestors and everyone
// who branches off those ancestors: folding above my spouse hides the in-laws.

export interface Folds {
  /** Everyone hidden by the current set of folded people. */
  hidden: Set<string>;
  /** For each person who can be folded: how many people folding them hides. */
  counts: Map<string, number>;
}

export function folding(family: Family, keep: string[]) {
  const byId = new Map(family.people.map((p) => [p.id, p]));
  const realParents = (id: string) => (byId.get(id)?.parents ?? []).filter((p) => byId.has(p));
  const partners = new Map<string, string[]>();
  for (const [a, b] of family.couples) {
    partners.set(a, [...(partners.get(a) ?? []), b]);
    partners.set(b, [...(partners.get(b) ?? []), a]);
  }

  // The direct line: the kept people and all their ancestors.
  const line = new Set<string>();
  const climb = (id: string) => {
    if (line.has(id) || !byId.has(id)) return;
    line.add(id);
    realParents(id).forEach(climb);
  };
  keep.forEach(climb);

  const hiddenBy = (folded: Set<string>, foldedUp: Set<string> = new Set()): Set<string> => {
    const hidden = new Set<string>();
    // Folding above someone takes all their ancestors; the loop below then takes the side branches.
    const rise = (id: string) => {
      for (const q of realParents(id)) {
        if (!hidden.has(q)) {
          hidden.add(q);
          rise(q);
        }
      }
    };
    foldedUp.forEach(rise);
    let changed = true;
    while (changed) {
      changed = false;
      for (const p of family.people) {
        if (hidden.has(p.id) || line.has(p.id)) continue;
        const parents = realParents(p.id);
        const gone = parents.length
          ? parents.some((q) => folded.has(q) || hidden.has(q))
          : // Someone who married in goes with their partner.
            (partners.get(p.id) ?? []).some((q) => hidden.has(q));
        if (gone) {
          hidden.add(p.id);
          changed = true;
        }
      }
    }
    return hidden;
  };

  // A couple's fold button sits on the parent listed first.
  const keys = new Set<string>();
  for (const p of family.people) {
    const first = realParents(p.id)[0];
    if (first) keys.add(first);
  }
  const counts = new Map<string, number>();
  for (const key of keys) {
    const n = hiddenBy(new Set([key])).size;
    if (n > 0) counts.set(key, n);
  }

  // Folding above is offered on the direct line, for anyone whose parents are on the chart.
  const countsUp = new Map<string, number>();
  for (const id of line) {
    if (realParents(id).length) countsUp.set(id, hiddenBy(new Set(), new Set([id])).size);
  }

  /** The people whose folds hide this person, so they can be opened to reveal them. */
  const coveredBy = (id: string): string[] => {
    const out = new Set<string>();
    const walk = (x: string, seen: Set<string>) => {
      if (seen.has(x)) return;
      seen.add(x);
      for (const q of realParents(x)) {
        out.add(q);
        walk(q, seen);
      }
      if (!realParents(x).length) for (const q of partners.get(x) ?? []) walk(q, seen);
    };
    walk(id, new Set());
    return [...out];
  };

  return {
    counts,
    countsUp,
    all: [...counts.keys()],
    hidden: hiddenBy,
    coveredBy,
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
