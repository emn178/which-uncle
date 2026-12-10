import { test } from 'node:test';
import assert from 'node:assert/strict';
import { everyday, label, labelAll, labelFor, parseKin, spellOut } from '../src/engine.ts';
import type { Age, Family, Rel, Sex, Step } from '../src/engine.ts';
import { chartFamily } from '../src/chart-family.ts';
import { koKR } from '../src/packs/ko-KR.ts';
import { KO_DICTIONARIES, KO_SOURCES, resolveKoSource } from '../src/packs/ko-KR.sources.ts';
import { DICTIONARIES, SOURCES, resolveSource } from '../src/sources.ts';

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
const term = (code: string, ego: Sex = 'M') => label(koKR, path(code), ego).term;
const rule = (code: string, ego: Sex = 'M') => label(koKR, path(code), ego).rules[0];
const said = (code: string, ego: Sex = 'M') => everyday(label(koKR, path(code), ego));

const asWoman: Family = {
  ...chartFamily,
  people: chartFamily.people.map((p) => (p.id === 'me' ? { ...p, sex: 'F' } : p.id === 'sp' ? { ...p, sex: 'M' } : p)),
};

/**
 * Chart positions no source gives a Korean word for, so they are spelled out on purpose
 * (see research/kin-terms-ko.md, "Deliberately left without a term").
 */
const UNNAMED = [
  // 외할머니의 남자 형제와 그 아내
  'mm_b', 'mm_b_w',
  // 사촌의 배우자 (a man's elder male cousin's wife is the exception: 사촌 형수)
  'tang_e_d_h', 'tang_y_s_w', 'tang_y_d_h', 'biao_g_d_h', 'biao_j_d_h', 'biao_j_s_w', 'biao_y_d_h',
  // 사촌의 자녀, other than 당질·당질녀 (father's brother's son's children) and 외종질 (외사촌의 아들)
  'tang_e_d_s', 'tang_e_d_d', 'tang_y_d_s', 'tang_y_d_d',
  'biao_g_s_s', 'biao_g_s_d', 'biao_g_d_s', 'biao_g_d_d',
  'biao_j_d_d', 'biao_j_s_d',
  'biao_y_s_s', 'biao_y_s_d', 'biao_y_d_s', 'biao_y_d_d',
  // 손녀의 자녀, 외손자의 딸, 외손녀의 자녀
  'sd_s', 'sd_d', 'ds_d', 'dd_s', 'dd_d',
];
/** Only a man has a word for an elder male cousin's wife (형수); a woman spells it out. */
const UNNAMED_FOR_A_WOMAN = ['tang_e_s_w', 'biao_g_s_w', 'biao_y_s_w'];

test('한국어: the pack has what the engine needs to spell a path out', () => {
  assert.equal(koKR.id, 'ko-KR');
  assert.equal(koKR.name, '한국어');
  assert.equal(koKR.selfTerm, '나');
  assert.equal(koKR.joiner, '의 ');
  for (const key of ['F', 'M', 'B', 'Z', 'S', 'D', 'H', 'W', 'eB', 'yB', 'eZ', 'yZ']) assert.ok(koKR.words[key], key);
});

test('한국어: every rule has a kin pattern that parses, and no two rules share one', () => {
  const seen = new Set<string>();
  for (const r of koKR.rules) {
    assert.doesNotThrow(() => parseKin(r.kin), r.kin);
    const key = `${r.kin}/${r.ego ?? ''}`;
    assert.ok(!seen.has(key), `duplicate rule ${key}`);
    seen.add(key);
  }
});

test('한국어: every cited source key exists in KO_SOURCES or is an entry of a listed dictionary', () => {
  for (const r of koKR.rules) {
    for (const key of r.sources ?? []) {
      const s = resolveKoSource(key);
      assert.ok(s && s.url.startsWith('https://') && s.title, `${r.kin}: ${key}`);
      const at = key.indexOf(':');
      if (at < 0) assert.ok(KO_SOURCES[key], `${r.kin}: ${key}`);
      else {
        assert.ok(KO_DICTIONARIES[key.slice(0, at)], `${r.kin}: ${key}`);
        assert.ok(s.url.includes(encodeURIComponent(key.slice(at + 1))), key);
      }
    }
  }
});

