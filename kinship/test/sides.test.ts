import { test } from 'node:test';
import assert from 'node:assert/strict';
import { labelFor } from '../src/engine.ts';
import { chartFamily, chartSideOf } from '../src/chart-family.ts';
import { sidesFor } from '../src/sides.ts';
import { folding } from '../src/fold.ts';
import { zhTW } from '../src/packs/zh-TW.ts';

test('seen from the middle of the chart, the sides are the blocks the chart is drawn in', () => {
  const sides = sidesFor(chartFamily, 'me');
  for (const p of chartFamily.people) assert.equal(sides.get(p.id), chartSideOf(p.id), p.id);
});

test('seen from my mother, the sides are hers', () => {
  const sides = sidesFor(chartFamily, 'm');
  const expected: Record<string, string> = {
    m: 'self', mf: 'paternal', mf_eb: 'paternal', mff: 'paternal', mm: 'maternal', mm_z: 'maternal', mmf: 'maternal',
    f: 'self', ff: 'spouse', f_eb: 'spouse', tang_e_s: 'spouse',
    m_b: 'self', m_b_w: 'self', biao_j_s: 'self', me: 'self', eb: 'self', eb_w: 'self', sp: 'self', ss: 'self',
    sp_f: 'other', sp_eb: 'other',
  };
  for (const [id, side] of Object.entries(expected)) assert.equal(sides.get(id), side, id);
});

test('the terms follow whoever is looking', () => {
  const z = (ego: string, id: string) => labelFor(chartFamily, ego, id, zhTW).term;
  assert.equal(z('m', 'me'), '兒子');
  assert.equal(z('m', 'f'), '先生');
  assert.equal(z('m', 'm_b'), '弟弟');
  assert.equal(z('m', 'mf'), '爸爸');
  assert.equal(z('m', 'fm'), '婆婆');
  assert.equal(z('m', 'sp'), '媳婦');
  assert.equal(z('s', 'me'), '爸爸');
  assert.equal(z('s', 'eb'), '伯父');
  assert.equal(z('s', 'f'), '爺爺');
  assert.equal(z('s', 'sp_f'), '外公');
  assert.equal(z('s', 'sp_eb'), '舅舅');
});

test('folding keeps the direct line of whoever is looking', () => {
  const f = folding(chartFamily, ['m', 'f']);
  const hidden = f.hidden(new Set(f.all), new Set(f.countsUp.keys()));
  assert.deepEqual(chartFamily.people.map((p) => p.id).filter((id) => !hidden.has(id)).sort(), ['f', 'm']);
});
