import test from 'node:test';
import assert from 'node:assert/strict';
import { chartFamily as family, CHART_ME as me } from '../src/chart-family.ts';
import { zhTW } from '../src/packs/zh-TW.ts';
import { enUS } from '../src/packs/en-US.ts';
import { labelAll } from '../src/engine.ts';
import { search, searchIndex, searchChain } from '../src/search.ts';
import { folding, foldsWithin, degrees } from '../src/fold.ts';

const packs = [zhTW, enUS];
const terms = labelAll(family, me, zhTW);
const called = (q: string) => searchChain(family, me, packs, q).map((h) => terms.get(h.id)?.term);

test('a relationship said link by link is found', () => {
  assert.deepEqual(called('老婆的爸爸'), ['岳父']);
  assert.deepEqual(called('太太的媽媽'), ['岳母']);
  assert.deepEqual(called("wife's father"), ['岳父']);
  assert.ok(called('爸爸的哥哥的兒子').every((t) => t?.startsWith('堂')));
  assert.ok(called('爸爸的哥哥的兒子').length > 0);
});

test('the chart has one aunt on each side: she answers to elder and younger sister alike', () => {
  assert.deepEqual(called('老婆的爸爸的妹妹'), called('老婆的爸爸的姊姊'));
  assert.equal(called('老婆的爸爸的妹妹').length, 1);
  assert.deepEqual(called('爸爸的妹妹'), ['姑姑']);
  assert.deepEqual(called('媽媽的姊姊的老公'), ['姨丈']);
  assert.deepEqual(called('爸爸的弟弟的老婆'), ['嬸嬸']);
  assert.deepEqual(called('老婆的媽媽的哥哥'), ['舅舅']);
  assert.deepEqual(called('老婆的爸爸的哥哥的老婆'), ['伯母']);
  assert.deepEqual(called('老婆的爸爸的妹妹的老公'), ['姑丈']);
});

test('one word, or a link nobody matches, gives nothing', () => {
  assert.deepEqual(called('岳父'), []);
  assert.deepEqual(called('老婆的火星人'), []);
});

test('degrees follow the civil-law count', () => {
  const d = degrees(family, me);
  const of = (q: string) => d.get(search(searchIndex(family, me, packs), q)[0].id);
  assert.equal(of('爸爸'), 1);
  assert.equal(of('兒子'), 1);
  assert.equal(of('岳父'), 1);
  assert.equal(of('哥哥'), 2);
  assert.equal(of('爺爺'), 2);
  assert.equal(of('孫子'), 2);
  assert.equal(of('伯父'), 3);
  assert.equal(of('堂哥'), 4);
});

test('folding to a degree keeps everyone that close and hides the far branches', () => {
  const partner = family.couples.find((c) => c.includes(me))?.find((x) => x !== me);
  const fold = folding(family, partner ? [me, partner] : [me]);
  const d = degrees(family, me);
  for (const within of [1, 2]) {
    const f = foldsWithin(family, me, fold, within);
    const hidden = fold.hidden(new Set(f.down), new Set(f.up));
    for (const p of family.people) if ((d.get(p.id) ?? 99) <= within) assert.ok(!hidden.has(p.id), `${terms.get(p.id)?.term} stays at ${within}`);
    const left = family.people.filter((p) => !hidden.has(p.id));
    const extra = left.filter((p) => (d.get(p.id) ?? 99) > within).map((p) => terms.get(p.id)?.term);
    console.log(within, 'shown', left.length, 'of', family.people.length, 'extra:', extra.join(' '));
    assert.ok(left.length < family.people.length / 2);
  }
});