test('한국어: source keys do not shadow the existing ones', () => {
  // Either not merged into sources.ts yet, or merged as this pack's own source.
  for (const [key, s] of Object.entries(KO_SOURCES)) {
    assert.match(key, /^K\d+$/);
    assert.ok(SOURCES[key] === undefined || SOURCES[key].url === s.url, key);
  }
  for (const [key, s] of Object.entries(KO_DICTIONARIES)) {
    assert.ok(DICTIONARIES[key] === undefined || DICTIONARIES[key].url === s.url, key);
    const shared = resolveSource(`${key}:형`);
    assert.ok(shared === undefined || shared.url === resolveKoSource(`${key}:형`)!.url, key);
  }
});

test('한국어: every rule is source-checked; a high rule cites two or more sources, a dictionary or NIKL guide among them', () => {
  for (const r of koKR.rules) {
    assert.ok(r.confidence, r.kin);
    assert.ok((r.sources ?? []).length > 0, r.kin);
    if (r.confidence === 'high') {
      assert.ok(r.sources!.length >= 2, r.kin);
      assert.ok(r.sources!.some((k) => /^(K1|K2|KS:|KU:)/.test(k)), r.kin);
    }
  }
});

test('한국어: a man says 형·누나, a woman says 오빠·언니', () => {
  assert.equal(term('eB', 'M'), '형');
  assert.equal(term('eB', 'F'), '오빠');
  assert.equal(term('eZ', 'M'), '누나');
  assert.equal(term('eZ', 'F'), '언니');
  for (const ego of ['M', 'F'] as const) {
    assert.equal(term('yB', ego), '남동생');
    assert.equal(term('yZ', ego), '여동생');
    assert.equal(rule('yB', ego).byName, true);
    assert.equal(rule('yZ', ego).byName, true);
  }
  // With no birth year both are offered.
  assert.equal(label(koKR, path('B'), 'M').status, 'ambiguous');
  assert.equal(label(koKR, path('B'), 'M').term, '형 / 남동생');
  assert.equal(label(koKR, path('Z'), 'F').term, '언니 / 여동생');
});

test('한국어: a brother\'s wife and a sister\'s husband depend on who is speaking', () => {
  assert.equal(term('eBW', 'M'), '형수');
  assert.equal(said('eBW', 'M'), '형수님');
  assert.equal(term('eBW', 'F'), '새언니');
  assert.deepEqual(rule('eBW', 'F').variants, ['올케언니', '올케']);
  assert.equal(term('yBW', 'M'), '제수');
  assert.equal(said('yBW', 'M'), '제수씨');
  assert.equal(term('yBW', 'F'), '올케');
  assert.equal(term('eZH', 'M'), '매형');
  assert.deepEqual(rule('eZH', 'M').variants, ['자형', '매부']);
  assert.equal(term('eZH', 'F'), '형부');
  assert.equal(term('yZH', 'M'), '매제');
  assert.equal(term('yZH', 'F'), '제부');
});

test('한국어: 큰아버지·작은아버지 by age against father; 고모, 외삼촌, 이모 regardless of age', () => {
  assert.equal(term('FeB'), '큰아버지');
  assert.equal(term('FyB'), '작은아버지');
  assert.ok(rule('FyB').variants!.includes('삼촌'));
  assert.equal(rule('FeB').formal, '백부');
  assert.equal(rule('FyB').formal, '숙부');
  assert.equal(term('FeBW'), '큰어머니');
  assert.equal(term('FyBW'), '작은어머니');
  for (const code of ['FeZ', 'FyZ', 'FZ']) assert.equal(term(code), '고모', code);
  for (const code of ['FeZH', 'FyZH']) assert.equal(term(code), '고모부', code);
  for (const code of ['MeB', 'MyB', 'MB']) assert.equal(term(code), '외삼촌', code);
  for (const code of ['MeBW', 'MyBW']) assert.equal(term(code), '외숙모', code);
  for (const code of ['MeZ', 'MyZ', 'MZ']) assert.equal(term(code), '이모', code);
  for (const code of ['MeZH', 'MyZH']) assert.equal(term(code), '이모부', code);
  assert.equal(label(koKR, path('FB'), 'M').term, '큰아버지 / 작은아버지');
});

