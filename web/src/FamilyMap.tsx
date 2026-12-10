import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { Family, Label, Pack } from '../../kinship/src/engine.ts';
import { Avatar, ageOf } from './Avatar.tsx';
import { fitNodes } from './fit.ts';
import { ROW_GAP, layout } from './layout.ts';
import type { Layout } from './layout.ts';
import type { Side } from '../../kinship/src/sides.ts';

// The relationship chart as a map: drag to pan, wheel or pinch to zoom.

const GROUP_GAP = 110;
const TOP = 46;
const MIN_K = 0.2;
const MAX_K = 2.5;
const clamp = (k: number) => Math.min(MAX_K, Math.max(MIN_K, k));

interface View {
  x: number;
  y: number;
  k: number;
}

interface Region {
  side: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Tinted areas behind each side of the family: per row, one box around each run of neighbours on the same side. */
function regionsOf(family: Family, tree: Layout, sideOf: (id: string) => string): Region[] {
  const rows = new Map<number, { id: string; x: number }[]>();
  for (const p of family.people) {
    const at = tree.pos.get(p.id)!;
    if (!rows.has(at.y)) rows.set(at.y, []);
    rows.get(at.y)!.push({ id: p.id, x: at.x });
  }
  const out: Region[] = [];
  const padX = 22;
  const padY = ROW_GAP / 2;
  for (const [y, row] of rows) {
    row.sort((a, b) => a.x - b.x);
    let start = 0;
    for (let i = 1; i <= row.length; i++) {
      if (i < row.length && sideOf(row[i].id) === sideOf(row[start].id)) continue;
      out.push({
        side: sideOf(row[start].id),
        x: row[start].x - padX,
        y: y - padY,
        w: row[i - 1].x + tree.cardW - row[start].x + padX * 2,
        h: tree.cardH + padY * 2,
      });
      start = i;
    }
  }
  return out;
}

/** One name tag per side, on its topmost (then widest) area. */
function sideLabels(family: Family, tree: Layout, sideOf: (id: string) => string) {
  const best = new Map<string, Region>();
  for (const r of regionsOf(family, tree, sideOf)) {
    const b = best.get(r.side);
    if (!b || r.y < b.y || (r.y === b.y && r.w > b.w)) best.set(r.side, r);
  }
  return [...best.values()].map((r) => ({ side: r.side, x: r.x + 14, y: r.y - 13 }));
}

export interface MapLabels {
  zoomIn: string;
  zoomOut: string;
  fit: string;
  findMe: string;
  hint: string;
  foldAll: string;
  unfoldAll: string;
  fold: string;
  unfold: string;
  foldUp: string;
  unfoldUp: string;
  within: string[];
  withinHint: string;
}

export function FamilyMap(props: {
  groups: { title: string; family: Family }[];
  meId: string;
  meText: string;
  pack: Pack;
  compare?: Pack;
  mine: Map<string, Label>;
  theirs?: Map<string, Label>;
  selected: string;
  /** People a relationship being spelled out passes through, in order; the last ones are where it has got to. */
  trail?: string[][];
  onSelect: (id: string) => void;
  termLang: (pack: Pack) => string;
  labels: MapLabels;
  /** People whose branch can be folded, and whether it is. */
  folds?: Map<string, { folded: boolean; count: number }>;
  /** People whose elders (and everyone branching off them) can be folded away. */
  foldsUp?: Map<string, { folded: boolean; count: number }>;
  onFold?: (id: string, up: boolean) => void;
  onFoldAll?: (fold: boolean) => void;
  /** Fold down to the relatives within this many steps of kinship. */
  onFoldWithin?: (within: number) => void;
  /** The tool buttons carry long words (English): on a phone they go three to a row. */
  wideTools?: boolean;
  /** Nicknames by person id, shown under the term. */
  names?: Record<string, string>;
  /** The block of the chart each person sits in; it fixes the arrangement. */
  blockOf: (id: string) => string;
  /** The side of the family each person is on, as the person looking sees it; it picks the colours. */
  sideOf: (id: string) => Side;
  /** Names of the sides of the family, shown on their tinted areas. */
  sideNames: Record<string, string>;
  /** Parts of the frame covered by floating panels; selections are centred in what is left. */
  pad?: { left?: number; top?: number; bottom?: number };
}) {
  const { groups, meId, pack, compare, mine, theirs, selected, labels, sideOf, blockOf } = props;
  // What each node says, and a node size that holds the longest of it (see fit.ts).
  const texts = useMemo(() => {
    const script = (p: Pack) => (/^(zh|ja|ko)/.test(props.termLang(p)) ? 'cjk' : 'latin');
    const out = new Map<string, { main: string; mainClass: string; mainLang: string; sub?: string; subClass?: string; subLang?: string; nick?: string }>();
    for (const [id, l] of mine) {
      const isMe = id === meId;
      const main = isMe ? props.meText : l.term;
      const long = script(pack) === 'cjk' && main.length > 3;
      const other = isMe ? undefined : theirs?.get(id);
      out.set(id, {
        main,
        mainClass: `term main ${script(pack)} ${l.status}${long ? ' long' : ''}`,
        mainLang: props.termLang(pack),
        nick: props.names?.[id],
        ...(other && compare
          ? { sub: other.term, subClass: `term sub ${script(compare)} ${other.status}`, subLang: props.termLang(compare) }
          : {}),
      });
    }
    return out;
  }, [mine, theirs, pack, compare, meId, props.meText, props.names]);
  const { w: nodeW, h: nodeH } = useMemo(() => fitNodes([...texts.values()]), [texts]);

  // Lay each group out, then put them side by side with "me" on one line.
  const world = useMemo(() => {
    const laid = groups.map((g) => ({ ...g, tree: layout(g.family, nodeW, nodeH, blockOf, sideOf) }));
    const meY = Math.max(...laid.map((g) => g.tree.pos.get(meId)?.y ?? 0));
    let x = 0;
    const placed = laid.map((g) => {
      const dx = x;
      const dy = TOP + meY - (g.tree.pos.get(meId)?.y ?? 0);
      x += g.tree.width + GROUP_GAP;
      return { ...g, dx, dy };
    });
    return {
      groups: placed,
      width: x - GROUP_GAP,
      height: Math.max(...placed.map((g) => g.dy + g.tree.height)),
      meY: meY + TOP,
    };
  }, [groups, nodeW, nodeH, meId, sideOf, blockOf]);

  /** Centre of a node in world coordinates (the first group that has it, spouse-side ids in their own group). */
  const centreOf = useCallback(
    (id: string) => {
      for (const g of world.groups) {
        const at = g.tree.pos.get(id);
        if (at) return { x: g.dx + at.x + nodeW / 2, y: g.dy + at.y + nodeH / 2 };
      }
      return undefined;
    },
    [world, nodeW, nodeH],
  );

  const frame = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>({ x: 0, y: 0, k: 1 });
  const [smooth, setSmooth] = useState(false);
  const size = () => ({ w: frame.current?.clientWidth ?? 800, h: frame.current?.clientHeight ?? 600 });
  const pad = useRef(props.pad);
  pad.current = props.pad;
  /** The uncovered part of the frame. */
  const clear = () => {
    const { w, h } = size();
    const left = pad.current?.left ?? 0;
    const top = pad.current?.top ?? 0;
    const bottom = pad.current?.bottom ?? 0;
    return { left, top, right: w, bottom: h - bottom, cx: left + (w - left) / 2, cy: top + (h - top - bottom) / 2 };
  };

  const centreOn = useCallback(
    (id: string, k?: number, animate = true) => {
      const c = centreOf(id);
      if (!c) return;
      const { cx, cy } = clear();
      setSmooth(animate);
      setView((v) => {
        const nk = k ?? v.k;
        return { k: nk, x: cx - c.x * nk, y: cy - c.y * nk };
      });
    },
    [centreOf],
  );
  const fit = () => {
    const { w, h } = size();
    const k = clamp(Math.min((w - 24) / world.width, (h - 24) / world.height));
    setSmooth(true);
    setView({ k, x: (w - world.width * k) / 2, y: (h - world.height * k) / 2 });
  };
  const zoomAt = (cx: number, cy: number, factor: number, animate = false) => {
    setSmooth(animate);
    setView((v) => {
      const k = clamp(v.k * factor);
      return { k, x: cx - ((cx - v.x) * k) / v.k, y: cy - ((cy - v.y) * k) / v.k };
    });
  };
  const zoomButton = (factor: number) => {
    const { w, h } = size();
    zoomAt(w / 2, h / 2, factor, true);
  };

  // Open on me; keep me centred when the node size changes (language, comparison).
  const first = useRef(true);
  // When a branch is folded the chart is laid out again: keep the folded person where they were on screen.
  const anchor = useRef<{ id: string; x: number; y: number } | null>(null);
  const fold = (id: string, up: boolean) => {
    const c = centreOf(id);
    anchor.current = c ? { id, ...c } : null;
    props.onFold?.(id, up);
  };
  // Where the selected person was before the chart changed: adding someone beside them must not move them.
  const held = useRef<{ id: string; x: number; y: number } | null>(null);
  useLayoutEffect(() => {
    const a = anchor.current ?? (held.current?.id === selected ? held.current : null);
    anchor.current = null;
    const c = a && centreOf(a.id);
    if (a && c) {
      setSmooth(false);
      setView((v) => ({ ...v, x: v.x + (a.x - c.x) * v.k, y: v.y + (a.y - c.y) * v.k }));
      return;
    }
    centreOn(meId, first.current ? (size().w < 600 ? 0.7 : 0.9) : undefined, false);
    first.current = false;
  }, [world]);

  useEffect(() => {
    const c = selected ? centreOf(selected) : undefined;
    held.current = c ? { id: selected, ...c } : null;
  }, [selected, centreOf]);

  // A box picked from outside the map (the five uncles) is brought into view.
  useEffect(() => {
    const c = centreOf(selected);
    if (!c) return;
    const area = clear();
    const sx = c.x * view.k + view.x;
    const sy = c.y * view.k + view.y;
    if (sx < area.left + 50 || sx > area.right - 50 || sy < area.top + 50 || sy > area.bottom - 50) centreOn(selected);
  }, [selected]);

  // A relationship being spelled out: the chart follows it to wherever it has got to.
  const lit = useMemo(() => new Set((props.trail ?? []).flat()), [props.trail]);
  // When part of it is out of sight, the view moves (and zooms out if it must) to hold all of it, from me to the far end.
  const trailKey = [...lit].join(' ');
  useEffect(() => {
    const points = [meId, ...lit].map((id) => centreOf(id)).filter((c) => !!c);
    if (points.length < 2) return;
    // On a wide screen the zoom buttons stand down the right edge: keep clear of them too.
    const whole = clear();
    const right = whole.right - (pad.current?.left !== undefined ? 84 : 0);
    const area = { ...whole, right, cx: whole.left + (right - whole.left) / 2 };
    const mx = nodeW / 2 + 16;
    const my = nodeH / 2 + 16;
    const seen = points.every((c) => {
      const sx = c.x * view.k + view.x;
      const sy = c.y * view.k + view.y;
      return sx > area.left + mx * view.k && sx < area.right - mx * view.k && sy > area.top + my * view.k && sy < area.bottom - my * view.k;
    });
    if (seen) return;
    const x0 = Math.min(...points.map((c) => c.x)) - mx;
    const x1 = Math.max(...points.map((c) => c.x)) + mx;
    const y0 = Math.min(...points.map((c) => c.y)) - my;
    const y1 = Math.max(...points.map((c) => c.y)) + my;
    const k = clamp(Math.min(view.k, (area.right - area.left) / (x1 - x0), (area.bottom - area.top) / (y1 - y0)));
    let x = area.cx - ((x0 + x1) / 2) * k;
    let y = area.cy - ((y0 + y1) / 2) * k;
    // Too long a way to show whole even zoomed right out: the far end is what must be seen.
    const end = centreOf(props.trail?.[props.trail.length - 1]?.[0] ?? '');
    if (end) {
      x += Math.max(0, area.left + mx * k - (end.x * k + x)) - Math.max(0, end.x * k + x - (area.right - mx * k));
      y += Math.max(0, area.top + my * k - (end.y * k + y)) - Math.max(0, end.y * k + y - (area.bottom - my * k));
    }
    setSmooth(true);
    setView({ k, x, y });
  }, [trailKey]);
  const ends = useMemo(() => new Set(props.trail?.[props.trail.length - 1] ?? []), [props.trail]);

  // Wheel zoom needs a non-passive listener so the page does not scroll.
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      const unit = e.deltaMode === 1 ? 16 : 1;
      zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * unit * (e.ctrlKey ? 0.01 : 0.0018)));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  // Drag with one pointer, pinch with two.
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const dragged = useRef(false);
  const travelled = useRef(0);
  const onDown = (e: ReactPointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (pointers.current.size === 0) {
      dragged.current = false;
      travelled.current = 0;
    }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  const onMove = (e: ReactPointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const el = frame.current!;
    const r = el.getBoundingClientRect();
    const before = [...pointers.current.values()];
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const after = [...pointers.current.values()];
    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    travelled.current += Math.abs(dx) + Math.abs(dy);
    if (!dragged.current && travelled.current > 5) {
      dragged.current = true;
      el.setPointerCapture(e.pointerId);
    }
    if (!dragged.current) return;
    setSmooth(false);
    if (after.length === 1) {
      setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
    } else if (after.length === 2) {
      const dist = (p: { x: number; y: number }[]) => Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1;
      const mid = (p: { x: number; y: number }[]) => ({ x: (p[0].x + p[1].x) / 2 - r.left, y: (p[0].y + p[1].y) / 2 - r.top });
      const m0 = mid(before);
      const m1 = mid(after);
      const factor = dist(after) / dist(before);
      setView((v) => {
        const k = clamp(v.k * factor);
        return { k, x: m1.x - ((m0.x - v.x) * k) / v.k, y: m1.y - ((m0.y - v.y) * k) / v.k };
      });
    }
  };
  const onUp = (e: ReactPointerEvent) => {
    pointers.current.delete(e.pointerId);
  };

  return (
    <div
      className={`map${smooth ? ' smooth' : ''}`}
      ref={frame}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onClickCapture={(e) => {
        // A drag that ends on a node is not a click on it.
        if (dragged.current) {
          e.stopPropagation();
          dragged.current = false;
        }
      }}
      onClick={(e) => {
        // A click on the empty map closes whatever is selected.
        if (!(e.target as HTMLElement).closest('.node, .map-tools, .fold')) props.onSelect('');
      }}
    >
      <div
        className="world"
        style={{ width: world.width, height: world.height, transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})` }}
      >
        {world.groups.map((g, gi) => (
          <div key={gi} className="group" style={{ left: g.dx, top: g.dy, width: g.tree.width, height: g.tree.height }}>
            {g.title && <div className="group-title">{g.title}</div>}
            {sideLabels(g.family, g.tree, sideOf).map((l) => (
              <div key={l.side} className={`side-label ${l.side}`} style={{ left: l.x, top: l.y }}>
                {props.sideNames[l.side]}
              </div>
            ))}
            <svg width={g.tree.width} height={g.tree.height} aria-hidden="true">
              {regionsOf(g.family, g.tree, sideOf).map((r, i) => (
                <rect key={`r${i}`} className={`region ${r.side}`} x={r.x} y={r.y} width={r.w} height={r.h} rx="26" />
              ))}
              {g.tree.links.map((l, i) => (
                <path key={i} className={`link ${l.group}`} d={l.d} />
              ))}
              {g.tree.couples.map((c, i) => (
                <line key={i} x1={c.x1 - 6} x2={c.x2 + 6} y1={c.y} y2={c.y} />
              ))}
            </svg>
            {g.family.people.map((p) => {
              const at = g.tree.pos.get(p.id)!;
              const isMe = p.id === meId;
              const text = texts.get(p.id)!;
              const above = Math.round((world.meY - (g.dy + at.y)) / (nodeH + ROW_GAP));
              const cls = ['node', isMe ? 'ego' : '', p.id === selected ? 'selected' : '', lit.has(p.id) ? 'lit' : '', ends.has(p.id) ? 'reached' : ''].filter(Boolean).join(' ');
              return (
                <button
                  key={p.id}
                  className={cls}
                  style={{ left: at.x, top: at.y, width: nodeW, height: nodeH }}
                  onClick={() => props.onSelect(p.id)}
                >
                  <Avatar sex={p.sex} age={ageOf(above)} side={isMe ? 'self' : sideOf(p.id)} />
                  <span className={text.mainClass} lang={text.mainLang}>
                    {text.main}
                  </span>
                  {text.sub && (
                    <span className={text.subClass} lang={text.subLang}>
                      {text.sub}
                    </span>
                  )}
                  {text.nick && <span className="nick">{text.nick}</span>}
                </button>
              );
            })}
            {[...(props.folds ?? [])].map(([id, f]) => {
              const at = g.tree.pos.get(id);
              if (!at) return null;
              // A couple's button sits under the gap between them, where their line comes down.
              const partner = g.family.couples
                .filter((c) => c.includes(id))
                .map((c) => g.tree.pos.get(c[0] === id ? c[1] : c[0]))
                .find((q) => q && q.y === at.y && Math.abs(q.x - at.x) < nodeW * 1.5);
              const x = partner ? (at.x + partner.x) / 2 + nodeW / 2 : at.x + nodeW / 2;
              return (
                <button
                  key={`fold-${id}`}
                  className={`fold${f.folded ? ' folded' : ''}`}
                  style={{ left: x, top: at.y + nodeH }}
                  onClick={() => fold(id, false)}
                  aria-label={f.folded ? labels.unfold : labels.fold}
                  title={f.folded ? labels.unfold : labels.fold}
                >
                  {f.folded ? `+${f.count}` : '−'}
                </button>
              );
            })}
            {[...(props.foldsUp ?? [])].map(([id, f]) => {
              const at = g.tree.pos.get(id);
              if (!at) return null;
              return (
                <button
                  key={`foldup-${id}`}
                  className={`fold up${f.folded ? ' folded' : ''}`}
                  style={{ left: at.x + nodeW / 2, top: at.y }}
                  onClick={() => fold(id, true)}
                  aria-label={f.folded ? labels.unfoldUp : labels.foldUp}
                  title={f.folded ? labels.unfoldUp : labels.foldUp}
                >
                  {f.folded ? `+${f.count}` : '−'}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div className={`map-tools${props.wideTools ? ' wide' : ''}`} onPointerDown={(e) => e.stopPropagation()}>
        <button className="zoom" onClick={() => zoomButton(1.3)} aria-label={labels.zoomIn} title={labels.zoomIn}>
          +
        </button>
        <button className="zoom" onClick={() => zoomButton(1 / 1.3)} aria-label={labels.zoomOut} title={labels.zoomOut}>
          −
        </button>
        <button className="text" onClick={fit}>
          {labels.fit}
        </button>
        <button className="text" onClick={() => centreOn(meId, Math.max(view.k, 0.9))}>
          {labels.findMe}
        </button>
        {props.onFoldWithin &&
          [1, 2].map((n) => (
            <button key={n} className="text" onClick={() => props.onFoldWithin!(n)} title={labels.withinHint}>
              {labels.within[n - 1]}
            </button>
          ))}
        {props.onFoldAll && (
          <>
            <button className="text" onClick={() => props.onFoldAll!(true)}>
              {labels.foldAll}
            </button>
            <button className="text" onClick={() => props.onFoldAll!(false)}>
              {labels.unfoldAll}
            </button>
          </>
        )}
      </div>
      <p className="map-hint">{labels.hint}</p>
    </div>
  );
}
