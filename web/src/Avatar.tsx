import type { Sex } from '../../kinship/src/engine.ts';

/** Which branch of the family a position belongs to; picks the avatar's colours. */
export type Side = 'self' | 'paternal' | 'maternal' | 'spouse';
/** Rough age, from how many generations above or below me the position is. */
export type Age = 'elder' | 'senior' | 'adult' | 'young' | 'child';

const SIDE: Record<Side, { bg: string; shirt: string }> = {
  self: { bg: '#f3e2b8', shirt: '#c8962e' },
  paternal: { bg: '#cfe0ee', shirt: '#4f7ea8' },
  maternal: { bg: '#f3d3cf', shirt: '#b8574c' },
  spouse: { bg: '#d3e6d0', shirt: '#5c8f5a' },
};
const HAIR: Record<Age, string> = {
  elder: '#f1efeb',
  senior: '#9b958e',
  adult: '#2e2622',
  young: '#3b2a1f',
  child: '#4a3324',
};
const SKIN = '#f6d7b8';
const LINE = '#5a4636';

/** A small drawn face: hair and details change with sex and generation. */
export function Avatar({ sex, age, side }: { sex: Sex; age: Age; side: Side }) {
  const { bg, shirt } = SIDE[side];
  const hair = HAIR[age];
  const old = age === 'elder' || age === 'senior';
  const child = age === 'child';
  const headY = child ? 25 : 23;
  const headR = child ? 11 : 10;
  return (
    <svg className="avatar" viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" fill={bg} />
      {/* hair behind the head */}
      {sex === 'F' && !old && !child && <path d="M11 40V24c0-9 6-15 13-15s13 6 13 15v16z" fill={hair} />}
      {sex === 'F' && old && <circle cx="24" cy="9.5" r="5" fill={hair} />}
      {sex === 'F' && child && (
        <>
          <circle cx="11.5" cy="21" r="4.5" fill={hair} />
          <circle cx="36.5" cy="21" r="4.5" fill={hair} />
        </>
      )}
      {/* shoulders */}
      <path d="M5 52c0-11 8-16 19-16s19 5 19 16z" fill={shirt} />
      <rect x="21" y="31" width="6" height="7" rx="2" fill={SKIN} />
      {/* head and ears */}
      <circle cx={24 - headR} cy={headY + 1} r="2" fill={SKIN} />
      <circle cx={24 + headR} cy={headY + 1} r="2" fill={SKIN} />
      <circle cx="24" cy={headY} r={headR} fill={SKIN} />
      {/* hair on top */}
      {sex === 'M' && age === 'elder' && (
        <path d="M14 22c0-3 1-6 3-8-1 3-1 5-1 8zM34 22c0-3-1-6-3-8 1 3 1 5 1 8z" fill={hair} stroke={hair} strokeWidth="1.5" />
      )}
      {sex === 'M' && age !== 'elder' && (
        <path
          d={child ? 'M13 24c0-8 5-12 11-12s11 4 11 12c-3-4-6-5-11-5s-8 1-11 5z' : 'M14 21c0-7 4-11 10-11s10 4 10 11c-2-3-5-5-10-5s-8 2-10 5z'}
          fill={hair}
        />
      )}
      {sex === 'F' && (
        <path
          d={child ? 'M13 24c0-8 5-12 11-12s11 4 11 12c-4-4-8-5-11-5s-7 1-11 5z' : 'M14 22c0-8 4-12 10-12s10 4 10 12c-3-5-7-6-12-4-3 1-6 2-8 4z'}
          fill={hair}
        />
      )}
      {/* face */}
      <circle cx="20" cy={headY + 0.5} r="1.2" fill={LINE} />
      <circle cx="28" cy={headY + 0.5} r="1.2" fill={LINE} />
      <path d={`M20.5 ${headY + 4.5}q3.5 3 7 0`} fill="none" stroke={LINE} strokeWidth="1.2" strokeLinecap="round" />
      {(child || age === 'young') && (
        <>
          <circle cx="17.5" cy={headY + 3.5} r="1.8" fill="#f2a79c" opacity="0.7" />
          <circle cx="30.5" cy={headY + 3.5} r="1.8" fill="#f2a79c" opacity="0.7" />
        </>
      )}
      {age === 'elder' && (
        <g fill="none" stroke={LINE} strokeWidth="1">
          <circle cx="20" cy={headY + 0.5} r="3" />
          <circle cx="28" cy={headY + 0.5} r="3" />
          <path d={`M23 ${headY + 0.5}h2`} />
        </g>
      )}
      {sex === 'M' && age === 'senior' && (
        <path d={`M20.5 ${headY + 3.3}q3.5 -1.6 7 0`} fill="none" stroke={hair} strokeWidth="1.6" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function sideOf(id: string): Side {
  if (id.startsWith('sp_')) return 'spouse';
  if (id === 'f' || /^(ff|fm|f_|tang|biao_g)/.test(id)) return 'paternal';
  if (id === 'm' || /^(mf|mm|m_|biao_j|biao_y)/.test(id)) return 'maternal';
  return 'self';
}

export function ageOf(generationsAboveMe: number): Age {
  if (generationsAboveMe >= 2) return 'elder';
  if (generationsAboveMe === 1) return 'senior';
  if (generationsAboveMe === 0) return 'adult';
  if (generationsAboveMe === -1) return 'young';
  return 'child';
}
