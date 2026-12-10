import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chartFamily, CHART_UNCLES } from '../src/chart-family.ts';
import { enUS } from '../src/packs/en-US.ts';
import { zhTW } from '../src/packs/zh-TW.ts';
import { search, searchIndex } from '../src/search.ts';

const index = searchIndex(chartFamily, 'me', [zhTW, enUS]);
const ids = (q: string, limit?: number) => search(index, q, limit).map((h) => h.id);

test('a term finds the person, in either language', () => {
  // My own uncle, and my spouse's, whom I call the same by convention.
  assert.deepEqual(ids('舅舅'), ['m_b', 'sp_m_b']);
  // Whole-word matches come before longer words that contain it (姨丈 before 姨丈公).
  // My spouse's is drawn too, and I call him the same.
  assert.deepEqual(ids('姨丈').slice(0, 2), ['m_z_h', 'sp_m_z_h']);
  assert.equal(search(index, '姨丈')[2].rank, 1);
  // "uncle": exact matches come first and include all five of my own uncles.
  const exact = search(index, 'uncle', 50).filter((h) => h.rank === 0).map((h) => h.id);
  for (const id of CHART_UNCLES) assert.ok(exact.includes(id), id);
  assert.ok(search(index, 'uncle', 50).some((h) => h.rank === 2), 'great-uncle and the like follow');
});

test('spoken forms, written forms and variants are found too', () => {
  assert.deepEqual(ids('阿公').sort(), ['ff', 'mf', 'sp_ff', 'sp_mf']);
  assert.equal(ids('祖父')[0], 'ff');
  assert.ok(ids('阿祖').includes('fff'));
  assert.equal(search(index, '阿公')[0].matched, '阿公');
});

test('the relationship itself can be typed', () => {
  assert.equal(ids('媽媽的弟弟')[0], 'm_b');
  assert.equal(ids("father's older brother")[0], 'f_eb');
});

test('case, hyphens and partial words do not matter', () => {
  assert.deepEqual(ids('Great Grandson'), ids('great-grandson'));
  assert.ok(ids('great-grandson').length > 0);
  assert.ok(ids('堂').length > 5);
  assert.deepEqual(ids('  '), []);
  assert.deepEqual(ids('zzz'), []);
  assert.equal(ids('堂', 3).length, 3);
});
