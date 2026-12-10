import { relate } from './engine.ts';
import type { Family, Person, Sex } from './engine.ts';

// A family of one's own. It starts as just me; relatives are added one at a time
// beside someone already there: their parents, brothers and sisters, husband or
// wife, children. Only these steps and the nicknames are stored, and the family
// is rebuilt from them each time.

/** Who is added, relative to someone already on the chart. */
export type AddRel = 'f' | 'm' | 'eb' | 'yb' | 'ez' | 'yz' | 's' | 'd' | 'sp';
export const ADD_RELS: AddRel[] = ['f', 'm', 'sp', 'eb', 'yb', 'ez', 'yz', 's', 'd'];

/** Where a family of one's own starts: just me. */
export const ME_ONLY: Family = { people: [{ id: 'me', sex: 'M', birth: 1970 }], couples: [] };

export interface Edits {
  v: 1;
  /** Nicknames by person id. Never asked to be real names. */
  names: Record<string, string>;
  removed: string[];
  added: { id: string; of: string; rel: AddRel }[];
  /**
   * People said to be older (e) or younger (y) than me, when the term depends on it:
   * 堂哥 or 堂弟. Someone added through my husband or wife is compared with them instead,
   * since I use the term they use. Without an entry the age follows from how the person was added.
   */
  ages: Record<string, 'e' | 'y'>;
  /**
   * When each person was born, for a family copied from someone else's: the copy keeps
   * who is older than whom exactly as the first chart had it, between any two people and
   * not only against me. People added afterwards have no entry and are placed as usual.
   */
  births?: Record<string, number>;
}

export const NAME_MAX = 12;
export const ADDED_MAX = 200;
export const noEdits = (): Edits => ({ v: 1, names: {}, removed: [], added: [], ages: {} });
export const isEdited = (e: Edits) => e.added.length > 0 || e.removed.length > 0 || Object.keys(e.names).length > 0;

/** Anything read back from storage or a link, made safe to use. */
export function cleanEdits(raw: unknown): Edits {
  const out = noEdits();
  if (!raw || typeof raw !== 'object') return out;
  const r = raw as Record<string, unknown>;
  if (r.names && typeof r.names === 'object') {
    for (const [id, name] of Object.entries(r.names as Record<string, unknown>)) {
      if (typeof name === 'string' && name.trim()) out.names[id] = name.trim().slice(0, NAME_MAX);
    }
  }
  if (Array.isArray(r.removed)) out.removed = [...new Set(r.removed.filter((x): x is string => typeof x === 'string'))];
  if (Array.isArray(r.added)) {
    const seen = new Set<string>();
    for (const a of r.added.slice(0, ADDED_MAX)) {
      if (!a || typeof a !== 'object') continue;
      const { id, of, rel } = a as Record<string, unknown>;
      if (typeof id !== 'string' || typeof of !== 'string' || !ADD_RELS.includes(rel as AddRel)) continue;
      if (!/^x\d+$/.test(id) || seen.has(id)) continue;
      seen.add(id);
      out.added.push({ id, of, rel: rel as AddRel });
    }
  }
  if (r.ages && typeof r.ages === 'object') {
    for (const [id, age] of Object.entries(r.ages as Record<string, unknown>)) {
      if ((age === 'e' || age === 'y') && out.added.some((a) => a.id === id)) out.ages[id] = age;
    }
  }
  if (r.births && typeof r.births === 'object') {
    const births: Record<string, number> = {};
    for (const [id, year] of Object.entries(r.births as Record<string, unknown>)) {
      if (typeof year === 'number' && Number.isFinite(year) && Math.abs(year) < 1e5 && out.added.some((a) => a.id === id)) births[id] = year;
    }
    if (Object.keys(births).length) out.births = births;
  }
  return out;
}

export interface MyFamily {
  family: Family;
  /** For an added person, the person on the standard chart they were added beside. */
  rootOf: (id: string) => string;
  /** Which additions are possible for this person. */
  canAdd: (id: string) => AddRel[];
}

