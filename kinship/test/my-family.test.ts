import { test } from 'node:test';
import assert from 'node:assert/strict';
import { labelFor } from '../src/engine.ts';
import { chartFamily } from '../src/chart-family.ts';
import { ME_ONLY, applyEdits, cleanEdits, nextId, noEdits, removePerson } from '../src/my-family.ts';
import type { Edits } from '../src/my-family.ts';
import { folding } from '../src/fold.ts';
import { zhTW } from '../src/packs/zh-TW.ts';
import { enUS } from '../src/packs/en-US.ts';

const z = (e: Edits, id: string, ego = 'me') => labelFor(applyEdits(chartFamily, e).family, ego, id, zhTW).term;
const add = (e: Edits, of: string, rel: Edits['added'][number]['rel']): [Edits, string] => {
  const id = nextId(e);
  return [{ ...e, added: [...e.added, { id, of, rel }] }, id];
};

test('with no edits the family is the standard chart', () => {
  const { family } = applyEdits(chartFamily, noEdits());
  assert.deepEqual(family.people.map((p) => p.id), chartFamily.people.map((p) => p.id));
  assert.deepEqual(family.couples, chartFamily.couples);
});

test('a third uncle on my mother’s side is still 舅舅, older or younger than her', () => {
  let [e, older] = add(noEdits(), 'm', 'eb');
  let younger: string;
  [e, younger] = add(e, 'm', 'yb');
  assert.equal(z(e, older), '舅舅');
  assert.equal(z(e, younger), '舅舅');
  assert.equal(labelFor(applyEdits(chartFamily, e).family, 'm', older, zhTW).term, '哥哥');
  assert.equal(labelFor(applyEdits(chartFamily, e).family, 'm', younger, zhTW).term, '弟弟');
  assert.equal(labelFor(applyEdits(chartFamily, e).family, 'me', older, enUS).term, 'uncle');
});

test('brothers of my father are 伯父 or 叔叔 by age, and several can be added in a row', () => {
  let [e, a] = add(noEdits(), 'f', 'eb');
  let b: string, c: string;
  [e, b] = add(e, 'f', 'eb');
  [e, c] = add(e, 'f', 'yb');
  assert.deepEqual([z(e, a), z(e, b), z(e, c)], ['伯父', '伯父', '叔叔']);
  const births = applyEdits(chartFamily, e).family.people.filter((p) => [a, b, c, 'f'].includes(p.id)).map((p) => p.birth);
  assert.equal(new Set(births).size, 4);
});

test('added husbands, wives and children take their terms from where they stand', () => {
  let [e, sister] = add(noEdits(), 'me', 'yz');
  let husband: string, son: string, wife: string, kid: string;
  [e, husband] = add(e, sister, 'sp');
  [e, son] = add(e, sister, 's');
  assert.deepEqual([z(e, sister), z(e, husband), z(e, son)], ['妹妹', '妹夫', '外甥']);
  [e, wife] = add(e, 'bd', 'sp');
  assert.equal(z(e, wife), '姪女婿');
  [e, kid] = add(e, 'me', 'd');
  assert.equal(z(e, kid), '女兒');
  assert.equal(z(e, kid, 'sp'), '女兒');
  const mine = applyEdits(chartFamily, e);
  assert.equal(mine.rootOf(son), 'me');
  assert.ok(!mine.canAdd(sister).includes('sp'));
  assert.ok(mine.canAdd('bd').length > 0);
});

test('someone who married in can be given a brother', () => {
  const [e, brother] = add(noEdits(), 'f_eb_w', 'yb');
  const { family } = applyEdits(chartFamily, e);
  assert.equal(labelFor(family, 'f_eb_w', brother, zhTW).term, '弟弟');
  assert.equal(labelFor(family, 'tang_e_s', brother, zhTW).term, '舅舅');
});

test('a relative I do not have leaves the chart, with the family that came through them', () => {
  const e = removePerson(noEdits(), 'f_eb');
  const { family } = applyEdits(chartFamily, e);
  assert.ok(!family.people.some((p) => p.id === 'f_eb'));
  const shown = folding(family, ['me', 'sp']).visible(new Set()).people.map((p) => p.id);
  for (const id of ['f_eb', 'f_eb_w', 'tang_e_s', 'tang_e_s_s']) assert.ok(!shown.includes(id), id);
  for (const id of ['f_yb', 'f', 'ff', 'tang_y_s']) assert.ok(shown.includes(id), id);
  // Centred on me, those cut off are not in the family at all, so nothing can find them.
  const mine = applyEdits(chartFamily, e, 'me').family.people.map((p) => p.id);
  assert.deepEqual([...mine].sort(), [...shown].sort());
  assert.equal(applyEdits(chartFamily, noEdits(), 'me').family.people.length, chartFamily.people.length);
});

test('removing an added person forgets them; removing twice changes nothing', () => {
  let [e, id] = add({ ...noEdits(), names: { x1: '阿明' } }, 'me', 'eb');
  e = removePerson(e, id);
  assert.deepEqual(e, noEdits());
  const once = removePerson(noEdits(), 'm_z');
  assert.deepEqual(removePerson(once, 'm_z'), once);
});

