import type { Family } from '../../kinship/src/engine.ts';

// Generation-row layout for the relationship chart. Couples sit side by side,
// people keep their input order within a row, and rows are nudged until parents
// sit over their children. Each family's connector gets its own height between
// two rows, so lines of different families never run on top of each other.
// Siblings whose parents are not on the chart (a shared placeholder parent id)
// are joined by a short bar above them.

const GAP_IN = 6; // between spouses
const GAP = 16; // between units of one household
const GAP_HOUSE = 40; // between households on the same side of the family
const GAP_SIDE = 150; // between sides of the family
export const ROW_GAP = 96;
const PAD = 14;
const LANE_TOP = 22; // clearance under the parents' row
const LANE_BOTTOM = 30;
const R = 10; // corner radius of connectors // clearance above the children's row
const SWEEPS = 12;
const PARENT_PULL = 0.2; // how strongly a household leans back towards its parents
/** Route a cut-off child's connector under the families in between. Off: the line goes straight and may cross. */
const DETOUR = false;

export interface Layout {
  pos: Map<string, { x: number; y: number }>;
  links: { d: string; group: string }[];
  couples: { x1: number; x2: number; y: number }[];
  width: number;
  height: number;
  cardW: number;
  cardH: number;
}

interface Unit {
  ids: string[];
  x: number;
}

/**
 * Least-squares placement in a row: each unit as near its target as possible
 * while keeping order and spacing (pool-adjacent-violators on shifted targets).
 */
function settle(row: Unit[], targets: (number | undefined)[], widthOf: (u: Unit) => number, gapBefore: (i: number) => number, held?: Unit) {
  const offset: number[] = [];
  let acc = 0;
  row.forEach((u, i) => {
    if (i > 0) acc += gapBefore(i);
    offset.push(acc);
    acc += widthOf(u);
  });
  // Units without a target hold their place weakly.
  const blocks = row.map((u, i) => {
    const t = targets[i];
    // The one unit held in place barely moves, whatever the others want of it.
    if (u === held) return { sum: (u.x - offset[i]) * 1000, weight: 1000, count: 1 };
    const weight = t === undefined ? 0.02 : 1;
    return { sum: ((t ?? u.x) - offset[i]) * weight, weight, count: 1 };
  });
  const merged: typeof blocks = [];
  for (const b of blocks) {
    merged.push({ ...b });
    while (merged.length > 1) {
      const last = merged[merged.length - 1];
      const prev = merged[merged.length - 2];
      if (prev.sum / prev.weight <= last.sum / last.weight) break;
      prev.sum += last.sum;
      prev.weight += last.weight;
      prev.count += last.count;
      merged.pop();
    }
  }
  let i = 0;
  for (const b of merged) {
    for (let n = 0; n < b.count; n++, i++) row[i].x = b.sum / b.weight + offset[i];
  }
}

/**
 * @param groupOf which block of the chart a person sits in; blocks are spaced apart.
 * @param tagOf the class a person's connector gets (its colour); the block by default.
 */