const SEX: Record<AddRel, Sex | undefined> = { f: 'M', m: 'F', eb: 'M', yb: 'M', ez: 'F', yz: 'F', s: 'M', d: 'F', sp: undefined };

/**
 * @param centre when given, only the people still connected to this person are kept:
 *   taking 伯父 away also takes away the family that came through him.
 */
export function applyEdits(base: Family, edits: Edits, centre?: string): MyFamily {
  const people: Person[] = base.people.map((p) => ({ ...p }));
  const couples: [string, string][] = base.couples.map(([a, b]) => [a, b]);
  const anchor = new Map<string, string>();
  const find = (id: string) => people.find((p) => p.id === id);
  /** A copied family says when each person was born; anyone else is placed by where they were added. */
  const born = (id: string, placed: number) => edits.births?.[id] ?? placed;
  const partnerOf = (id: string) => couples.find((c) => c.includes(id))?.find((x) => x !== id);
  const realParents = (x: Person) => (x.parents ?? []).map((q) => find(q)).filter((q): q is Person => !!q);
  const siblingsOf = (x: Person) => people.filter((p) => p.id !== x.id && (p.parents ?? []).some((q) => (x.parents ?? []).includes(q)));
  const childrenOf = (id: string) => people.filter((p) => (p.parents ?? []).includes(id));
  /** The index just past this person and, when they stand together, their partner. */
  const after = (id: string) => {
    const i = people.findIndex((p) => p.id === id);
    return people[i + 1]?.id === partnerOf(id) ? i + 2 : i + 1;
  };

  /** Moves someone just to the older or younger side of me, keeping the order among those moved. */
  const settle = (id: string) => {
    const p = find(id);
    const want = edits.ages?.[id];
    if (!want) return;
    // Added through my husband or wife: it is their age that decides the term.
    const self = centre ?? 'me';
    const spouse = partnerOf(self);
    let via = id;
    while (anchor.has(via) && via !== spouse) via = anchor.get(via)!;
    const me = find(via === spouse && id !== spouse ? spouse! : self)?.birth;
    if (!p || p.birth === undefined || me === undefined || !want) return;
    if (want === 'e' && p.birth >= me) p.birth = me - 0.5 + Math.min(p.birth - me, 400) * 0.001;
    if (want === 'y' && p.birth <= me) p.birth = me + 0.5 - Math.min(me - p.birth, 400) * 0.001;
  };

  for (const a of edits.added) {
    settle(edits.added[edits.added.indexOf(a) - 1]?.id ?? '');
    const x = find(a.of);
    if (!x || find(a.id)) continue;
    anchor.set(a.id, a.of);
    if (a.rel === 'f' || a.rel === 'm') {
      const other = realParents(x).find((q) => q.sex !== SEX[a.rel]);
      if (realParents(x).some((q) => q.sex === SEX[a.rel])) continue;
      // The whole set of brothers and sisters gets the parent; a stand-in that tied them together is no longer needed.
      const kids = [x, ...siblingsOf(x)];
      const birth = other ? (other.birth ?? 0) + (a.rel === 'f' ? -2 : 2) : Math.min(...kids.map((k) => k.birth ?? 0)) - (a.rel === 'f' ? 28 : 26);
      for (const k of kids) {
        const real = (k.parents ?? []).filter((q) => find(q));
        k.parents = a.rel === 'f' ? [a.id, ...real] : [...real, a.id];
      }
      // Parents stand in the order of their children, father on the left.
      const at = other
        ? people.findIndex((p) => p.id === other.id) + (a.rel === 'f' ? 0 : 1)
        : Math.min(...kids.map((k) => people.findIndex((p) => p.id === k.id)));
      people.splice(at, 0, { id: a.id, sex: SEX[a.rel]!, birth: born(a.id, birth) });
      if (other) couples.push(a.rel === 'f' ? [a.id, other.id] : [other.id, a.id]);
    } else if (a.rel === 'sp') {
      if (partnerOf(x.id)) continue;
      people.splice(after(x.id), 0, { id: a.id, sex: x.sex === 'M' ? 'F' : 'M', birth: born(a.id, (x.birth ?? 0) + 2) });
      couples.push([x.id, a.id]);
    } else if (a.rel === 's' || a.rel === 'd') {
      const kids = childrenOf(x.id);
      const partner = partnerOf(x.id);
      const parents = kids[0]?.parents ?? (partner ? [x.id, partner] : [x.id]);
      const birth = kids.length
        ? Math.max(...kids.map((k) => k.birth ?? 0)) + 2
        : Math.max(x.birth ?? 0, find(partner ?? '')?.birth ?? 0) + 25;
      // Beside the brothers and sisters; with none, after the children of whoever stands before the parent.
      let at = people.length;
      if (kids.length) at = Math.max(...kids.map((k) => after(k.id)));
      else {
        for (let i = people.findIndex((p) => p.id === x.id) - 1; i >= 0; i--) {
          const theirs = childrenOf(people[i].id).filter((k) => k.id !== x.id && k.id !== partner);
          if (theirs.length) {
            at = Math.max(...theirs.map((k) => after(k.id)));
            break;
          }
        }
      }
      people.splice(at, 0, { id: a.id, sex: SEX[a.rel]!, birth: born(a.id, birth), parents: [...parents] });
    } else {
      // A brother or sister. Someone whose parents are not on the chart gets a stand-in parent to share.
      if (!x.parents?.length) x.parents = [`v_${x.id}`];
      const older = a.rel === 'eb' || a.rel === 'ez';
      const births = siblingsOf(x).map((s) => s.birth ?? 0);
      const mine = x.birth ?? 0;
      const next = older ? Math.max(...births.filter((b) => b < mine), -Infinity) : Math.min(...births.filter((b) => b > mine), Infinity);
      const birth = Number.isFinite(next) ? (next + mine) / 2 : mine + (older ? -2 : 2);
      // Brothers and sisters go on the outside of a couple, so the two families do not mix;
      // someone on their own gets the older ones on the left.
      const i = people.findIndex((p) => p.id === x.id);
      const partner = partnerOf(x.id);
      const left = !partner ? older : people[i + 1]?.id === partner ? true : people[i - 1]?.id === partner ? false : older;
      people.splice(left ? i : i + 1, 0, { id: a.id, sex: SEX[a.rel]!, birth: born(a.id, birth), parents: [...x.parents] });
    }
  }

  settle(edits.added[edits.added.length - 1]?.id ?? '');

  // Whatever order people were added in, the brothers and sisters of each couple on my
  // direct line (and my spouse's) stand on that person's own side: father's to the left
  // of him, mother's to the right of her, so the two families never mix.
  if (centre && find(centre)) {
    const line = new Set<string>();
    const climb = (id: string) => {
      const x = find(id);
      if (!x || line.has(id)) return;
      line.add(id);
      realParents(x).forEach((q) => climb(q.id));
    };
    climb(centre);
    const mine = partnerOf(centre);
    if (mine) climb(mine);
    for (const id of line) {
      const partner = partnerOf(id);
      const x = find(id)!;
      if (!partner) continue;
      const sibs = siblingsOf(x)
        .filter((sib) => sib.id !== partner)
        .sort((a, b) => (a.birth ?? 0) - (b.birth ?? 0));
      if (!sibs.length) continue;
      // Each brother or sister moves together with a husband or wife standing next to them.
      const moving: Person[] = [];
      for (const sib of sibs) {
        const i = people.indexOf(sib);
        const other = partnerOf(sib.id);
        const j = other ? people.findIndex((p) => p.id === other) : -1;
        if (j >= 0 && Math.abs(j - i) === 1) moving.push(...(j < i ? [people[j], sib] : [sib, people[j]]));
        else moving.push(sib);
      }
      const rest = people.filter((p) => !moving.includes(p));
      const a = rest.findIndex((p) => p.id === id);
      const b = rest.findIndex((p) => p.id === partner);
      rest.splice(a < b ? a : a + 1, 0, ...moving);
      people.splice(0, people.length, ...rest);
    }

    // Then every generation follows the one above it: children stand in the order of their parents.
    const gen = new Map<string, number>([[centre, 0]]);
    const queue = [centre];
    const visit = (id: string, g: number) => {
      if (gen.has(id) || !find(id)) return;
      gen.set(id, g);
      queue.push(id);
    };
    while (queue.length) {
      const x = find(queue.shift()!)!;
      const g = gen.get(x.id)!;
      realParents(x).forEach((q) => visit(q.id, g - 1));
      siblingsOf(x).forEach((q) => visit(q.id, g));
      childrenOf(x.id).forEach((q) => visit(q.id, g + 1));
      const other = partnerOf(x.id);
      if (other) visit(other, g);
    }
    const levels = [...new Set(gen.values())].sort((a, b) => a - b);
    const sorted: Person[] = [];
    let above: Person[] = [];
    for (const level of levels) {
      const row = people.filter((p) => gen.get(p.id) === level);
      const own = (p: Person | undefined) => {
        const at = p ? above.findIndex((q) => (p.parents ?? []).includes(q.id)) : -1;
        return at < 0 ? undefined : at;
      };
      // Someone whose parents are not on the chart stays with their husband or wife, else after whoever they followed.
      let last = -1;
      const keyed = row.map((p, i) => {
        const key = own(p) ?? own(find(partnerOf(p.id) ?? '')) ?? last;
        last = key;
        return { p, key, i };
      });
      keyed.sort((a, b) => a.key - b.key || a.i - b.i);
      above = keyed.map((k) => k.p);
      sorted.push(...above);
    }
    // Anyone the walk did not reach is cut off and dropped below.
    people.splice(0, people.length, ...sorted, ...people.filter((p) => !gen.has(p.id)));
  }

  const gone = new Set(edits.removed);
  if (centre && find(centre) && !gone.has(centre)) {
    const linked = new Map<string, string[]>();
    const link = (a: string, b: string) => {
      linked.set(a, [...(linked.get(a) ?? []), b]);
      linked.set(b, [...(linked.get(b) ?? []), a]);
    };
    // Parents may be stand-ins that only tie brothers and sisters together; they link people all the same.
    for (const p of people) if (!gone.has(p.id)) for (const q of p.parents ?? []) if (!gone.has(q)) link(p.id, q);
    for (const [a, b] of couples) if (!gone.has(a) && !gone.has(b)) link(a, b);
    const reached = new Set([centre]);
    const queue = [centre];
    while (queue.length) {
      for (const next of linked.get(queue.shift()!) ?? []) {
        if (!reached.has(next)) {
          reached.add(next);
          queue.push(next);
        }
      }
    }
    for (const p of people) if (!reached.has(p.id)) gone.add(p.id);
  }
  const rootOf = (id: string): string => (anchor.has(id) ? rootOf(anchor.get(id)!) : id);
  return {
    family: {
      people: people.filter((p) => !gone.has(p.id)),
      couples: couples.filter(([a, b]) => !gone.has(a) && !gone.has(b)),
      // A family of one's own tells brothers and sisters apart; the standard chart does not.
      ranked: !!centre,
    },
    rootOf,
    canAdd: (id) => {
      const x = find(id);
      if (!x || gone.has(id)) return [];
      const has = (sex: Sex) => realParents(x).some((q) => q.sex === sex && !gone.has(q.id));
      return ADD_RELS.filter((r) => (r === 'sp' ? !partnerOf(id) : r === 'f' ? !has('M') : r === 'm' ? !has('F') : true));
    },
  };
}

