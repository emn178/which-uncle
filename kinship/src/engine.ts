// Kinship engine: turns "who is this person to me?" into a kin-type path
// (KinBank-style notation such as FeB = father's elder brother) and looks the
// path up in a kinship-system pack. No dependencies; runs in the browser and in Node.

export type Sex = 'M' | 'F';

export interface Person {
  id: string;
  name?: string;
  sex: Sex;
  /** Anything sortable where smaller = born earlier (a year is enough). */
  birth?: number;
  /**
   * Ids of this person's parents (0, 1 or 2). An id with no matching person is
   * a placeholder: it links siblings whose parents are not in the family.
   */
  parents?: string[];
}

export interface Family {
  people: Person[];
  /** Married or partnered pairs. */
  couples: [string, string][];
  /**
   * True for a real family, where brothers and sisters are told apart by birth order
   * (大伯, 二伯). A reference chart leaves it off and shows the plain terms.
   */
  ranked?: boolean;
}

/** F father, M mother, B brother, Z sister, S son, D daughter, H husband, W wife. */
export type Rel = 'F' | 'M' | 'B' | 'Z' | 'S' | 'D' | 'H' | 'W';
export type Age = 'e' | 'y';

export interface Step {
  rel: Rel;
  /**
   * For B/Z: elder/younger than the previous person on the path.
   * For S/D: older/younger than ego (this is what cousin terms depend on).
   * Undefined when a birth value is missing or equal.
   */
  age?: Age;
  /** Id of the person this step arrives at. */
  to: string;
  /**
   * For B/Z, when every birth value involved is known: where this person comes among
   * the brothers (or sisters) of the family, eldest = 1. The previous person on the
   * path is counted when of the same sex: father, third of four brothers, has a 四叔.
   */
  rank?: number;
  /** For B/Z: how many brothers (or sisters) the previous person has, and how many on this side of them in age. */
  alike?: { all: number; sameAge: number };
}

export interface Rule {
  /**
   * Kin-type pattern. Concrete letters F M B Z S D H W, or classes
   * P (parent), G (sibling), C (child), E (spouse). An e/y prefix on a
   * sibling or child token requires that age relation.
   */
  kin: string;
  /** Only applies when the speaker has this sex. */
  ego?: Sex;
  /** Main label shown on the tree: the everyday word for the relationship. */
  term: string;
  /** What you say to the person's face, when it differs from `term`. */
  address?: string[];
  /** True when the convention is to use the person's name, not a kin term. */
  byName?: boolean;
  /** How `term` is read aloud, where the writing does not say: 伯父 and 叔父 are both おじ. */
  reading?: string;
  /** Formal or written form, when different from `term`. */
  formal?: string;
  /** Other accepted forms. */
  variants?: string[];
  note?: string;
  /**
   * Set when brothers or sisters who share this term are told apart by birth order:
   * the word the order goes in front of, e.g. 伯 for 大伯, 二伯.
   */
  ranked?: string;
  /** Source keys, resolved by sources.ts. */
  sources?: string[];
  /**
   * high: two or more independent sources agree, including a dictionary.
   * medium: one good source, or usage varies. low: a single weak source.
   * Absent: not yet source-checked.
   */
  confidence?: 'high' | 'medium' | 'low';
}

export interface Pack {
  id: string;
  name: string;
  rules: Rule[];
  /** Words for spelling out a path no rule covers, keyed by Rel or age+Rel (eB). */
  words: Record<string, string>;
  /**
   * Words that depend on whose relative it is, keyed like `words`: Korean says 형 for a
   * man's elder brother and 오빠 for a woman's. Used where that person's sex is known.
   */
  wordsFrom?: Partial<Record<Sex, Record<string, string>>>;
  /** Words for first, second, third … in front of a ranked term. Without them nothing is ranked. */
  ordinals?: string[];
  /** Joins the words, e.g. "'s " or "的". */
  joiner: string;
  selfTerm: string;
}

export interface Label {
  /**
   * exact: one rule applies. ambiguous: a birth value is missing, so several
   * age-specific rules could apply. none: no established term; `term` is a
   * spelled-out description. self: the speaker. unrelated: no path.
   * follow: no term of its own for a spouse's relative, so the spouse's term
   * is used (the convention in both systems covered so far).
   */
  status: 'exact' | 'ambiguous' | 'follow' | 'none' | 'self' | 'unrelated';
  code: string;
  term: string;
  rules: Rule[];
  /** The term without the birth order, when `term` carries one (大伯 for 伯父). */
  plain?: string;
}

const SPOUSE_COST = 1.25; // prefer blood paths of the same length

