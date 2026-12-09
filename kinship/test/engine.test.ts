import { test } from 'node:test';
import assert from 'node:assert/strict';
import { codeOf, everyday, label, spellOut, labelAll, labelFor, parseKin, partition, relate, whoIs } from '../src/engine.ts';
import type { Family } from '../src/engine.ts';
import { enUS } from '../src/packs/en-US.ts';
import { zhTW } from '../src/packs/zh-TW.ts';
import { sampleFamily as fam } from '../src/sample-family.ts';

const code = (ego: string, target: string) => codeOf(relate(fam, ego, target)!);
const zh = (ego: string) => labelAll(fam, ego, zhTW);
const en = (ego: string) => labelAll(fam, ego, enUS);

test('paths use the shortest blood route and carry age markers', () => {
  assert.equal(code('me', 'dad'), 'F');
  assert.equal(code('me', 'uncle_e'), 'FeB');
  assert.equal(code('me', 'uncle_y'), 'FyB');
  assert.equal(code('me', 'uncle_e_w'), 'FeBW');
  assert.equal(code('me', 'aunt_p_h'), 'FeZH');
  assert.equal(code('me', 'aunt_m_h'), 'MyZH');
  assert.equal(code('me', 'cousin_pe'), 'FeBeS');
  assert.equal(code('me', 'cousin_py'), 'FyByD');
  assert.equal(code('me', 'sis_e'), 'eZ');
  assert.equal(code('me', 'niece'), 'eZyD');
  assert.equal(code('me', 'wife_bro'), 'WeB');
  assert.equal(code('me', 'son'), 'yS');
  assert.equal(code('son', 'mom'), 'FM');
  assert.deepEqual(relate(fam, 'me', 'me'), []);
});

test('the five uncles: one English word, five Taiwanese Mandarin words', () => {
  const five = ['uncle_e', 'uncle_y', 'uncle_m', 'aunt_p_h', 'aunt_m_h'];
  const e = en('me');
  const z = zh('me');
  assert.deepEqual(five.map((id) => e.get(id)!.term), ['uncle', 'uncle', 'uncle', 'uncle', 'uncle']);
  assert.deepEqual(five.map((id) => z.get(id)!.term), ['伯父', '叔叔', '舅舅', '姑丈', '姨丈']);
  assert.equal(partition(fam, 'me', enUS, five).size, 1);
  assert.equal(partition(fam, 'me', zhTW, five).size, 5);
});

test('Taiwanese Mandarin labels from my position', () => {
  const z = zh('me');
  const expected: Record<string, string> = {
    dad: '爸爸', mom: '媽媽', gf_p: '爺爺', gm_p: '奶奶', gf_m: '外公', gm_m: '外婆',
    uncle_e_w: '伯母', uncle_y_w: '嬸嬸', aunt_p: '姑姑', uncle_m_w: '舅媽', aunt_m: '阿姨',
    sis_e: '姊姊', bro_y: '弟弟', sis_e_h: '姊夫', niece: '外甥女',
    cousin_pe: '堂哥', cousin_py: '堂妹', cousin_g: '表弟', cousin_m: '表姊',
    wife: '太太', wf: '岳父', wm: '岳母', wife_bro: '大舅子', son: '兒子', daughter: '女兒',
    me: '我',
  };
  for (const [id, term] of Object.entries(expected)) assert.equal(z.get(id)!.term, term, id);
});

test('American English labels from my position', () => {
  const e = en('me');
  const expected: Record<string, string> = {
    gf_p: 'grandfather', gm_m: 'grandmother', uncle_e_w: 'aunt', aunt_p: 'aunt', aunt_m: 'aunt',
    sis_e: 'sister', bro_y: 'brother', sis_e_h: 'brother-in-law', niece: 'niece',
    cousin_pe: 'cousin', cousin_py: 'cousin', cousin_g: 'cousin', cousin_m: 'cousin',
    wf: 'father-in-law', wm: 'mother-in-law', wife_bro: 'brother-in-law',
  };
  for (const [id, term] of Object.entries(expected)) assert.equal(e.get(id)!.term, term, id);
});