/** The next free id for an added person. */
export function nextId(edits: Edits): string {
  let n = 1;
  const used = new Set(edits.added.map((a) => a.id));
  while (used.has(`x${n}`)) n++;
  return `x${n}`;
}

/** Removing someone also drops everyone who was added through them, and their nicknames. */
export function removePerson(edits: Edits, id: string): Edits {
  const wasAdded = edits.added.some((a) => a.id === id);
  const going = new Set([id]);
  // Additions are stored in the order they were made, so one pass finds the whole chain.
  if (wasAdded) for (const a of edits.added) if (going.has(a.of)) going.add(a.id);
  const names = Object.fromEntries(Object.entries(edits.names).filter(([k]) => !going.has(k)));
  const ages = Object.fromEntries(Object.entries(edits.ages ?? {}).filter(([k]) => !going.has(k)));
  const added = edits.added.filter((a) => !going.has(a.id));
  const births = edits.births && Object.fromEntries(Object.entries(edits.births).filter(([k]) => !going.has(k)));
  // Someone on the starting chart is marked absent instead.
  return { ...edits, names, ages, added, ...(births ? { births } : {}), removed: wasAdded ? edits.removed : [...new Set([...edits.removed, id])] };
}

/**
 * Follows links out from me (father, his elder brother, his son), using the people
 * already there and adding whoever is missing. `age` says whether the cousin on the way
 * is older or younger than me. Null when a link cannot be added.
 */