interface Index {
  byId: Map<string, Person>;
  children: Map<string, string[]>;
  spouses: Map<string, string[]>;
}

function push(map: Map<string, string[]>, key: string, value: string) {
  const list = map.get(key);
  if (list) {
    if (!list.includes(value)) list.push(value);
  } else {
    map.set(key, [value]);
  }
}

function buildIndex(family: Family): Index {
  const byId = new Map<string, Person>();
  const children = new Map<string, string[]>();
  const spouses = new Map<string, string[]>();
  for (const p of family.people) byId.set(p.id, p);
  for (const p of family.people) {
    // Keyed by parent id even when that parent is not a person in the family:
    // a shared placeholder id is enough to make two people siblings.
    for (const parent of p.parents ?? []) push(children, parent, p.id);
  }
  for (const [a, b] of family.couples) {
    if (byId.has(a) && byId.has(b) && a !== b) {
      push(spouses, a, b);
      push(spouses, b, a);
    }
  }
  return { byId, children, spouses };
}

interface Edge {
  rel: Rel;
  to: string;
  cost: number;
}

function edges(ix: Index, id: string): Edge[] {
  const out: Edge[] = [];
  const me = ix.byId.get(id)!;
  for (const p of me.parents ?? []) {
    const parent = ix.byId.get(p);
    if (parent) out.push({ rel: parent.sex === 'M' ? 'F' : 'M', to: p, cost: 1 });
  }
  const seen = new Set<string>([id]);
  for (const p of me.parents ?? []) {
    for (const sib of ix.children.get(p) ?? []) {
      if (seen.has(sib)) continue;
      seen.add(sib);
      out.push({ rel: ix.byId.get(sib)!.sex === 'M' ? 'B' : 'Z', to: sib, cost: 1 });
    }
  }
  for (const c of ix.children.get(id) ?? []) {
    out.push({ rel: ix.byId.get(c)!.sex === 'M' ? 'S' : 'D', to: c, cost: 1 });
  }
  for (const s of ix.spouses.get(id) ?? []) {
    out.push({ rel: ix.byId.get(s)!.sex === 'M' ? 'H' : 'W', to: s, cost: SPOUSE_COST });
  }
  return out;
}

function compare(ix: Index, a: string, b: string): Age | undefined {
  const x = ix.byId.get(a)?.birth;
  const y = ix.byId.get(b)?.birth;
  if (x === undefined || y === undefined || x === y) return undefined;
  return x < y ? 'e' : 'y';
}

/** Where `to` comes among the brothers (or sisters) of `from`'s family. */
function order(ix: Index, from: string, to: string, age: Age | undefined): Pick<Step, 'rank' | 'alike'> {
  const sex = ix.byId.get(to)!.sex;
  const alike = new Set<string>();
  for (const p of ix.byId.get(from)!.parents ?? []) {
    for (const sib of ix.children.get(p) ?? []) if (sib !== from && ix.byId.get(sib)!.sex === sex) alike.add(sib);
  }
  const counted = ix.byId.get(from)!.sex === sex ? [...alike, from] : [...alike];
  const births = counted.map((id) => ix.byId.get(id)!.birth);
  if (births.some((b) => b === undefined) || new Set(births).size !== births.length) return {};
  const mine = ix.byId.get(to)!.birth!;
  return {
    rank: births.filter((b) => b! < mine).length + 1,
    alike: { all: alike.size, sameAge: [...alike].filter((id) => compare(ix, id, from) === age).length },
  };
}

/**
 * Shortest kin path from ego to target, or null when they are not connected.
 * An empty array means ego and target are the same person.
 */
export function relate(family: Family, egoId: string, targetId: string): Step[] | null {
  const ix = buildIndex(family);
  if (!ix.byId.has(egoId) || !ix.byId.has(targetId)) return null;
  if (egoId === targetId) return [];

  const dist = new Map<string, number>([[egoId, 0]]);
  const prev = new Map<string, { from: string; rel: Rel }>();
  const done = new Set<string>();
  for (;;) {
    let current: string | undefined;
    let best = Infinity;
    for (const [id, d] of dist) {
      if (!done.has(id) && d < best) {
        best = d;
        current = id;
      }
    }
    if (current === undefined) return null;
    if (current === targetId) break;
    done.add(current);
    for (const e of edges(ix, current)) {
      const d = best + e.cost;
      if (d < (dist.get(e.to) ?? Infinity)) {
        dist.set(e.to, d);
        prev.set(e.to, { from: current, rel: e.rel });
      }
    }
  }

  const reversed: { rel: Rel; to: string; from: string }[] = [];
  for (let at = targetId; at !== egoId; ) {
    const p = prev.get(at)!;
    reversed.push({ rel: p.rel, to: at, from: p.from });
    at = p.from;
  }
  return reversed.reverse().map(({ rel, to, from }) => {
    let age: Age | undefined;
    if (rel === 'B' || rel === 'Z') {
      age = compare(ix, to, from);
      return { rel, to, age, ...(family.ranked ? order(ix, from, to, age) : {}) };
    }
    if (rel === 'S' || rel === 'D') age = compare(ix, to, egoId);
    return { rel, to, age };
  });
}

