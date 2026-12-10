import { test } from 'node:test';
import assert from 'node:assert/strict';
import { label, labelAll, labelFor, parseKin } from '../src/engine.ts';
import type { Age, Family, Rel, Sex, Step } from '../src/engine.ts';
import { chartFamily } from '../src/chart-family.ts';
import { jaJP } from '../src/packs/ja-JP.ts';
import { JA_DICTIONARIES, JA_SOURCES } from '../src/packs/ja-JP.sources.ts';
import { SOURCES } from '../src/sources.ts';

/** Builds a path from a kin code such as "FeBW" without needing a family. */
function path(code: string): Step[] {
  const steps: Step[] = [];
  let age: Age | undefined;
  for (const ch of code) {
    if (ch === 'e' || ch === 'y') age = ch;
    else {
      steps.push({ rel: ch as Rel, age, to: '' });
      age = undefined;
    }
  }
  return steps;
}
const term = (code: string, ego: Sex = 'M') => label(jaJP, path(code), ego).term;
const rule = (code: string, ego: Sex = 'M') => label(jaJP, path(code), ego).rules[0];

const asWoman: Family = {
  ...chartFamily,
  people: chartFamily.people.map((p) => (p.id === 'me' ? { ...p, sex: 'F' } : p.id === 'sp' ? { ...p, sex: 'M' } : p)),
};

/**
 * Chart positions Japanese has no established word for, so they are spelled out on purpose:
 * the husbands and wives of cousins and of grandchildren (see research/kin-terms-ja.md §9).
 */
const UNNAMED: Record<string, string> = {
  tang_e_s_w: '従兄の妻', tang_e_d_h: '従姉の夫', tang_y_s_w: '従弟の妻', tang_y_d_h: '従妹の夫',
  biao_g_s_w: '従兄の妻', biao_g_d_h: '従妹の夫',
  biao_j_d_h: '従姉の夫', biao_j_s_w: '従弟の妻', biao_y_s_w: '従兄の妻', biao_y_d_h: '従妹の夫',
  ss_w: '孫の妻', sd_h: '孫の夫',
};

test('日本語: the pack has what the engine needs to spell a path out', () => {
  assert.equal(jaJP.id, 'ja-JP');
  assert.equal(jaJP.name, '日本語');
  assert.equal(jaJP.joiner, 'の');
  for (const key of ['F', 'M', 'B', 'Z', 'S', 'D', 'H', 'W', 'eB', 'yB', 'eZ', 'yZ']) assert.ok(jaJP.words[key], key);
});

test('日本語: every rule has a kin pattern that parses, and no two rules share one', () => {
  const seen = new Set<string>();
  for (const r of jaJP.rules) {
    assert.doesNotThrow(() => parseKin(r.kin), r.kin);
    const key = `${r.kin}/${r.ego ?? ''}`;
    assert.ok(!seen.has(key), `duplicate rule ${key}`);
    seen.add(key);
  }
});

test('日本語: every cited source key exists in JA_SOURCES, with a title and a URL', () => {
  for (const r of jaJP.rules) {
    for (const key of r.sources ?? []) {
      const s = JA_SOURCES[key];
      assert.ok(s && s.url.startsWith('https://') && s.title, `${r.kin}: ${key}`);
    }
  }
});

test('日本語: source keys do not collide with the existing ones, and entry keys belong to a listed dictionary', () => {
  for (const key of Object.keys(JA_SOURCES)) {
    // Merged into the shared list: the key must resolve to this pack's own source, not shadow another's.
    assert.equal(SOURCES[key], JA_SOURCES[key], key);
    const at = key.indexOf(':');
    if (at > 0) assert.ok(JA_DICTIONARIES[key.slice(0, at)], key);
    else assert.match(key, /^J\d+$/);
  }
});

test('日本語: every rule is source-checked; a high rule cites two or more sources, a dictionary among them', () => {
  for (const r of jaJP.rules) {
    assert.ok(r.confidence, r.kin);
    assert.ok((r.sources ?? []).length > 0, r.kin);
    if (r.confidence === 'high') {
      assert.ok(r.sources!.length >= 2, r.kin);
      assert.ok(r.sources!.some((k) => /^J[DN]:/.test(k)), `${r.kin} cites no dictionary`);
    }
  }
});