export function reach(edits: Edits, links: AddRel[], age?: 'e' | 'y'): { edits: Edits; id: string; added: string[] } | null {
  let now = edits;
  let at = ME_ONLY.people[0].id;
  const added: string[] = [];
  let cousin: string | undefined;
  for (const link of links) {
    const whole = applyEdits(ME_ONLY, now, ME_ONLY.people[0].id);
    const found = whole.family.people.find((p) => {
      const steps = relate(whole.family, at, p.id);
      if (steps?.length !== 1) return false;
      const { rel, age: a } = steps[0];
      if (link === 'sp') return rel === 'H' || rel === 'W';
      if (link === 'f' || link === 'm' || link === 's' || link === 'd') return rel === link.toUpperCase();
      return rel === (link[1] === 'b' ? 'B' : 'Z') && a === link[0];
    });
    if (found) {
      at = found.id;
    } else {
      if (!whole.canAdd(at).includes(link) || now.added.length >= ADDED_MAX) return null;
      const id = nextId(now);
      now = { ...now, added: [...now.added, { id, of: at, rel: link }] };
      added.push(id);
      at = id;
      if (link === 's' || link === 'd') cousin = id;
    }
  }
  if (age && cousin) now = { ...now, ages: { ...now.ages, [cousin]: age } };
  return { edits: now, id: at, added };
}