/** Path as a kin-type code, e.g. FeBW. */
export function codeOf(steps: Step[]): string {
  return steps.map((s) => (s.age ?? '') + s.rel).join('');
}

interface Token {
  set: string;
  age?: Age;
  score: number;
}

const CLASSES: Record<string, string> = { P: 'FM', G: 'BZ', C: 'SD', E: 'HW' };
const parsed = new Map<string, Token[]>();

export function parseKin(kin: string): Token[] {
  const cached = parsed.get(kin);
  if (cached) return cached;
  const tokens: Token[] = [];
  let age: Age | undefined;
  for (const ch of kin.replace(/\s+/g, '')) {
    if (ch === 'e' || ch === 'y') {
      if (age) throw new Error(`Bad kin pattern "${kin}"`);
      age = ch;
      continue;
    }
    const set = CLASSES[ch] ?? ('FMBZSDHW'.includes(ch) ? ch : '');
    if (!set) throw new Error(`Bad kin pattern "${kin}"`);
    if (age && !/[BZSD]/.test(set)) throw new Error(`Age prefix not allowed on ${ch} in "${kin}"`);
    tokens.push({ set, age, score: (set.length === 1 ? 2 : 1) + (age ? 1 : 0) });
    age = undefined;
  }
  if (age || tokens.length === 0) throw new Error(`Bad kin pattern "${kin}"`);
  parsed.set(kin, tokens);
  return tokens;
}

function matchScore(rule: Rule, steps: Step[], egoSex: Sex, loose: boolean): number {
  if (rule.ego && rule.ego !== egoSex) return -1;
  const tokens = parseKin(rule.kin);
  if (tokens.length !== steps.length) return -1;
  let score = rule.ego ? 1 : 0;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    const s = steps[i];
    if (!t.set.includes(s.rel)) return -1;
    if (t.age && t.age !== s.age && !(loose && s.age === undefined)) return -1;
    score += t.score;
  }
  return score;
}

const SEX_OF: Record<Rel, Sex> = { F: 'M', B: 'M', S: 'M', H: 'M', M: 'F', Z: 'F', D: 'F', W: 'F' };

/** The plain word for one step, as said of a relative of a man or of a woman when that is known. */
function wordFor(pack: Pack, s: Step, from?: Sex): string {
  const key = (s.age ?? '') + s.rel;
  const own = from ? pack.wordsFrom?.[from] : undefined;
  return own?.[key] ?? pack.words[key] ?? own?.[s.rel] ?? pack.words[s.rel];
}

/**
 * Spells a path out word by word, e.g. father's older brother's wife. Each word is said
 * of the person before it on the path; `egoSex` is who the first one is said of.
 */
export function spellOut(pack: Pack, steps: Step[], egoSex?: Sex): string {
  return steps.map((s, i) => wordFor(pack, s, i ? SEX_OF[steps[i - 1].rel] : egoSex)).join(pack.joiner);
}

/**
 * Describes a path no rule covers with the longest terms that do exist, e.g.
 * grandson's wife rather than son's son's wife. Single steps keep the plain words
 * (older brother), and contested (low confidence) terms are not used as building blocks.
 */
export function describe(pack: Pack, steps: Step[], egoSex: Sex): string {
  const parts: string[] = [];
  let i = 0;
  while (i < steps.length) {
    let used = 1;
    let text = wordFor(pack, steps[i], i ? SEX_OF[steps[i - 1].rel] : egoSex);
    for (let n = steps.length - i; n >= 2; n--) {
      const part = steps.slice(i, i + n);
      let best: Rule | undefined;
      let bestScore = -1;
      for (const rule of pack.rules) {
        // Past the first part the speaker is someone else, so rules tied to my sex do not apply.
        if (rule.confidence === 'low' || (i > 0 && rule.ego)) continue;
        const score = matchScore(rule, part, egoSex, false);
        if (score > bestScore) {
          best = rule;
          bestScore = score;
        }
      }
      if (best) {
        used = n;
        text = best.term;
        break;
      }
    }
    parts.push(text);
    i += used;
  }
  return parts.join(pack.joiner);
}

/**
 * The everyday word to show for someone: what you say to their face when the
 * pack records one, otherwise the relationship term.
 */