test('한국어: mother\'s side takes 외-, though the grandparents are addressed without it', () => {
  assert.equal(term('FF'), '할아버지');
  assert.equal(term('FM'), '할머니');
  assert.equal(term('MF'), '외할아버지');
  assert.equal(term('MM'), '외할머니');
  assert.equal(said('MF'), '할아버지');
  assert.equal(said('MM'), '할머니');
  assert.match(rule('MM').note ?? '', /2020/);
  assert.equal(term('FFF'), '증조할아버지');
  assert.equal(term('FFM'), '증조할머니');
  assert.equal(term('FFFF'), '고조할아버지');
  assert.equal(term('MFF'), '외증조할아버지');
  assert.equal(term('FMF'), '진외조부');
  // Only the 2011 guide has these, and a dictionary disagrees: marked low.
  for (const code of ['MMF', 'MMM']) assert.equal(rule(code).confidence, 'low', code);
});

test('한국어: grandchildren by son or daughter; great-grandchildren through sons only', () => {
  assert.equal(term('ySyS'), '손자');
  assert.equal(term('ySyD'), '손녀');
  assert.equal(term('yDyS'), '외손자');
  assert.equal(term('yDyD'), '외손녀');
  assert.deepEqual(rule('yDyS').variants, ['손자']);
  assert.equal(term('ySySyS'), '증손자');
  assert.equal(term('ySySyD'), '증손녀');
  assert.equal(term('ySySySyS'), '고손자');
  assert.ok(rule('ySySySyS').variants!.includes('현손'));
  assert.equal(term('ySySW'), '손자며느리');
  assert.equal(term('ySyDH'), '손녀사위');
  assert.equal(label(koKR, path('ySyDyS'), 'M').status, 'none');
  assert.equal(term('ySyDyS'), '손녀의 아들');
});

test('한국어: cousins are named by branch to others and addressed like siblings', () => {
  const branches: Array<[string, string]> = [['FeB', '사촌'], ['FyZ', '고종사촌'], ['MeB', '외사촌'], ['MyZ', '이종사촌']];
  for (const [via, branch] of branches) {
    assert.equal(term(via + 'eS', 'M'), `${branch} 형`);
    assert.equal(term(via + 'eS', 'F'), `${branch} 오빠`);
    assert.equal(term(via + 'eD', 'M'), `${branch} 누나`);
    assert.equal(term(via + 'eD', 'F'), `${branch} 언니`);
    assert.equal(said(via + 'eS', 'M'), '형');
    assert.equal(said(via + 'eS', 'F'), '오빠');
    assert.equal(said(via + 'eD', 'M'), '누나');
    assert.equal(said(via + 'eD', 'F'), '언니');
    for (const ego of ['M', 'F'] as const) {
      assert.equal(term(via + 'yS', ego), `${branch} 동생`);
      assert.equal(term(via + 'yD', ego), `${branch} 동생`);
      assert.equal(rule(via + 'yD', ego).byName, true);
    }
  }
  assert.equal(term('FeBeSW', 'M'), '사촌 형수');
  assert.equal(term('FeBeSW', 'F'), '사촌 오빠의 아내');
  assert.equal(term('FeBeSyS'), '당질');
  assert.equal(term('FeBeSyD'), '당질녀');
  assert.equal(term('FFeBeS'), '당숙');
  assert.equal(term('FFyByD'), '당고모');
});

