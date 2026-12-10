import type { Pack } from './engine.ts';

// Where a relationship said link by link is cut: 爸爸的哥哥, wife's father, 母の弟, 아내의 아버지.
// Each language joins its words its own way, and a typed query may be in any of them.

const made = new WeakMap<Pack[], RegExp>();

/** A pattern matching any of these packs' joiners, with the spaces around them. */
export function joinerOf(packs: Pack[]): RegExp {
  let re = made.get(packs);
  if (!re) {
    const each = [...new Set(packs.map((p) => p.joiner.trim()).filter(Boolean))].map((j) => {
      const safe = j.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      // A joiner written in Latin letters ('s) only counts at the end of a word.
      return /^[\x00-\x7f]+$/.test(j) ? `${safe}(?:\\s+|$)` : `\\s*${safe}\\s*`;
    });
    made.set(packs, (re = new RegExp(each.join('|'))));
  }
  return re;
}

/** The links of a chain as typed, in order. */
export function chainParts(packs: Pack[], text: string): string[] {
  return text.split(joinerOf(packs)).map((p) => p.trim()).filter(Boolean);
}