test('日本語: lineal kin do not tell father\'s side from mother\'s', () => {
  assert.equal(term('F'), '父');
  assert.equal(term('M'), '母');
  for (const code of ['FF', 'MF']) assert.equal(term(code), '祖父', code);
  for (const code of ['FM', 'MM']) assert.equal(term(code), '祖母', code);
  for (const code of ['FFF', 'FMF', 'MFF', 'MMF']) assert.equal(term(code), '曽祖父', code);
  for (const code of ['FFM', 'MMM']) assert.equal(term(code), '曽祖母', code);
  assert.equal(term('FFFF'), '高祖父');
  assert.equal(term('MMMM'), '高祖母');
  for (const code of ['ySyS', 'ySyD', 'yDyS', 'yDyD']) assert.equal(term(code), '孫', code);
  for (const code of ['ySySyS', 'yDyDyD']) assert.equal(term(code), '曽孫', code);
  for (const code of ['ySySySyS', 'ySySySyD']) assert.equal(term(code), '玄孫', code);
  // The mother's-side-only word is recorded, not shown.
  assert.deepEqual(rule('MF').variants, ['外祖父']);
});

test('日本語: what you say to their face differs from what you call them to others', () => {
  assert.deepEqual(rule('F').address, ['お父さん']);
  assert.deepEqual(rule('M').address, ['お母さん']);
  assert.equal(rule('FF').address![0], 'おじいちゃん');
  assert.equal(rule('MM').address![0], 'おばあちゃん');
  assert.equal(rule('eB').address![0], 'お兄ちゃん');
  assert.equal(rule('eZ').address![0], 'お姉ちゃん');
  assert.deepEqual(rule('FeB').address, ['おじさん']);
  assert.deepEqual(rule('MyZ').address, ['おばさん']);
  assert.deepEqual(rule('WF').address, ['お義父さん']);
  assert.deepEqual(rule('HM', 'F').address, ['お義母さん']);
  // Younger relatives are called by name.
  for (const code of ['yB', 'yZ', 'yS', 'yD', 'ySyS', 'eByS', 'FeByS', 'MyZyD', 'W']) assert.equal(rule(code).byName, true, code);
  for (const code of ['F', 'eB', 'eZ', 'FeB', 'MF']) assert.ok(!rule(code).byName, code);
});

test('日本語: 兄・弟・姉・妹 by age; with no birth year both are offered', () => {
  assert.equal(term('eB'), '兄');
  assert.equal(term('yB'), '弟');
  assert.equal(term('eZ'), '姉');
  assert.equal(term('yZ'), '妹');
  const l = label(jaJP, path('B'), 'M');
  assert.equal(l.status, 'ambiguous');
  assert.equal(l.term, '兄 / 弟');
});

test('日本語: 伯父・叔父 and 伯母・叔母 depend on age against the parent, on either side', () => {
  for (const code of ['FeB', 'MeB']) assert.equal(term(code), '伯父', code);
  for (const code of ['FyB', 'MyB']) assert.equal(term(code), '叔父', code);
  for (const code of ['FeZ', 'MeZ']) assert.equal(term(code), '伯母', code);
  for (const code of ['FyZ', 'MyZ']) assert.equal(term(code), '叔母', code);
  // Both are read おじ / おば, and the kana form is what to write when the age is unknown.
  for (const code of ['FeB', 'MyB']) assert.deepEqual(rule(code).variants, ['おじ'], code);
  for (const code of ['FeZ', 'MyZ']) assert.deepEqual(rule(code).variants, ['おば'], code);
  assert.equal(label(jaJP, path('FB'), 'M').term, '伯父 / 叔父');
  assert.equal(label(jaJP, path('MZ'), 'M').status, 'ambiguous');
});

test('日本語: an uncle\'s wife and an aunt\'s husband take the kanji of the blood relative', () => {
  assert.equal(term('FeBW'), '伯母');
  assert.equal(term('MyBW'), '叔母');
  assert.equal(term('FeZH'), '伯父');
  assert.equal(term('MyZH'), '叔父');
  // The dictionaries call them おじ／おば without saying which kanji, so this is not marked high.
  for (const code of ['FeBW', 'MyZH']) {
    assert.equal(rule(code).confidence, 'medium', code);
    assert.match(rule(code).note ?? '', /血のつながっている側/, code);
  }
});

