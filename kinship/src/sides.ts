import { relate } from './engine.ts';
import type { Family } from './engine.ts';

/** Which part of the family someone belongs to, seen from one person. */
export type Side = 'self' | 'paternal' | 'maternal' | 'spouse' | 'other';

const UP_OR_ACROSS = new Set(['F', 'M', 'B', 'Z']);

/**
 * Everyone's side as `egoId` sees it. The first step decides: through my father,
 * through my mother, or through my husband or wife. My siblings, my descendants
 * and the people they married are my own family. The relatives of someone who
 * married in further away (my son's wife's parents) are `other`.
 */
export function sidesFor(family: Family, egoId: string): Map<string, Side> {
  const out = new Map<string, Side>();
  for (const p of family.people) {
    const steps = relate(family, egoId, p.id);
    let side: Side = 'self';
    if (!steps) side = 'other';
    else if (steps.length) {
      const first = steps[0].rel;
      if (first === 'F') side = 'paternal';
      else if (first === 'M') side = 'maternal';
      // My husband or wife is my own family; their relatives are the spouse's side.
      else if (first === 'H' || first === 'W') side = steps.length === 1 ? 'self' : 'spouse';
      else {
        const married = steps.findIndex((s) => s.rel === 'H' || s.rel === 'W');
        if (married >= 0 && steps.slice(married + 1).some((s) => UP_OR_ACROSS.has(s.rel))) side = 'other';
      }
    }
    out.set(p.id, side);
  }
  return out;
}
