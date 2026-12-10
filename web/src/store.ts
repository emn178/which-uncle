import { cleanEdits, noEdits } from '../../kinship/src/my-family.ts';
import type { Edits } from '../../kinship/src/my-family.ts';
import type { Sex } from '../../kinship/src/engine.ts';

// What makes the chart one's own family. Kept in this browser; signing in will
// keep the same thing in the cloud.

/** The standard chart for looking terms up, or a family of one's own built up from me. */
export type Mode = 'chart' | 'mine';

export interface Saved {
  mode: Mode;
  sex: Sex;
  edits: Edits;
}

export const KEY = 'which-uncle:family:v2';

export function cleanSaved(raw: unknown): Saved {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return { mode: r.mode === 'mine' ? 'mine' : 'chart', sex: r.sex === 'F' ? 'F' : 'M', edits: cleanEdits(r.edits) };
}

export function loadLocal(): Saved {
  try {
    return cleanSaved(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
  } catch {
    return { mode: 'chart', sex: 'M', edits: noEdits() };
  }
}

export function saveLocal(saved: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify(saved));
  } catch {
    // Private windows may refuse storage; the chart still works for this visit.
  }
}