test('日本語: 大おじ・大おば, by age against the grandparent', () => {
  for (const code of ['FFeB', 'MMeB']) assert.equal(term(code), '大伯父', code);
  for (const code of ['FFyB', 'FMyB']) assert.equal(term(code), '大叔父', code);
  for (const code of ['FFeZ', 'MFeZ']) assert.equal(term(code), '大伯母', code);
  for (const code of ['FMyZ', 'MMyZ']) assert.equal(term(code), '大叔母', code);
  assert.equal(term('FFeBW'), '大伯母');
  assert.equal(term('MMyZH'), '大叔父');
  assert.deepEqual(rule('FFeB').variants, ['大おじ', 'おおおじ', '伯祖父']);
  assert.deepEqual(rule('FMyZ').variants, ['大おば', 'おおおば', '叔祖母']);
});

test('日本語: いとこ is one word in speech and four in writing, by sex and age against me', () => {
  for (const via of ['FeB', 'FyZ', 'MeB', 'MyZ']) {
    assert.equal(term(via + 'eS'), '従兄', via);
    assert.equal(term(via + 'yS'), '従弟', via);
    assert.equal(term(via + 'eD'), '従姉', via);
    assert.equal(term(via + 'yD'), '従妹', via);
    for (const child of ['eS', 'yS', 'eD', 'yD']) assert.equal(rule(via + child).variants![0], 'いとこ', via + child);
  }
  assert.equal(term('FeBeSyS'), 'いとこ甥');
  assert.equal(term('MyZyDyD'), 'いとこ姪');
  assert.equal(rule('FeBeSyS').formal, '従甥');
  assert.equal(term('FFeBeS'), 'いとこおじ');
  assert.equal(term('MFyZeD'), 'いとこおば');
  assert.deepEqual(rule('FFeBeS').variants!.slice(0, 2), ['従伯父', '従叔父']);
  for (const code of ['FFeBeSyS', 'MMyZeDeD']) assert.equal(term(code), 'はとこ', code);
  assert.ok(rule('FFeBeSyS').variants!.includes('またいとこ'));
});

test('日本語: 甥・姪 for a brother\'s and a sister\'s children alike; their children are 大甥・大姪', () => {
  for (const code of ['eByS', 'yZyS']) assert.equal(term(code), '甥', code);
  for (const code of ['eByD', 'yZyD']) assert.equal(term(code), '姪', code);
  for (const code of ['eBySyS', 'yZyDyS']) assert.equal(term(code), '大甥', code);
  for (const code of ['eBySyD', 'eZyDyD']) assert.equal(term(code), '大姪', code);
  // Dictionaries head the entry 又甥 / 姪孫 instead, so the rule says so and is not high.
  assert.equal(rule('eBySyS').confidence, 'medium');
  assert.deepEqual(rule('eBySyS').variants, ['又甥', '姪孫']);
  assert.match(rule('eBySyS').note ?? '', /辞典によって語が異なる/);
  // A husband's or wife's nephew is called the same.
  assert.equal(term('WeByS'), '甥');
  assert.equal(term('HyZyD', 'F'), '姪');
});

test('日本語: in-laws are 義〜, the same for a husband\'s side and a wife\'s', () => {
  for (const [code, ego] of [['HF', 'F'], ['WF', 'M']] as const) assert.equal(term(code, ego), '義父', code);
  for (const [code, ego] of [['HM', 'F'], ['WM', 'M']] as const) assert.equal(term(code, ego), '義母', code);
  assert.ok(rule('HF', 'F').variants!.includes('舅'));
  assert.ok(rule('HM', 'F').variants!.includes('姑'));
  assert.equal(rule('WF').formal, '岳父');
  assert.equal(rule('WM').formal, '岳母');
  // 義兄・義姉 follow the relationship, not my own age: my elder brother's wife is 義姉.
  assert.equal(term('eBW'), '義姉');
  assert.equal(term('yBW'), '義妹');
  assert.equal(term('eZH'), '義兄');
  assert.equal(term('yZH'), '義弟');
  assert.equal(term('WeB'), '義兄');
  assert.equal(term('WyZ'), '義妹');
  assert.equal(term('HeZ', 'F'), '義姉');
  assert.equal(term('HyB', 'F'), '義弟');
  assert.deepEqual(rule('eBW').variants, ['兄嫁', '義理の姉']);
  assert.ok(rule('HeZ', 'F').variants!.includes('小姑'));
  assert.ok(rule('WyB').variants!.includes('小舅'));
  assert.equal(term('ySW'), '嫁');
  assert.equal(term('yDH'), '婿');
  assert.equal(term('H', 'F'), '夫');
  assert.equal(term('W'), '妻');
});