test('한국어: 조카 for every sibling\'s child; the Sino-Korean word depends on the speaker', () => {
  for (const code of ['eByS', 'yByD', 'eZyS', 'yZyD']) {
    for (const ego of ['M', 'F'] as const) {
      assert.equal(term(code, ego), '조카', code);
      assert.equal(rule(code, ego).byName, true, code);
    }
  }
  assert.equal(rule('eZyS', 'M').formal, '생질');
  assert.equal(rule('eZyD', 'M').formal, '생질녀');
  assert.equal(rule('eZyS', 'F').formal, '이질');
  assert.equal(rule('eByS', 'M').formal, undefined);
  assert.equal(term('eBySW'), '조카며느리');
  assert.equal(term('yZyDH'), '조카사위');
  assert.equal(term('eBySyS'), '종손자');
  assert.equal(term('yBySyD'), '종손녀');
  assert.equal(label(koKR, path('eZySyS'), 'M').status, 'none');
});

test('한국어: grandparents\' brothers and sisters', () => {
  assert.equal(term('FFeB'), '큰할아버지');
  assert.equal(term('FFyB'), '작은할아버지');
  assert.equal(rule('FFeB').formal, '종조부');
  assert.equal(term('FFeBW'), '큰할머니');
  assert.equal(term('FFyZ'), '고모할머니');
  assert.equal(rule('FFyZ').formal, '대고모');
  assert.equal(term('FFeZH'), '고모할아버지');
  assert.equal(term('FMyZ'), '이모할머니');
  assert.equal(term('FMeB'), '진외종조부');
  assert.equal(term('MFeB'), '큰외할아버지');
  assert.equal(term('MFyBW'), '작은외할머니');
  // The 2011 guide says the mother's side has no special word here; the 2020 guide gives one.
  for (const code of ['MFeZ', 'MFeZH', 'MMyZ', 'MMyZH']) assert.equal(rule(code).confidence, 'low', code);
  assert.equal(label(koKR, path('MMeB'), 'M').status, 'none');
});

test('한국어: a wife names her husband\'s family, a husband his wife\'s', () => {
  assert.equal(term('H', 'F'), '남편');
  assert.equal(term('W', 'M'), '아내');
  assert.equal(said('W', 'M'), '여보');
  assert.equal(term('HF', 'F'), '시아버지');
  assert.equal(said('HF', 'F'), '아버님');
  assert.equal(term('HM', 'F'), '시어머니');
  assert.equal(term('WF', 'M'), '장인');
  assert.equal(said('WF', 'M'), '장인어른');
  assert.equal(term('WM', 'M'), '장모');
  assert.equal(said('WM', 'M'), '장모님');

  assert.equal(term('HeB', 'F'), '시아주버니');
  assert.equal(said('HeB', 'F'), '아주버님');
  assert.equal(term('HyB', 'F'), '시동생');
  assert.deepEqual(rule('HyB', 'F').address, ['도련님', '서방님']);
  assert.equal(term('HeZ', 'F'), '시누이');
  assert.equal(said('HeZ', 'F'), '형님');
  assert.equal(term('HyZ', 'F'), '시누이');
  assert.equal(said('HyZ', 'F'), '아가씨');
  assert.equal(term('HeBW', 'F'), '큰동서');
  assert.equal(said('HeBW', 'F'), '형님');
  assert.equal(term('HyBW', 'F'), '동서');
  assert.equal(term('HeZH', 'F'), '아주버님');
  assert.equal(term('HyZH', 'F'), '서방님');
  assert.equal(term('HeByS', 'F'), '조카');

  assert.equal(term('WeB', 'M'), '처남');
  assert.equal(said('WeB', 'M'), '형님');
  assert.equal(term('WyB', 'M'), '처남');
  assert.equal(said('WyB', 'M'), '처남');
  assert.equal(term('WeZ', 'M'), '처형');
  assert.equal(term('WyZ', 'M'), '처제');
  assert.equal(term('WeBW', 'M'), '처남댁');
  assert.equal(said('WeBW', 'M'), '아주머니');
  assert.equal(term('WeZH', 'M'), '동서');
  assert.equal(said('WeZH', 'M'), '형님');
  assert.equal(term('WyZH', 'M'), '동서');
  assert.equal(term('WyZyD', 'M'), '처조카');
  // The 2020 guide's alternatives are recorded on the rules it loosens.
  for (const [code, ego] of [['HyB', 'F'], ['HyZ', 'F'], ['HF', 'F'], ['WF', 'M']] as const) {
    assert.match(rule(code, ego).note ?? '', /2020/, code);
  }
});