/** My own family as it stands, with my sex applied: a woman's husband is a man. */
export function familyOf(edits: Edits, sex: Sex): Family {
  const { family } = applyEdits(ME_ONLY, edits, ME_ONLY.people[0].id);
  if (sex === 'M') return family;
  const me = ME_ONLY.people[0].id;
  const spouse = family.couples.find((c) => c.includes(me))?.find((id) => id !== me);
  return { ...family, people: family.people.map((p) => (p.id === me ? { ...p, sex: 'F' } : p.id === spouse ? { ...p, sex: 'M' } : p)) };
}

export interface Recentred {
  edits: Edits;
  sex: Sex;
  /** The new id of everyone carried over, by their id in the family copied from. */
  ids: Record<string, string>;
  /** People left behind, by their id in the family copied from. */
  dropped: string[];
}

/**
 * The same family written down again around someone else: a sister given my chart
 * gets one where she is "me" and I am her sister. Every step is retold from her side,
 * the nicknames come along, and who is older than whom stays as the chart had it.
 * What the first chart said about ages against its own centre is carried as years of birth.
 *
 * @param keep says who is worth carrying over, seen from the new centre; people on
 *   the way to someone kept are kept too. Without it everyone comes along.
 */
export function recentre(edits: Edits, sex: Sex, who: string, keep?: (family: Family, id: string) => boolean): Recentred | null {
  const from = familyOf(edits, sex);
  const byId = new Map(from.people.map((p) => [p.id, p]));
  const centre = byId.get(who);
  if (!centre) return null;
  const birth = (id: string) => byId.get(id)?.birth ?? 0;
  const partnerOf = (id: string) => from.couples.find((c) => c.includes(id))?.find((x) => x !== id);
  const parentsOf = (id: string) => (byId.get(id)?.parents ?? []).filter((q) => byId.has(q));
  const siblingsOf = (id: string) => {
    const mine = byId.get(id)?.parents ?? [];
    return from.people.filter((p) => p.id !== id && (p.parents ?? []).some((q) => mine.includes(q))).map((p) => p.id);
  };
  const childrenOf = (id: string) => from.people.filter((p) => (p.parents ?? []).includes(id)).map((p) => p.id);

  // First walk: how each person is reached from the new centre, in the order they will be added.
  interface Reached { id: string; of: string; rel: AddRel; gen: number }
  const reached = new Map<string, Reached>();
  const order: Reached[] = [];
  const queue = [who];
  const gen = new Map<string, number>([[who, 0]]);
  const add = (id: string, of: string, rel: AddRel, g: number) => {
    if (gen.has(id)) return;
    gen.set(id, g);
    const r = { id, of, rel, gen: g };
    reached.set(id, r);
    order.push(r);
    queue.push(id);
  };
  while (queue.length) {
    const x = queue.shift()!;
    const g = gen.get(x)!;
    const sibs = siblingsOf(x).filter((s) => !gen.has(s));
    const word = (s: string, age: 'e' | 'y') => `${age}${byId.get(s)!.sex === 'M' ? 'b' : 'z'}` as AddRel;
    // An older brother or sister is placed just above this person, so the oldest goes first;
    // a younger one just below, so the youngest goes first.
    const older = sibs.filter((s) => birth(s) < birth(x)).sort((a, b) => birth(a) - birth(b));
    const younger = sibs.filter((s) => birth(s) >= birth(x)).sort((a, b) => birth(b) - birth(a));
    for (const s of older) add(s, x, word(s, 'e'), g);
    for (const s of younger) add(s, x, word(s, 'y'), g);
    for (const q of parentsOf(x)) add(q, x, byId.get(q)!.sex === 'M' ? 'f' : 'm', g - 1);
    const partner = partnerOf(x);
    const kids = childrenOf(x).sort((a, b) => birth(a) - birth(b));
    const child = (k: string) => add(k, x, byId.get(k)!.sex === 'M' ? 's' : 'd', g + 1);
    // Children who are not the partner's go first, so they are not given to the partner.
    if (partner) for (const k of kids) if (!(byId.get(k)!.parents ?? []).includes(partner)) child(k);
    if (partner) add(partner, x, 'sp', g);
    for (const k of kids) child(k);
  }

  // Who comes along: everyone wanted, and whoever stands between them and the centre.
  const wanted = new Set<string>([who]);
  for (const r of order) {
    if (keep && !keep(from, r.id)) continue;
    for (let at: Reached | undefined = r; at && !wanted.has(at.id); at = reached.get(at.of)) wanted.add(at.id);
  }

  const me = ME_ONLY.people[0].id;
  const ids: Record<string, string> = { [who]: me };
  const out = noEdits();
  for (const r of order) {
    if (!wanted.has(r.id) || out.added.length >= ADDED_MAX) continue;
    ids[r.id] = `x${out.added.length + 1}`;
    out.added.push({ id: ids[r.id], of: ids[r.of], rel: r.rel });
  }
  for (const [id, name] of Object.entries(edits.names)) if (ids[id]) out.names[ids[id]] = name;

  // Everyone keeps the year the first chart gave them, counted from the new centre, so
  // who is older than whom holds between any two people and not only against me.
  const shift = (ME_ONLY.people[0].birth ?? 0) - birth(who);
  const births: Record<string, number> = {};
  for (const r of order) if (ids[r.id]) births[ids[r.id]] = birth(r.id) + shift;
  if (out.added.length) out.births = births;
  return { edits: out, sex: centre.sex, ids, dropped: order.filter((r) => !ids[r.id]).map((r) => r.id) };
}