test('日本語: step relations', () => {
  assert.equal(term('FW'), '継母');
  assert.equal(term('MH'), '継父');
  assert.equal(term('WyS'), '継子');
  assert.equal(term('HyD', 'F'), '継子');
});

test('日本語 has no established term for these, so none is invented', () => {
  for (const code of ['FeBeSW', 'MyZyDH', 'ySySW', 'ySyDH', 'ySWF', 'yDHM', 'eBySW', 'eZyDH']) {
    assert.equal(label(jaJP, path(code), 'M').status, 'none', code);
  }
  // They are described with the terms that do exist.
  assert.equal(term('FeBeSW'), '従兄の妻');
  assert.equal(term('ySySW'), '孫の妻');
  assert.equal(term('ySWF'), '嫁の父');
  assert.equal(term('eBySW'), '甥の妻');
});

test('日本語: every position on the chart has a term, or is on the deliberate list of unnamed ones', () => {
  for (const fam of [chartFamily, asWoman]) {
    const labels = labelAll(fam, 'me', jaJP);
    assert.equal(labels.size, 158);
    for (const [id, l] of labels) {
      if (id in UNNAMED) {
        assert.equal(l.status, 'none', id);
        assert.equal(l.term, UNNAMED[id], id);
      } else {
        assert.ok(['exact', 'ambiguous', 'follow', 'self'].includes(l.status), `${id}: ${l.status} ${l.term}`);
      }
    }
  }
});

test('日本語: the chart, four generations up and four down', () => {
  const j = labelAll(chartFamily, 'me', jaJP);
  const expected: Record<string, string> = {
    ffff: '高祖父', fffm: '高祖母', fff: '曽祖父', ffm: '曽祖母', fmf: '曽祖父', mfm: '曽祖母', mmf: '曽祖父',
    ff: '祖父', fm: '祖母', mf: '祖父', mm: '祖母', f: '父', m: '母',
    ff_eb: '大伯父', ff_eb_w: '大伯母', ff_yb: '大叔父', ff_yb_w: '大叔母', ff_z: '大伯母', ff_z_h: '大伯父',
    fm_b: '大伯父', fm_b_w: '大伯母', fm_z: '大叔母', fm_z_h: '大叔父', mf_yb: '大叔父', mm_b: '大伯父', mm_z: '大叔母',
    f_eb: '伯父', f_eb_w: '伯母', f_yb: '叔父', f_yb_w: '叔母', f_z: '伯母', f_z_h: '伯父',
    m_b: '叔父', m_b_w: '叔母', m_z: '叔母', m_z_h: '叔父',
    tang_e_s: '従兄', tang_e_d: '従姉', tang_y_s: '従弟', tang_y_d: '従妹',
    biao_g_s: '従兄', biao_g_d: '従妹', biao_j_d: '従姉', biao_j_s: '従弟', biao_y_s: '従兄', biao_y_d: '従妹',
    tang_e_s_s: 'いとこ甥', tang_e_s_d: 'いとこ姪', biao_y_d_s: 'いとこ甥', biao_j_d_d: 'いとこ姪',
    eb: '兄', ez: '姉', yb: '弟', yz: '妹', eb_w: '義姉', ez_h: '義兄', yb_w: '義妹', yz_h: '義弟',
    bs: '甥', bd: '姪', zs: '甥', zd: '姪', yb_s: '甥', yz_d: '姪', bss: '大甥', bsd: '大姪',
    sp: '妻', s: '息子', d: '娘', s_w: '嫁', d_h: '婿',
    ss: '孫', sd: '孫', ds: '孫', dd: '孫', sss: '曽孫', ssd: '曽孫', sd_s: '曽孫', dd_d: '曽孫', ssss: '玄孫', sssd: '玄孫',
    sp_f: '義父', sp_m: '義母', sp_eb: '義兄', sp_ez: '義姉', sp_yb: '義弟', sp_yz: '義妹',
    sp_bs: '甥', sp_bd: '姪', sp_zs: '甥', sp_zd: '姪', sp_yb_s: '甥', sp_yz_d: '姪',
  };
  for (const [id, term] of Object.entries(expected)) {
    assert.equal(j.get(id)!.term, term, id);
    assert.equal(j.get(id)!.status, 'exact', id);
  }
  assert.equal(labelFor(asWoman, 'me', 'sp', jaJP).term, '夫');
  assert.equal(j.get('me')!.term, '私');
});