export function everyday(l: Label): string {
  if ((l.status === 'exact' || l.status === 'follow') && l.rules.length === 1) {
    return l.rules[0].address?.[0] ?? l.term;
  }
  return l.term;
}

/**
 * 大伯, 二伯: the term with the birth order in front, when two or more people would
 * otherwise get the same word. One 伯父 and one 叔叔 keep their plain terms.
 */
function rankedTerm(pack: Pack, rule: Rule, steps: Step[]): string | undefined {
  if (!rule.ranked || !pack.ordinals) return undefined;
  const tokens = parseKin(rule.kin);
  for (let i = steps.length - 1; i >= 0; i--) {
    const s = steps[i];
    if (s.rel !== 'B' && s.rel !== 'Z') continue;
    if (!s.rank || !s.alike) return undefined;
    const sharing = tokens[i].age ? s.alike.sameAge : s.alike.all;
    const word = pack.ordinals[s.rank - 1];
    return sharing >= 2 && word ? word + rule.ranked : undefined;
  }
  return undefined;
}

/** Looks a path up in a pack. */
export function label(pack: Pack, steps: Step[] | null, egoSex: Sex): Label {
  if (steps === null) return { status: 'unrelated', code: '', term: '', rules: [] };
  if (steps.length === 0) return { status: 'self', code: '', term: pack.selfTerm, rules: [] };
  const code = codeOf(steps);

  let best: Rule | undefined;
  let bestScore = -1;
  for (const rule of pack.rules) {
    const score = matchScore(rule, steps, egoSex, false);
    if (score > bestScore) {
      best = rule;
      bestScore = score;
    }
  }
  if (best) {
    const term = rankedTerm(pack, best, steps);
    return term ? { status: 'exact', code, term, rules: [best], plain: best.term } : { status: 'exact', code, term: best.term, rules: [best] };
  }

  // A birth value is missing: collect every age-specific rule that could apply.
  const loose = pack.rules.filter((rule) => matchScore(rule, steps, egoSex, true) >= 0);
  if (loose.length > 0) {
    const terms = [...new Set(loose.map((r) => r.term))];
    return { status: 'ambiguous', code, term: terms.join(' / '), rules: loose };
  }
  return { status: 'none', code, term: describe(pack, steps, egoSex), rules: [] };
}

/**
 * What `egoId` calls `targetId`. A spouse's relative with no term of its own
 * gets the term the spouse uses, with status `follow`.
 */
export function labelFor(family: Family, egoId: string, targetId: string, pack: Pack): Label {
  const ego = family.people.find((p) => p.id === egoId);
  if (!ego) return { status: 'unrelated', code: '', term: '', rules: [] };
  const steps = relate(family, egoId, targetId);
  const own = label(pack, steps, ego.sex);
  if (own.status !== 'none' || !steps || steps.length < 2) return own;
  if (steps[0].rel !== 'H' && steps[0].rel !== 'W') return own;
  const spouse = family.people.find((p) => p.id === steps[0].to)!;
  const theirs = label(pack, relate(family, spouse.id, targetId), spouse.sex);
  if (theirs.status !== 'exact' && theirs.status !== 'ambiguous') return own;
  return { ...theirs, status: 'follow', code: own.code };
}

/** What `egoId` calls everyone else in the family. */
export function labelAll(family: Family, egoId: string, pack: Pack): Map<string, Label> {
  const out = new Map<string, Label>();
  for (const p of family.people) out.set(p.id, labelFor(family, egoId, p.id, pack));
  return out;
}

/** Reverse lookup: everyone `egoId` would call `term` (main term, address form, formal form or variant). */
export function whoIs(family: Family, egoId: string, pack: Pack, term: string): string[] {
  const wanted = term.trim().toLowerCase();
  const hits: string[] = [];
  for (const [id, l] of labelAll(family, egoId, pack)) {
    const names = l.rules.flatMap((r) => [r.term, r.formal ?? '', ...(r.address ?? []), ...(r.variants ?? [])]);
    if (names.some((n) => n.toLowerCase() === wanted)) hits.push(id);
  }
  return hits;
}

/** Groups relatives by the term this system gives them: the "how many words" view. */
export function partition(family: Family, egoId: string, pack: Pack, ids?: string[]): Map<string, string[]> {
  const groups = new Map<string, string[]>();
  const labels = labelAll(family, egoId, pack);
  for (const id of ids ?? family.people.map((p) => p.id)) {
    const l = labels.get(id);
    if (!l || l.status === 'self' || l.status === 'unrelated') continue;
    push(groups, l.term, id);
  }
  return groups;
}