test('switching perspective relabels the same people', () => {
  // My father is the younger brother of cousin_pe's father.
  assert.equal(zh('cousin_pe').get('dad')!.term, '叔叔');
  assert.equal(zh('cousin_pe').get('me')!.term, '堂弟');
  // From my wife's seat, my parents are her in-laws and my siblings get in-law terms.
  const w = zh('wife');
  assert.equal(w.get('dad')!.term, '公公');
  assert.equal(w.get('mom')!.term, '婆婆');
  assert.equal(w.get('sis_e')!.term, '大姑');
  assert.equal(w.get('bro_y')!.term, '小叔');
  // From my son's seat.
  const s = zh('son');
  assert.equal(s.get('dad')!.term, '爺爺');
  assert.equal(s.get('wf')!.term, '外公');
  assert.equal(s.get('sis_e')!.term, '姑姑');
  assert.equal(s.get('bro_y')!.term, '叔叔');
  assert.equal(s.get('wife_bro')!.term, '舅舅');
  assert.equal(s.get('niece')!.term, '表姊');
  assert.equal(s.get('uncle_e')!.term, '伯公');
  assert.equal(en('son').get('uncle_e')!.term, 'great-uncle');
  assert.equal(en('son').get('cousin_pe')!.term, 'first cousin once removed');
  // Grandfather looking down.
  assert.equal(zh('gf_p').get('me')!.term, '孫子');
  assert.equal(zh('gf_m').get('me')!.term, '外孫');
  assert.equal(zh('gf_p').get('mom')!.term, '媳婦');
  assert.equal(zh('gf_m').get('dad')!.term, '女婿');
  assert.equal(zh('gf_p').get('gf_m')!.term, '親家公');
});

test("a spouse's relatives with no term of their own follow the spouse", () => {
  const w = zh('wife');
  assert.equal(w.get('uncle_e')!.status, 'follow');
  assert.equal(w.get('uncle_e')!.term, '伯父');
  assert.equal(w.get('gf_m')!.term, '外公');
  // Cousin age is judged from the husband's position, not the wife's own.
  assert.equal(w.get('cousin_g')!.term, '表弟');
  assert.equal(en('wife').get('uncle_m')!.term, 'uncle');
  // Dedicated in-law terms still win.
  assert.equal(w.get('dad')!.status, 'exact');
  assert.equal(w.get('dad')!.term, '公公');
  // The husband follows his wife the same way.
  assert.equal(zh('me').get('wf')!.term, '岳父');
});

test('a missing birth year gives the candidate terms instead of a guess', () => {
  const noAges: Family = {
    people: fam.people.map((p) => (p.id === 'uncle_e' ? { ...p, birth: undefined } : p)),
    couples: fam.couples,
  };
  const l = label(zhTW, relate(noAges, 'me', 'uncle_e'), 'M');
  assert.equal(l.status, 'ambiguous');
  assert.equal(l.term, '伯父 / 叔叔');
  // English does not need the age.
  assert.equal(label(enUS, relate(noAges, 'me', 'uncle_e'), 'M').status, 'exact');
});

test('a path with no established term is spelled out, never invented', () => {
  // Wife's brother seen from my father: son's wife's brother.
  const steps = relate(fam, 'dad', 'wife_bro');
  assert.equal(codeOf(steps!), 'ySWeB');
  const l = label(zhTW, steps, 'M');
  assert.equal(l.status, 'none');
  // The description uses the terms that do exist: 媳婦, not 兒子的太太.
  assert.equal(l.term, '媳婦的哥哥');
  assert.equal(label(enUS, steps, 'M').term, "daughter-in-law's older brother");
  assert.equal(spellOut(zhTW, steps!), '兒子的太太的哥哥');
});

test('unconnected people are reported as unrelated', () => {
  const withStranger: Family = { people: [...fam.people, { id: 'x', sex: 'F' }], couples: fam.couples };
  assert.equal(relate(withStranger, 'me', 'x'), null);
  assert.equal(label(zhTW, null, 'M').status, 'unrelated');
});

test('a step-parent is reached through the parent, a parent directly', () => {
  const f: Family = {
    people: [
      { id: 'kid', sex: 'F', parents: ['pa', 'ma'] },
      { id: 'pa', sex: 'M' },
      { id: 'ma', sex: 'F' },
      { id: 'pa2', sex: 'F' },
    ],
    couples: [['pa', 'pa2']],
  };
  assert.equal(codeOf(relate(f, 'kid', 'ma')!), 'M');
  assert.equal(label(zhTW, relate(f, 'kid', 'pa2'), 'F').term, '繼母');
  assert.equal(label(enUS, relate(f, 'pa2', 'kid'), 'F').term, 'stepdaughter');
});