test('한국어: children\'s spouses and their parents', () => {
  assert.equal(term('ySW'), '며느리');
  assert.equal(said('ySW'), '아가');
  assert.equal(term('yDH'), '사위');
  assert.deepEqual(rule('yDH').variants, ['○ 서방']);
  assert.equal(term('ySWF'), '바깥사돈');
  assert.equal(said('yDHF'), '사돈어른');
  assert.equal(term('yDHM'), '안사돈');
  assert.equal(said('ySWM'), '사부인');
});

test('한국어: 첫째, 둘째 … only where the sources count that way', () => {
  assert.equal(koKR.ordinals![0], '첫째 ');
  assert.deepEqual(koKR.rules.filter((r) => r.ranked).map((r) => r.kin).sort(), ['FZ', 'FeB', 'FeBW', 'MZ']);
  // 작은아버지 is counted from father downward, which the engine's rank does not do.
  assert.equal(rule('FyB').ranked, undefined);
});

test('한국어: every chart position is named, follows the spouse, or is deliberately spelled out', () => {
  for (const [fam, unnamed] of [[chartFamily, UNNAMED], [asWoman, [...UNNAMED, ...UNNAMED_FOR_A_WOMAN]]] as const) {
    const who = fam === asWoman ? 'woman' : 'man';
    const labels = labelAll(fam, 'me', koKR);
    const none: string[] = [];
    for (const p of fam.people) {
      const l = labels.get(p.id)!;
      assert.ok(['exact', 'ambiguous', 'follow', 'self', 'none'].includes(l.status), p.id);
      assert.ok(l.term, p.id);
      if (l.status === 'none') none.push(p.id);
    }
    assert.deepEqual(none.sort(), [...unnamed].sort(), who);
  }
  assert.equal(labelFor(chartFamily, 'me', 'me', koKR).status, 'self');
  // What a spelled-out position reads like.
  assert.equal(labelFor(chartFamily, 'me', 'mm_b', koKR).term, '외할머니의 오빠');
  // An elder sibling is named by whose it is, all along the path.
  assert.equal(spellOut(koKR, [{ rel: 'F' }, { rel: 'B', age: 'e' }]), '아버지의 형');
  assert.equal(spellOut(koKR, [{ rel: 'B', age: 'e' }], 'F'), '오빠');
  assert.equal(spellOut(koKR, [{ rel: 'B', age: 'e' }]), '손위 남자 형제');
  assert.equal(labelFor(chartFamily, 'me', 'tang_e_d_h', koKR).term, '사촌 누나의 남편');
  assert.equal(labelFor(asWoman, 'me', 'tang_e_d_h', koKR).term, '사촌 언니의 남편');
  assert.equal(labelFor(asWoman, 'me', 'tang_e_s_w', koKR).term, '사촌 오빠의 아내');
  assert.equal(labelFor(chartFamily, 'me', 'dd_d', koKR).term, '외손녀의 딸');
});

test('한국어: a spouse\'s grandparents, uncles and aunts follow what the spouse says', () => {
  for (const fam of [chartFamily, asWoman]) {
    const expected: Record<string, string> = {
      sp_ff: '할아버지', sp_mm: '외할머니', sp_f_eb: '큰아버지', sp_f_yb_w: '작은어머니', sp_f_z: '고모', sp_m_b: '외삼촌', sp_m_z_h: '이모부',
    };
    for (const [id, want] of Object.entries(expected)) {
      const l = labelFor(fam, 'me', id, koKR);
      assert.equal(l.status, 'follow', id);
      assert.equal(l.term, want, id);
    }
  }
});
