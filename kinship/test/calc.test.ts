import test from 'node:test';
import assert from 'node:assert/strict';
import { zhTW } from '../src/packs/zh-TW.ts';
import { enUS } from '../src/packs/en-US.ts';
import { readChain, trail, work } from '../src/chain.ts';
import { chartFamily } from '../src/chart-family.ts';
import type { Sex } from '../src/engine.ts';

const packs = [zhTW, enUS];
const calc = (q: string, sex: Sex = 'M', pack = zhTW) => {
  const links = readChain(packs, q, { 另一半: 'sp', spouse: 'sp' });
  return links ? work(pack, links, sex) : null;
};
const terms = (q: string, sex: Sex = 'M', pack = zhTW) => calc(q, sex, pack)?.map((r) => r.label.term);
const backs = (q: string, sex: Sex = 'M', pack = zhTW) => calc(q, sex, pack)?.map((r) => r.back.term);

test('a term is worked out for someone no chart draws', () => {
  assert.deepEqual(terms('爸爸的爸爸的妹妹的女兒'), ['表姑']);
  assert.deepEqual(backs('爸爸的爸爸的妹妹的女兒'), ['表姪']);
  assert.deepEqual(terms('媽媽的姊姊的女兒的兒子'), ['表甥']);
  assert.deepEqual(terms('女兒的老公的爸爸'), ['親家公']);
});

test('a cousin is given both ways, older and younger than me', () => {
  const r = calc('爸爸的哥哥的兒子')!;
  assert.deepEqual(r.map((x) => [x.age, x.label.term, x.back.term]), [['e', '堂哥', '堂弟'], ['y', '堂弟', '堂哥']]);
  assert.deepEqual(terms('爸爸的哥哥的兒子的老婆'), ['堂嫂', '堂弟媳']);
  // 表姑 is 表姑 at any age: one reading.
  assert.equal(calc('爸爸的爸爸的妹妹的女兒')!.length, 1);
});

test('chains that come back around are reduced', () => {
  assert.deepEqual(terms('哥哥的爸爸'), ['爸爸']);
  assert.deepEqual(terms('媽媽的老公'), ['爸爸']);
  assert.deepEqual(terms('兒子的媽媽'), ['太太']);
  assert.deepEqual(terms('老婆的兒子'), ['兒子']);
  assert.deepEqual(terms('兒子的哥哥'), ['兒子']);
  assert.deepEqual(terms('老婆的老公'), ['我']);
  assert.deepEqual(terms('爸爸的兒子'), ['我', '哥哥', '弟弟']);
  assert.deepEqual(terms('爸爸的女兒'), ['姊姊', '妹妹']);
  assert.deepEqual(terms('哥哥的哥哥'), ['哥哥']);
  assert.deepEqual(terms('哥哥的弟弟'), ['我', '哥哥', '弟弟']);
});

test('in-laws: a term of their own, or the one my husband or wife uses', () => {
  assert.deepEqual(terms('老婆的爸爸'), ['岳父']);
  assert.deepEqual(terms('另一半的媽媽'), ['岳母']);
  assert.deepEqual(terms('老公的爸爸', 'F'), ['公公']);
  assert.deepEqual(backs('老公的爸爸', 'F'), ['媳婦']);
  const aunt = calc('老婆的爸爸的哥哥的老婆')!;
  assert.deepEqual(aunt.map((r) => [r.label.term, r.label.status]), [['伯母', 'follow']]);
});

test('what cannot be, or is not a chain, gives nothing', () => {
  assert.deepEqual(terms('老公的爸爸', 'M'), []);
  assert.equal(calc('火星人的爸爸'), null);
  assert.equal(calc(''), null);
});

test('no established term: the relationship is spelled out, not guessed', () => {
  const r = calc('哥哥的老婆的弟弟')!;
  assert.equal(r[0].label.status, 'none');
  assert.equal(r[0].label.term, '嫂嫂的弟弟');
});

test('English chains, with brother left open', () => {
  assert.deepEqual(terms("mother's brother's son", 'M', enUS), ['cousin']);
  assert.deepEqual(terms("wife's father", 'M', enUS), ['father-in-law']);
  assert.equal(calc("mother's brother", 'M', enUS)![0].path, "mother's brother");
  assert.deepEqual(backs("father's sister's husband", 'F', enUS), ['niece']);
});

test('a reading says how to reach the person, for adding them to a family', () => {
  assert.deepEqual(calc('爸爸的爸爸的妹妹的女兒')![0].links, ['f', 'f', 'yz', 'd']);
  assert.deepEqual(calc('哥哥的爸爸')![0].links, ['f']);
});

test('the people a chain passes on the chart, link by link', () => {
  const pass = (q: string) => trail(chartFamily, 'me', readChain(packs, q, { 另一半: 'sp' })!);
  assert.deepEqual(pass('爸爸的哥哥的兒子'), [['f'], ['f_eb'], ['tang_e_s']]);
  // One aunt is drawn, as the elder sister: 妹妹 still finds her.
  assert.deepEqual(pass('老婆的爸爸的妹妹'), [['sp'], ['sp_f'], ['sp_f_z']]);
  // It stops where the chart does: 表姑 is not drawn.
  assert.deepEqual(pass('爸爸的爸爸的妹妹的女兒'), [['f'], ['ff'], ['ff_z']]);
  assert.deepEqual(pass('兒子的另一半'), [['s'], ['s_w']]);
});