test('stored edits are cleaned before use', () => {
  const e = cleanEdits({
    names: { m_b: '  大舅  ', f: 123, ff: 'x'.repeat(50) },
    removed: ['a', 'a', 5],
    added: [{ id: 'x1', of: 'me', rel: 'eb' }, { id: 'x1', of: 'me', rel: 'yb' }, { id: 'bad', of: 'me', rel: 'eb' }, { id: 'x2', of: 'me', rel: 'cousin' }, null],
  });
  assert.deepEqual(e.names, { m_b: '大舅', ff: 'x'.repeat(12) });
  assert.deepEqual(e.removed, ['a']);
  assert.deepEqual(e.added, [{ id: 'x1', of: 'me', rel: 'eb' }]);
  assert.deepEqual(cleanEdits('junk'), noEdits());
  // An edit that points at nobody is skipped.
  assert.equal(applyEdits(chartFamily, { ...noEdits(), added: [{ id: 'x1', of: 'nobody', rel: 's' }] }).family.people.length, chartFamily.people.length);
});

test('a family of my own starts with me and grows outwards', () => {
  let e = noEdits();
  const grow = (of: string, rel: Edits['added'][number]['rel']) => {
    const id = nextId(e);
    e = { ...e, added: [...e.added, { id, of, rel }] };
    return id;
  };
  const t = (id: string, ego = 'me') => labelFor(applyEdits(ME_ONLY, e, 'me').family, ego, id, zhTW).term;
  assert.deepEqual(applyEdits(ME_ONLY, e, 'me').canAdd('me'), ['f', 'm', 'sp', 'eb', 'yb', 'ez', 'yz', 's', 'd']);

  const sister = grow('me', 'yz'); // before any parent: tied by a stand-in
  const dad = grow('me', 'f');
  const mum = grow('me', 'm');
  assert.deepEqual([t(sister), t(dad), t(mum)], ['妹妹', '爸爸', '媽媽']);
  assert.equal(t(sister, dad), '女兒');
  assert.equal(t(mum, dad), '太太');
  assert.ok(!applyEdits(ME_ONLY, e, 'me').canAdd('me').includes('f'));
  assert.ok(!applyEdits(ME_ONLY, e, 'me').canAdd(sister).includes('m'));

  const uncle = grow(dad, 'eb');
  const aunt = grow(uncle, 'sp');
  const cousin = grow(uncle, 's');
  const grandpa = grow(dad, 'f');
  const mumsBrother = grow(mum, 'yb');
  const grandma = grow(mum, 'm');
  const wife = grow('me', 'sp');
  const son = grow('me', 's');
  const fatherInLaw = grow(wife, 'f');
  assert.deepEqual(
    [uncle, aunt, cousin, grandpa, mumsBrother, grandma, wife, son, fatherInLaw].map((id) => t(id)),
    ['伯父', '伯母', '堂哥', '爺爺', '舅舅', '外婆', '太太', '兒子', '岳父'],
  );
  assert.equal(t(uncle, grandpa), '兒子');
  assert.equal(t(mumsBrother, grandma), '兒子');

  // Everyone added is drawn, also those tied to the rest only by a stand-in parent.
  {
    let lone = noEdits();
    for (const [of, rel] of [['me', 'f'], ['x1', 'eb'], ['x2', 'sp'], ['x2', 's']] as const) lone = { ...lone, added: [...lone.added, { id: nextId(lone), of, rel }] };
    const fam = applyEdits(ME_ONLY, lone, 'me').family;
    assert.equal(folding(fam, ['me']).visible(new Set()).people.length, 5);
    assert.equal(labelFor(fam, 'me', 'x2', zhTW).term, '伯父');
  }

  // The order people are added in does not decide who stands where.
  {
    let any = noEdits();
    const seq = [['me', 'f'], ['x1', 'eb'], ['x2', 'sp'], ['me', 'yz'], ['me', 'm'], ['x5', 'eb'], ['me', 'sp'], ['x7', 'yb'], ['x1', 'yb']] as const;
    for (const [of, rel] of seq) any = { ...any, added: [...any.added, { id: nextId(any), of, rel }] };
    const ids = applyEdits(ME_ONLY, any, 'me').family.people.map((p) => p.id);
    // 伯父 伯母 叔叔 爸爸 媽媽 舅舅 / 妹妹 我 太太 小舅子
    assert.deepEqual(ids, ['x2', 'x3', 'x9', 'x1', 'x5', 'x6', 'x4', 'me', 'x7', 'x8']);
    // A cousin added last still stands under 伯父, to the left of my sister and me.
    for (const [of, rel] of [['x2', 's'], ['x6', 'd'], ['x1', 'f'], ['x5', 'm']] as const) any = { ...any, added: [...any.added, { id: nextId(any), of, rel }] };
    const rows = applyEdits(ME_ONLY, any, 'me').family.people.map((p) => p.id);
    assert.deepEqual(rows, ['x12', 'x13', 'x2', 'x3', 'x9', 'x1', 'x5', 'x6', 'x10', 'x4', 'me', 'x7', 'x8', 'x11']);
  }

  // Left to right: father's side, the two of them, mother's side; the wife's father after her.
  const order = applyEdits(ME_ONLY, e, 'me').family.people.map((p) => p.id);
  const at = (id: string) => order.indexOf(id);
  assert.ok(at(uncle) < at(dad) && at(dad) < at(mum) && at(mum) < at(mumsBrother));
  assert.ok(at(grandpa) < at(grandma));

  // Taking my uncle away takes his wife and son with him, and nobody else.
  const less = removePerson({ ...e, names: { [aunt]: '大伯母', [dad]: '老爸' } }, uncle);
  const left = applyEdits(ME_ONLY, less, 'me').family.people.map((p) => p.id);
  for (const id of [uncle, aunt, cousin]) assert.ok(!left.includes(id), id);
  assert.equal(left.length, order.length - 3);
  assert.deepEqual(less.names, { [dad]: '老爸' });
  assert.deepEqual(less.removed, []);
});