test('reverse lookup finds who a term refers to', () => {
  assert.deepEqual(whoIs(fam, 'me', zhTW, '舅舅'), ['uncle_m']);
  assert.deepEqual(whoIs(fam, 'me', zhTW, '阿公').sort(), ['gf_m', 'gf_p', 'sp_gf']);
  assert.deepEqual(whoIs(fam, 'me', enUS, 'Uncle').length, 5);
});

test('every rule in every pack parses', () => {
  for (const pack of [zhTW, enUS]) {
    for (const rule of pack.rules) assert.ok(parseKin(rule.kin).length > 0, `${pack.id} ${rule.kin}`);
  }
  assert.throws(() => parseKin('eF'));
  assert.throws(() => parseKin('FX'));
});

test('no two rules in a pack tie for the same path', () => {
  for (const pack of [zhTW, enUS]) {
    const seen = new Map<string, string>();
    for (const rule of pack.rules) {
      const key = `${rule.ego ?? ''}:${rule.kin}`;
      assert.equal(seen.get(key), undefined, `${pack.id} duplicate ${key}`);
      seen.set(key, rule.term);
    }
  }
});

test('marrying in: a husband and a wife name the same in-laws differently', () => {
  // As the husband, looking at my wife's family.
  const h = zh('me');
  const asHusband: Record<string, string> = {
    wf: '岳父', wm: '岳母', wife_bro: '大舅子', wife_ybro: '小舅子', wife_esis: '大姨子', wife_ysis: '小姨子',
    wife_bro_w: '舅嫂', wife_esis_h: '襟兄', sp_nephew: '內姪', sp_gf: '爺爺', sp_gm: '奶奶',
  };
  for (const [id, term] of Object.entries(asHusband)) assert.equal(h.get(id)!.term, term, id);
  assert.equal(h.get('sp_gf')!.status, 'follow');

  // Same family, but I am the wife and my spouse is the husband.
  const flipped: Family = {
    ...fam,
    people: fam.people.map((p) => (p.id === 'me' ? { ...p, sex: 'F' } : p.id === 'wife' ? { ...p, sex: 'M' } : p)),
  };
  const w = labelAll(flipped, 'me', zhTW);
  const asWife: Record<string, string> = {
    wife: '先生', wf: '公公', wm: '婆婆', wife_bro: '大伯', wife_ybro: '小叔', wife_esis: '大姑', wife_ysis: '小姑',
    wife_bro_w: '嫂嫂', wife_esis_h: '姊夫', sp_nephew: '姪子', sp_gf: '爺爺',
  };
  for (const [id, term] of Object.entries(asWife)) assert.equal(w.get(id)!.term, term, id);
  // And what they call me.
  assert.equal(labelFor(flipped, 'wf', 'me', zhTW).term, '媳婦');
  assert.equal(labelFor(fam, 'wf', 'me', zhTW).term, '女婿');
  assert.equal(labelFor(flipped, 'uncle_m', 'me', zhTW).term, '外甥女');
  // English does not care which side.
  const e = labelAll(flipped, 'me', enUS);
  for (const id of ['wife_bro', 'wife_ybro', 'wife_esis_h']) assert.equal(e.get(id)!.term, 'brother-in-law', id);
  for (const id of ['wife_esis', 'wife_ysis', 'wife_bro_w']) assert.equal(e.get(id)!.term, 'sister-in-law', id);
});

test('the everyday word is what you say to their face when one is recorded', () => {
  const h = zh('me');
  const shown = (id: string) => everyday(h.get(id)!);
  assert.equal(shown('uncle_e'), '伯伯');
  assert.equal(shown('uncle_m'), '舅舅');
  assert.equal(shown('wf'), '爸爸');
  assert.equal(shown('wife_bro'), '大哥');
  assert.equal(shown('wife_bro_w'), '嫂嫂');
  assert.equal(shown('wife_esis_h'), '姊夫');
  // Juniors are called by name, so the relationship word is shown.
  assert.equal(shown('bro_y'), '弟弟');
  assert.equal(shown('niece'), '外甥女');
  assert.equal(everyday(en('me').get('dad')!), 'Dad');
});