export function layout(family: Family, cardW: number, cardH: number, groupOf: (id: string) => string = () => '', tagOf: (id: string) => string = groupOf): Layout {
  const byId = new Map(family.people.map((p) => [p.id, p]));
  const spouse = new Map<string, string>();
  for (const [a, b] of family.couples) {
    if (byId.has(a) && byId.has(b) && !spouse.has(a) && !spouse.has(b)) {
      spouse.set(a, b);
      spouse.set(b, a);
    }
  }
  // Children by parent id, placeholders included.
  const childrenOf = new Map<string, string[]>();
  for (const p of family.people) {
    for (const parent of p.parents ?? []) {
      if (!childrenOf.has(parent)) childrenOf.set(parent, []);
      childrenOf.get(parent)!.push(p.id);
    }
  }
  const realParents = (id: string) => (byId.get(id)!.parents ?? []).filter((p) => byId.has(p));

  // Generations: parents one row up, children one row down, spouses and siblings level.
  const gen = new Map<string, number>();
  for (const start of family.people) {
    if (gen.has(start.id)) continue;
    gen.set(start.id, 0);
    const queue = [start.id];
    while (queue.length) {
      const id = queue.shift()!;
      const g = gen.get(id)!;
      const next: [string, number][] = [];
      for (const p of byId.get(id)!.parents ?? []) {
        if (byId.has(p)) next.push([p, g - 1]);
        for (const sib of childrenOf.get(p) ?? []) next.push([sib, g]);
      }
      for (const c of childrenOf.get(id) ?? []) next.push([c, g + 1]);
      const s = spouse.get(id);
      if (s) next.push([s, g]);
      for (const [n, ng] of next) {
        if (!gen.has(n)) {
          gen.set(n, ng);
          queue.push(n);
        }
      }
    }
  }
  const minGen = Math.min(...gen.values());
  const rowCount = Math.max(...gen.values()) - minGen + 1;

  const rows: Unit[][] = Array.from({ length: rowCount }, () => []);
  const unitOf = new Map<string, Unit>();
  for (const p of family.people) {
    if (unitOf.has(p.id)) continue;
    const s = spouse.get(p.id);
    const unit: Unit = { ids: s && gen.get(s) === gen.get(p.id) ? [p.id, s] : [p.id], x: 0 };
    for (const id of unit.ids) unitOf.set(id, unit);
    rows[gen.get(p.id)! - minGen].push(unit);
  }

  const widthOf = (u: Unit) => u.ids.length * cardW + (u.ids.length - 1) * GAP_IN;
  const centreIn = (u: Unit, id: string) => u.ids.indexOf(id) * (cardW + GAP_IN) + cardW / 2;
  const centreOf = (id: string) => {
    const u = unitOf.get(id)!;
    return u.x + centreIn(u, id);
  };
  const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

  /** Where a unit's left edge wants to be: each member under its parents and over its children. */
  const wanted = (u: Unit, up: boolean, down: boolean): number | undefined => {
    const xs: number[] = [];
    for (const id of u.ids) {
      const ps = up ? realParents(id) : [];
      if (ps.length) xs.push(mean(ps.map(centreOf)) - centreIn(u, id));
      // Brothers and sisters whose parents are not drawn have nothing above to hold them
      // together: each leans towards the others, so none drifts off with a family of its own.
      if (up && !ps.length) {
        const sibs = [...new Set((byId.get(id)!.parents ?? []).flatMap((p) => childrenOf.get(p) ?? []))].filter((s) => !u.ids.includes(s));
        if (sibs.length) xs.push(mean(sibs.map(centreOf)) - centreIn(u, id));
      }
    }
    if (down) {
      // A couple's children hang from the midpoint between them.
      const kids = [...new Set(u.ids.flatMap((id) => childrenOf.get(id) ?? []))];
      if (kids.length) {
        const parents = u.ids.filter((id) => (childrenOf.get(id) ?? []).length);
        xs.push(mean(kids.map(centreOf)) - mean(parents.map((id) => centreIn(u, id))));
      }
    }
    return xs.length ? mean(xs) : undefined;
  };

  // Start packed, then sweep down and up so rows pull each other into line.
  // Spacing: tight inside a household (siblings and their spouses), wider between households, widest between sides.
  const household = (u: Unit) => {
    for (const id of u.ids) {
      const ps = byId.get(id)!.parents ?? [];
      if (ps.length) return [...ps].sort().join('+');
    }
    return u.ids[0];
  };
  const gapOf = (row: Unit[]) => (i: number) => {
    const a = row[i - 1];
    const b = row[i];
    if (groupOf(a.ids[a.ids.length - 1]) !== groupOf(b.ids[0])) return GAP_SIDE;
    return household(a) === household(b) ? GAP : GAP_HOUSE;
  };
  for (const row of rows) {
    const gap = gapOf(row);
    let cursor = 0;
    row.forEach((u, i) => {
      if (i > 0) cursor += gap(i);
      u.x = cursor;
      cursor += widthOf(u);
    });
  }
  for (let n = 0; n < SWEEPS; n++) {
    for (let r = 1; r < rows.length; r++) settle(rows[r], rows[r].map((u) => wanted(u, true, n > 0)), widthOf, gapOf(rows[r]));
    for (let r = rows.length - 2; r >= 0; r--) settle(rows[r], rows[r].map((u) => wanted(u, true, true)), widthOf, gapOf(rows[r]));
  }
  // Then favour the children: a household whose younger generations are wide gets that width
  // all the way up, while a weak pull towards the parents keeps brothers and sisters together.
  const blend = (u: Unit) => {
    const down = wanted(u, false, true);
    const up = wanted(u, true, false);
    if (down === undefined || up === undefined) return down ?? up;
    return (down + up * PARENT_PULL) / (1 + PARENT_PULL);
  };
  // One unit stays where it is. Without it the whole chart is free to slide, and a family whose
  // wishes cannot all be met (a son drawn beside his wife, far from his brothers) pushes it along
  // for ever, leaving whoever cannot keep up further behind on every pass.
  const held = unitOf.get(family.people[0]?.id);
  for (let n = 0; n < SWEEPS * 8; n++) {
    for (let r = rows.length - 1; r >= 0; r--) settle(rows[r], rows[r].map(blend), widthOf, gapOf(rows[r]), held);
    for (let r = 1; r < rows.length; r++) settle(rows[r], rows[r].map(blend), widthOf, gapOf(rows[r]), held);
  }
  // Last, centre every parent exactly over their children; everyone else stays put.
  for (let r = rows.length - 2; r >= 0; r--) {
    settle(rows[r], rows[r].map((u) => wanted(u, false, true) ?? u.x), widthOf, gapOf(rows[r]));
  }

  const minX = Math.min(...rows.flat().map((u) => u.x));
  const pos = new Map<string, { x: number; y: number }>();
  let width = 0;
  rows.forEach((row, r) => {
    for (const u of row) {
      u.x = Math.round(u.x - minX) + PAD;
      u.ids.forEach((id, i) => pos.set(id, { x: u.x + i * (cardW + GAP_IN), y: PAD + r * (cardH + ROW_GAP) }));
      width = Math.max(width, u.x + widthOf(u) + PAD);
    }
  });

  // One connector per set of parents, grouped by the row the children are in.
  interface Fam {
    fromX: number;
    fromY: number;
    kids: number[];
    kidIds: string[];
    groups: string[];
    detours: { kx: number; near: number; far: number; yB: number }[];
    lo: number;
    hi: number;
    lane: number;
  }
  const famsByRow = new Map<number, Map<string, Fam>>();
  const links: { d: string; group: string }[] = [];
  const barred = new Set<string>();
  for (const p of family.people) {
    const child = pos.get(p.id)!;
    const toX = child.x + cardW / 2;
    const ps = realParents(p.id);
    if (ps.length) {
      const r = gen.get(p.id)! - minGen;
      if (!famsByRow.has(r)) famsByRow.set(r, new Map());
      const key = [...ps].sort().join('+');
      const fams = famsByRow.get(r)!;
      if (!fams.has(key)) {
        const top = pos.get(ps[0])!.y;
        const fromX = mean(ps.map(centreOf));
        fams.set(key, { fromX, fromY: ps.length > 1 ? top + cardH / 2 : top + cardH, kids: [], kidIds: [], groups: [], detours: [], lo: fromX, hi: fromX, lane: 0 });
      }
      const fam = fams.get(key)!;
      fam.kids.push(toX);
      fam.kidIds.push(p.id);
      fam.groups.push(tagOf(p.id));
      fam.lo = Math.min(fam.lo, toX);
      fam.hi = Math.max(fam.hi, toX);
      continue;
    }
    // Siblings tied only by a placeholder parent: one bar across the group.
    for (const key of p.parents ?? []) {
      const group = childrenOf.get(key) ?? [];
      if (barred.has(key) || group.length < 2) continue;
      barred.add(key);
      const xs = group.map((id) => pos.get(id)!.x + cardW / 2);
      const y = child.y - 10;
      links.push({ d: `M${Math.min(...xs)},${y}H${Math.max(...xs)}` + xs.map((x) => `M${x},${y}V${child.y}`).join(''), group: tagOf(p.id) });
    }
  }
  // A child cut off from the rest of its family by other families (my spouse, with
  // my cousins between us and their siblings) is reached by a line that goes down,
  // under the families in between, and back up, so it crosses nobody's connector.
  const rowOf = (id: string) => gen.get(id)! - minGen;
  const rowY = (r: number) => PAD + r * (cardH + ROW_GAP);
  const clearAt = (x: number, r0: number, r1: number) =>
    family.people.every((p) => {
      const r = rowOf(p.id);
      const left = pos.get(p.id)!.x;
      return r < r0 || r > r1 || x < left - 10 || x > left + cardW + 10;
    });
  let deepest = 0;
  for (const [r, fams] of famsByRow) {
    for (const f of fams.values()) {
      if (!DETOUR || f.kids.length < 2) continue;
      for (const dir of [1, -1] as const) {
        const kx = dir === 1 ? Math.min(...f.kids) : Math.max(...f.kids);
        const rest = [...f.kids.filter((x) => x !== kx), f.fromX];
        const next = dir === 1 ? Math.min(...rest) : Math.max(...rest);
        const between = (x: number) => (x - kx) * dir > 0 && (next - x) * dir > 0;
        const centre = (id: string) => pos.get(id)!.x + cardW / 2;
        const blockers = family.people.filter(
          (p) => rowOf(p.id) === r && between(centre(p.id)) && realParents(p.id).length > 0 && !f.kidIds.includes(p.id),
        );
        if (!blockers.length) continue;
        // A clear vertical corridor on each side of the families in between: the far one beside
        // the rest of this family, the near one as close to the families in between as it can be,
        // so the line only has to dip below them and not below the cut-off child's own descendants.
        let far: number | undefined;
        for (let x = next - dir * (cardW / 2 + 16); between(x) && far === undefined; x -= dir * 4) {
          if (clearAt(x, r, rows.length - 1)) far = x;
        }
        if (far === undefined) continue;
        const edge = dir === 1 ? Math.min(...blockers.map((b) => pos.get(b.id)!.x)) : Math.max(...blockers.map((b) => pos.get(b.id)!.x + cardW));
        let near: number | undefined;
        let d = r;
        for (let x = edge - dir * 16; (x - kx) * dir > cardW / 2 + 16 && near === undefined; x -= dir * 4) {
          const inside = family.people.filter((p) => rowOf(p.id) >= r && (centre(p.id) - x) * dir > 0 && (far - centre(p.id)) * dir > 0);
          const depth = Math.max(r, ...inside.map((p) => rowOf(p.id)));
          if (clearAt(x, r, depth)) {
            near = x;
            d = depth;
          }
        }
        if (near === undefined) continue;
        const yB = rowY(d) + cardH + 30;
        deepest = Math.max(deepest, yB + PAD);
        f.detours.push({ kx, near, far, yB });
        f.kids = f.kids.filter((x) => x !== kx);
        f.lo = Math.min(far, ...f.kids, f.fromX);
        f.hi = Math.max(far, ...f.kids, f.fromX);
      }
    }
  }

  for (const [r, fams] of famsByRow) {
    const childY = PAD + r * (cardH + ROW_GAP);
    // Give overlapping spans different heights; a family that only drops straight down needs none.
    const list = [...fams.values()].sort((a, b) => a.lo - b.lo);
    const laneEnd: number[] = [];
    for (const f of list) {
      let lane = laneEnd.findIndex((end) => end < f.lo - 10);
      if (lane < 0) lane = laneEnd.length;
      laneEnd[lane] = f.hi;
      f.lane = lane;
    }
    const lanes = Math.max(1, laneEnd.length);
    const top = childY - ROW_GAP + LANE_TOP;
    const bottom = childY - LANE_BOTTOM;
    for (const f of list) {
      const y = lanes === 1 ? (top + bottom) / 2 : top + ((bottom - top) * f.lane) / (lanes - 1);
      // The two ends of the bar turn with a rounded corner; everything between joins it square.
      const end = (x: number, dir: 1 | -1) => {
        if (f.hi - f.lo < 2 * R) return `M${x},${y}`;
        const inner = `${x + dir * R},${y}`;
        if (Math.abs(f.fromX - x) < 1 && !f.kids.some((k) => Math.abs(k - x) < 1)) return `M${x},${f.fromY}V${y - R}Q${x},${y} ${inner}`;
        return `M${x},${childY}V${y + R}Q${x},${y} ${inner}`;
      };
      const bar = f.hi - f.lo < 2 * R ? '' : `${end(f.lo, 1)}H${f.hi - R}` + end(f.hi, -1).replace(/^M/, 'M') ;
      const inside = (x: number) => x > f.lo + 1 && x < f.hi - 1;
      const count = new Map<string, number>();
      for (const g of f.groups) count.set(g, (count.get(g) ?? 0) + 1);
      const group = [...count].sort((a, b) => b[1] - a[1])[0][0];
      const straight = f.hi - f.lo < 2 * R;
      links.push({
        group,
        d:
          bar +
          (straight || inside(f.fromX) || f.kids.some((k) => Math.abs(k - f.fromX) < 1) ? `M${f.fromX},${f.fromY}V${y}` : '') +
          f.kids.filter((x) => straight || inside(x)).map((x) => `M${x},${y}V${childY}`).join('') +
          f.detours
            .map(({ kx, near, far, yB }) => {
              const dir = near > kx ? 1 : -1;
              const yT = childY - 16;
              return (
                `M${far},${y}V${yB - R}Q${far},${yB} ${far - dir * R},${yB}H${near + dir * R}Q${near},${yB} ${near},${yB - R}` +
                `V${yT + R}Q${near},${yT} ${near - dir * R},${yT}H${kx + dir * R}Q${kx},${yT} ${kx},${yT + R}V${childY}`
              );
            })
            .join(''),
      });
    }
  }

  const couples = rows.flat().filter((u) => u.ids.length === 2).map((u) => {
    const y = pos.get(u.ids[0])!.y + cardH / 2;
    return { x1: u.x + cardW, x2: u.x + cardW + GAP_IN, y };
  });

  return { pos, links, couples, width, height: Math.max(deepest, PAD * 2 + rowCount * cardH + (rowCount - 1) * ROW_GAP), cardW, cardH };
}
