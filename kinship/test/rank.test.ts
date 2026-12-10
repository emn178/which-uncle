import test from 'node:test';
import assert from 'node:assert/strict';
import { labelAll } from '../src/engine.ts';
import { chartFamily } from '../src/chart-family.ts';
import { ME_ONLY, applyEdits, cleanEdits, noEdits, removePerson } from '../src/my-family.ts';
import type { AddRel, Edits } from '../src/my-family.ts';
import { zhTW } from '../src/packs/zh-TW.ts';
import { enUS } from '../src/packs/en-US.ts';

function build(steps: [string, AddRel][]) {
  const edits: Edits = noEdits();
  steps.forEach(([of, rel], i) => edits.added.push({ id: `x${i + 1}`, of, rel }));
  return applyEdits(ME_ONLY, edits, 'me').family;
}
const terms = (steps: [string, AddRel][], pack = zhTW) => {
  const family = build(steps);
  const labels = labelAll(family, 'me', pack);
  return family.people.filter((p) => p.id !== 'me').map((p) => labels.get(p.id)!.term);
};

test('two older brothers of father are 大伯 and 二伯, in the order they were added', () => {
  assert.deepEqual(terms([['me', 'f'], ['x1', 'eb'], ['x1', 'eb']]), ['大伯', '二伯', '爸爸']);
});

test('one 伯父 and one 叔叔 keep their plain terms', () => {
  assert.deepEqual(terms([['me', 'f'], ['x1', 'eb'], ['x1', 'yb']]).sort(), ['伯父', '叔叔', '爸爸'].sort());
});

test('father counts among his brothers: two younger ones are 二叔 and 三叔', () => {
  const t = terms([['me', 'f'], ['x1', 'yb'], ['x1', 'yb']]);
  assert.deepEqual([...t].sort(), ['三叔', '二叔', '爸爸'].sort());
});

test('wives follow their husbands: 大伯母, 二伯母', () => {
  const t = terms([['me', 'f'], ['x1', 'eb'], ['x1', 'eb'], ['x2', 'sp'], ['x3', 'sp']]);
  assert.deepEqual(t, ['大伯', '大伯母', '二伯', '二伯母', '爸爸']);
});

test("mother's brothers and sisters: 大舅 二舅, 大姨 三姨 with mother second", () => {
  const t = terms([['me', 'm'], ['x1', 'eb'], ['x1', 'yb'], ['x1', 'ez'], ['x1', 'yz']]);
  assert.deepEqual([...t].sort(), ['大舅', '二舅', '大姨', '三姨', '媽媽'].sort());
});

test('my own older brothers and sisters: 大哥 二哥, one 姊姊 stays plain', () => {
  const t = terms([['me', 'eb'], ['me', 'eb'], ['me', 'ez'], ['me', 'yb'], ['me', 'yb']]);
  assert.deepEqual([...t].sort(), ['大哥', '二哥', '姊姊', '弟弟', '弟弟'].sort());
});

test('English has no birth order, and the standard chart is unchanged', () => {
  assert.deepEqual(terms([['me', 'f'], ['x1', 'eb'], ['x1', 'eb']], enUS), ['uncle', 'uncle', 'father']);
  for (const ego of ['me', 's', 'f']) for (const l of labelAll(chartFamily, ego, zhTW).values()) assert.equal(l.plain, undefined);
});

test('a cousin can be said to be older or younger than me, whatever the order of adding', () => {
  const edits: Edits = noEdits();
  ([['me', 'f'], ['x1', 'eb'], ['x2', 's'], ['x2', 'd'], ['x1', 'yb'], ['x5', 's']] as [string, AddRel][]).forEach(([of, rel], i) =>
    edits.added.push({ id: `x${i + 1}`, of, rel }),
  );
  const term = (e: Edits, id: string) => labelAll(applyEdits(ME_ONLY, e, 'me').family, 'me', zhTW).get(id)!.term;
  for (const id of ['x3', 'x4', 'x6']) {
    const older = term({ ...edits, ages: { [id]: 'e' } }, id);
    const younger = term({ ...edits, ages: { [id]: 'y' } }, id);
    assert.deepEqual([older, younger], id === 'x4' ? ['堂姊', '堂妹'] : ['堂哥', '堂弟']);
  }
  // Both said to be older: they keep their own order, and their parents stay who they were.
  const both = applyEdits(ME_ONLY, { ...edits, ages: { x3: 'e', x4: 'e', x6: 'e' } }, 'me').family;
  const birth = (id: string) => both.people.find((p) => p.id === id)!.birth!;
  assert.ok(birth('x3') < birth('x4') && birth('x4') < 1970);
  assert.equal(labelAll(both, 'me', zhTW).get('x2')!.term, '伯父');
  assert.equal(cleanEdits({ added: edits.added, ages: { x3: 'e', x9: 'y', x4: 'z' } }).ages.x3, 'e');
  assert.deepEqual(Object.keys(cleanEdits({ added: edits.added, ages: { x3: 'e', x9: 'y', x4: 'z' } }).ages), ['x3']);
  assert.deepEqual(removePerson({ ...edits, ages: { x3: 'e' } }, 'x2').ages, {});
});

test("my wife's cousin is compared with her, not with me", () => {
  const edits: Edits = noEdits();
  ([['me', 'sp'], ['x1', 'f'], ['x2', 'eb'], ['x3', 's']] as [string, AddRel][]).forEach(([of, rel], i) => edits.added.push({ id: `x${i + 1}`, of, rel }));
  const term = (age: 'e' | 'y', ego: string) => labelAll(applyEdits(ME_ONLY, { ...edits, ages: { x4: age } }, 'me').family, ego, zhTW).get('x4')!.term;
  assert.deepEqual([term('e', 'me'), term('y', 'me')], ['堂哥', '堂弟']);
  assert.deepEqual([term('e', 'x1'), term('y', 'x1')], ['堂哥', '堂弟']);
});