test("日本語: my spouse's grandparents, uncles, aunts and siblings-in-law take my spouse's words for them", () => {
  const j = labelAll(chartFamily, 'me', jaJP);
  const expected: Record<string, string> = {
    sp_ff: '祖父', sp_fm: '祖母', sp_mf: '祖父', sp_mm: '祖母',
    sp_f_eb: '伯父', sp_f_eb_w: '伯母', sp_f_yb: '叔父', sp_f_yb_w: '叔母', sp_f_z: '伯母', sp_f_z_h: '伯父',
    sp_m_b: '叔父', sp_m_b_w: '叔母', sp_m_z: '叔母', sp_m_z_h: '叔父',
    sp_eb_w: '義姉', sp_ez_h: '義兄', sp_yb_w: '義妹', sp_yz_h: '義弟',
  };
  for (const [id, term] of Object.entries(expected)) {
    assert.equal(j.get(id)!.term, term, id);
    assert.equal(j.get(id)!.status, 'follow', id);
  }
});

test('日本語: what they call me depends on whether I am a man or a woman', () => {
  const pairs: [string, string, string][] = [
    ['ffff', '玄孫', '玄孫'], ['fff', '曽孫', '曽孫'], ['ff', '孫', '孫'], ['mm', '孫', '孫'],
    ['f', '息子', '娘'], ['f_eb', '甥', '姪'], ['m_z', '甥', '姪'], ['ff_eb', '大甥', '大姪'], ['mm_z', '大甥', '大姪'],
    ['eb', '弟', '妹'], ['yz', '兄', '姉'], ['tang_e_s', '従弟', '従妹'], ['biao_j_s', '従兄', '従姉'],
    ['bs', '叔父', '叔母'], ['yb_s', '伯父', '伯母'], ['zs', '叔父', '叔母'],
    ['s', '父', '母'], ['ss', '祖父', '祖母'], ['ds', '祖父', '祖母'], ['sss', '曽祖父', '曽祖母'], ['ssss', '高祖父', '高祖母'],
    ['s_w', '義父', '義母'], ['d_h', '義父', '義母'], ['sp', '夫', '妻'], ['sp_f', '婿', '嫁'],
    ['eb_w', '義弟', '義妹'], ['yz_h', '義兄', '義姉'], ['sp_eb', '義弟', '義妹'], ['sp_yz', '義兄', '義姉'],
    ['tang_e_s_s', 'いとこおじ', 'いとこおば'], ['bss', '大叔父', '大叔母'],
  ];
  for (const [id, man, woman] of pairs) {
    assert.equal(labelFor(chartFamily, id, 'me', jaJP).term, man, `${id} to a man`);
    assert.equal(labelFor(asWoman, id, 'me', jaJP).term, woman, `${id} to a woman`);
  }
});

test('日本語: notes are in Japanese, and rules whose sources differ say so', () => {
  for (const r of jaJP.rules) {
    if (r.note) assert.match(r.note, /[ぁ-んァ-ン]/, r.kin);
  }
  for (const code of ['FeBeSyS', 'MyZyDyD']) assert.match(rule(code).note ?? '', /国語辞典は.*ウィキペディアは/, code);
});
