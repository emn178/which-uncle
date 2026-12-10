import { test } from 'node:test';
import assert from 'node:assert/strict';
import { everyday, label, labelAll, labelFor, parseKin } from '../src/engine.ts';
import type { Age, Family, Rel, Sex, Step } from '../src/engine.ts';
import { chartFamily } from '../src/chart-family.ts';
import { zhCN } from '../src/packs/zh-CN.ts';
import { zhTW } from '../src/packs/zh-TW.ts';
import { ZH_CN_DICTIONARIES, ZH_CN_PREFIXES, ZH_CN_SOURCES, resolveZhCnSource } from '../src/packs/zh-CN.sources.ts';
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
const term = (code: string, ego: Sex = 'M') => label(zhCN, path(code), ego).term;
const rule = (code: string, ego: Sex = 'M') => label(zhCN, path(code), ego).rules[0];
const said = (code: string, ego: Sex = 'M') => everyday(label(zhCN, path(code), ego));
const taiwan = (code: string, ego: Sex = 'M') => label(zhTW, path(code), ego).term;

const asWoman: Family = {
  ...chartFamily,
  people: chartFamily.people.map((p) => (p.id === 'me' ? { ...p, sex: 'F' } : p.id === 'sp' ? { ...p, sex: 'M' } : p)),
};

/**
 * Chart positions no dictionary gives a 普通话 word for, so they are spelled out on purpose
 * (see research/kin-terms-zh-cn.md, "Deliberately left without a term"):
 * 姥爷的哥哥、弟弟 and their wives.
 */
const UNNAMED = ['mf_eb', 'mf_eb_w', 'mf_yb', 'mf_yb_w'];

test('普通话: the pack has what the engine needs to spell a path out', () => {
  assert.equal(zhCN.id, 'zh-CN');
  assert.equal(zhCN.name, '普通话');
  assert.equal(zhCN.selfTerm, '我');
  assert.equal(zhCN.joiner, '的');
  for (const key of ['F', 'M', 'B', 'Z', 'S', 'D', 'H', 'W', 'eB', 'yB', 'eZ', 'yZ']) assert.ok(zhCN.words[key], key);
  assert.equal(zhCN.ordinals![0], '大');
});

test('普通话: every rule has a kin pattern that parses, and no two rules share one', () => {
  const seen = new Set<string>();
  for (const r of zhCN.rules) {
    assert.doesNotThrow(() => parseKin(r.kin), r.kin);
    const key = `${r.kin}/${r.ego ?? ''}`;
    assert.ok(!seen.has(key), `duplicate rule ${key}`);
    seen.add(key);
  }
});

test('普通话: every cited source key exists in ZH_CN_SOURCES or is an opened entry of a listed dictionary', () => {
  for (const r of zhCN.rules) {
    for (const key of r.sources ?? []) {
      const s = resolveZhCnSource(key);
      assert.ok(s && s.url.startsWith('https://') && s.title, `${r.kin}: ${key}`);
      const at = key.indexOf(':');
      if (at < 0) assert.ok(ZH_CN_SOURCES[key], `${r.kin}: ${key}`);
      else {
        assert.ok(ZH_CN_DICTIONARIES[key.slice(0, at)], `${r.kin}: ${key}`);
        assert.ok(s.url.includes(encodeURIComponent(key.slice(at + 1))), key);
      }
    }
  }
  // An entry nobody opened does not resolve, nor does a key of another pack.
  assert.equal(resolveZhCnSource('ZD:没有这个词'), undefined);
  assert.equal(resolveZhCnSource('ZW:表姨'), undefined);
  assert.equal(resolveZhCnSource('T1'), undefined);
  assert.equal(resolveZhCnSource('CN99'), undefined);
});

test('普通话: source keys do not shadow the existing ones', () => {
  // Either not merged into sources.ts yet, or merged as this pack's own source.
  for (const [key, s] of Object.entries(ZH_CN_SOURCES)) {
    assert.match(key, /^CN\d+$/);
    assert.ok(SOURCES[key] === undefined || SOURCES[key].url === s.url, key);
  }
  assert.deepEqual(Object.keys(ZH_CN_DICTIONARIES).sort(), Object.keys(ZH_CN_PREFIXES).sort());
  for (const [key, s] of Object.entries(ZH_CN_DICTIONARIES)) {
    assert.ok(DICTIONARIES[key] === undefined || DICTIONARIES[key].url === s.url, key);
    const word = key === 'ZS' ? '外祖母' : '姥姥';
    const shared = resolveSource(`${key}:${word}`);
    assert.ok(shared === undefined || shared.url === resolveZhCnSource(`${key}:${word}`)!.url, key);
  }
});

test('普通话: every rule is source-checked; a high rule cites two or more sources, a dictionary among them', () => {
  for (const r of zhCN.rules) {
    assert.ok(r.confidence, r.kin);
    assert.ok((r.sources ?? []).length > 0, r.kin);
    if (r.confidence === 'high') {
      assert.ok(r.sources!.length >= 2, r.kin);
      assert.ok(r.sources!.some((k) => /^(ZD|ZW):/.test(k)), `${r.kin} cites no dictionary`);
      // 汉典 and Wiktionary's own tables do not count as two; something else has to agree.
      assert.ok(new Set(r.sources!.map((k) => (k.startsWith('ZD:') ? 'ZD' : /^Z[WS]:/.test(k) ? 'wiktionary' : k))).size >= 2, r.kin);
    }
    // A rule with no dictionary behind it says so, or admits the sources differ.
    if (r.confidence === 'low') assert.match(r.note ?? '', /未收|不一|只以/, r.kin);
  }
});

test('普通话: simplified characters only, notes in Chinese', () => {
  const traditional = /[爺媽姊嬸孫姪兒親內連繼於學說對從與這還為個們來時會過後裡麼沒種點當應發經關長場見書現實進動開業東員問機電無數樣處體題義變總結術極農離難類響聽麗識議讓]/;
  for (const r of zhCN.rules) {
    for (const text of [r.term, r.formal ?? '', r.note ?? '', ...(r.address ?? []), ...(r.variants ?? [])]) {
      assert.doesNotMatch(text, traditional, `${r.kin}: ${text}`);
    }
    if (r.note) assert.match(r.note, /[一-鿿]/, r.kin);
  }
  for (const word of Object.values(zhCN.words)) assert.doesNotMatch(word, traditional, word);
});

test('普通话: parents, grandparents and the written forms', () => {
  assert.equal(term('F'), '爸爸');
  assert.equal(term('M'), '妈妈');
  assert.equal(rule('F').formal, '父亲');
  assert.equal(rule('M').formal, '母亲');
  assert.equal(term('FF'), '爷爷');
  assert.equal(term('FM'), '奶奶');
  assert.equal(rule('FF').formal, '祖父');
  assert.equal(rule('MF').formal, '外祖父');
  assert.equal(rule('MM').formal, '外祖母');
  assert.equal(term('FFF'), '曾祖父');
  assert.equal(said('FFF'), '太爷爷');
  assert.equal(said('FFM'), '太奶奶');
  assert.equal(term('FFFF'), '高祖父');
  assert.equal(term('MFF'), '外曾祖父');
  assert.ok(rule('MFF').variants!.includes('太姥爷'));
  // 奶奶's and 姥姥's parents: the sources differ, so the rules are marked low.
  for (const code of ['FMF', 'FMM', 'MMF', 'MMM']) assert.equal(rule(code).confidence, 'low', code);
});

test('普通话: north and south — one form leads, the other is a variant, the note says which is which', () => {
  assert.equal(term('MF'), '外公');
  assert.equal(term('MM'), '外婆');
  // The northern pair is kept beside it and can be searched for.
  assert.ok(rule('MF').variants!.includes('姥爷'));
  assert.ok(rule('MM').variants!.includes('姥姥'));
  for (const code of ['MF', 'MM']) {
    assert.match(rule(code).note!, /北方/, code);
    assert.match(rule(code).note!, /南方/, code);
    assert.equal(rule(code).confidence, 'high', code);
    assert.ok(rule(code).sources!.includes('CN2'), code);
  }
  // Every rule that carries a regional variant explains it.
  const regional: Array<[string, string[]]> = [
    ['FeB', ['大爷']], ['FeBW', ['大娘', '大妈']], ['FyBW', ['婶婶']], ['FZH', ['姑丈']], ['MBW', ['妗子']], ['MZH', ['姨丈']],
    ['FFeB', ['伯公', '大爷爷']], ['FFyB', ['叔公']], ['FFyBW', ['叔婆', '婶婆']], ['FFeZ', ['姑婆']], ['MFeZ', ['姑姥姥']],
    ['FMeB', ['舅爷爷']], ['MMeB', ['舅姥爷']], ['FMeZ', ['姨婆']], ['MMeZ', ['姨姥姥']], ['FFF', ['太公']], ['yBW', ['弟妹']],
  ];
  for (const [code, variants] of regional) {
    for (const v of variants) assert.ok(rule(code).variants!.includes(v), `${code}: ${v}`);
    assert.match(rule(code).note ?? '', /北方|南方|等地/, code);
  }
  // Words of other Chinese languages are not offered as Mandarin.
  for (const r of zhCN.rules) {
    for (const v of [r.term, ...(r.variants ?? []), ...(r.address ?? [])]) assert.doesNotMatch(v, /^阿(?!姨)|嫲|嬷|娭|毑/, `${r.kin}: ${v}`);
  }
});

test('普通话: elder/younger matters only for father\'s brothers; aunts and maternal uncles are split by side', () => {
  assert.equal(term('FeB'), '伯父');
  assert.equal(said('FeB'), '伯伯');
  assert.equal(term('FyB'), '叔叔');
  assert.equal(rule('FyB').formal, '叔父');
  assert.equal(term('FeBW'), '伯母');
  assert.equal(term('FyBW'), '婶子');
  assert.equal(rule('FyBW').formal, '婶母');
  for (const code of ['FeZ', 'FyZ', 'FZ']) assert.equal(term(code), '姑姑', code);
  for (const code of ['FeZH', 'FyZH']) assert.equal(term(code), '姑父', code);
  for (const code of ['MeB', 'MyB', 'MB']) assert.equal(term(code), '舅舅', code);
  for (const code of ['MeBW', 'MyBW']) assert.equal(term(code), '舅妈', code);
  for (const code of ['MeZ', 'MyZ', 'MZ']) assert.equal(term(code), '姨妈', code);
  for (const code of ['MeZH', 'MyZH']) assert.equal(term(code), '姨父', code);
  assert.equal(label(zhCN, path('FB'), 'M').status, 'ambiguous');
  assert.equal(label(zhCN, path('FB'), 'M').term, '伯父 / 叔叔');
  // 阿姨 is kept as a variant, with the note that on the mainland it is mostly said to non-relatives.
  assert.ok(rule('MZ').variants!.includes('阿姨'));
  assert.match(rule('MZ').note!, /没有亲属关系/);
});

test('普通话: 大伯, 二伯 … by birth order, where the Taiwanese pack counts too', () => {
  const ranked = (pack: typeof zhCN) => pack.rules.filter((r) => r.ranked).map((r) => r.kin).sort();
  assert.deepEqual(ranked(zhCN), ranked(zhTW));
  assert.equal(rule('FeB').ranked, '伯');
  assert.equal(rule('FyBW').ranked, '婶');
  assert.equal(rule('MZ').ranked, '姨');
  assert.equal(rule('eZ').ranked, '姐');
  assert.equal(rule('eBW').ranked, '嫂');
  const steps: Step[] = [{ rel: 'M', to: '' }, { rel: 'Z', age: 'e', to: '', rank: 1, alike: { all: 2, sameAge: 1 } }];
  assert.equal(label(zhCN, steps, 'M').term, '大姨');
  assert.equal(label(zhCN, steps, 'M').plain, '姨妈');
});

test('普通话: brothers, sisters and their spouses', () => {
  assert.equal(term('eB'), '哥哥');
  assert.equal(term('eZ'), '姐姐');
  assert.equal(term('yB'), '弟弟');
  assert.equal(term('yZ'), '妹妹');
  assert.equal(rule('yB').byName, true);
  assert.equal(term('eBW'), '嫂子');
  assert.ok(rule('eBW').variants!.includes('嫂嫂'));
  assert.equal(term('yBW'), '弟媳');
  assert.equal(term('eZH'), '姐夫');
  assert.equal(term('yZH'), '妹夫');
  assert.equal(label(zhCN, path('B'), 'M').term, '哥哥 / 弟弟');
  for (const code of ['eByS', 'yByS']) assert.equal(term(code), '侄子', code);
  for (const code of ['eByD', 'yByD']) assert.equal(term(code), '侄女', code);
  for (const code of ['eZyS', 'yZyS']) assert.equal(term(code), '外甥', code);
  for (const code of ['eZyD', 'yZyD']) assert.equal(term(code), '外甥女', code);
  assert.equal(term('eBySW'), '侄媳妇');
  assert.equal(term('eByDH'), '侄女婿');
  assert.equal(term('eBySyS'), '侄孙');
  assert.equal(term('eBySyD'), '侄孙女');
  // A sister's grandchildren: the sources differ (外甥孙, 侄外孙), so none is named.
  assert.equal(label(zhCN, path('eZySyS'), 'M').status, 'none');
});

test('普通话: 堂 is father\'s brothers\' children, 表 is everyone else', () => {
  assert.equal(term('FeBeS'), '堂哥');
  assert.equal(rule('FeBeS').formal, '堂兄');
  assert.equal(term('FyByS'), '堂弟');
  assert.equal(term('FeBeD'), '堂姐');
  assert.equal(term('FyByD'), '堂妹');
  assert.deepEqual(rule('FeBeS').variants, ['叔伯哥哥']);
  for (const via of ['FeZ', 'MeB', 'MyZ']) {
    assert.equal(term(via + 'eS'), '表哥', via);
    assert.equal(term(via + 'yS'), '表弟', via);
    assert.equal(term(via + 'eD'), '表姐', via);
    assert.equal(term(via + 'yD'), '表妹', via);
    assert.equal(rule(via + 'yD').byName, true, via);
  }
  assert.equal(term('FeBeSW'), '堂嫂');
  assert.equal(term('MeBeSW'), '表嫂');
  assert.equal(term('FeBeDH'), '堂姐夫');
  assert.equal(term('MyZeDH'), '表姐夫');
  // Cousins' children follow the cousin's sex (汉典: 表弟兄的儿子 / 表姊妹的儿子), not the side.
  assert.equal(term('FeBeSyS'), '堂侄');
  assert.equal(term('MeZeSyS'), '表侄');
  assert.equal(term('MeZeSyD'), '表侄女');
  assert.equal(term('MeZeDyS'), '表甥');
  // Only one weak source: shown, but marked low and saying so.
  for (const code of ['FeByDyS', 'FyBySW', 'MeBySW', 'MeByDH']) {
    assert.equal(rule(code).confidence, 'low', code);
    assert.match(rule(code).note ?? '', /未收/, code);
  }
});

test('普通话: grandparents\' brothers and sisters are named by side, 奶奶 or 姥姥', () => {
  assert.equal(term('FFeB'), '伯祖父');
  assert.equal(term('FFyB'), '叔祖父');
  assert.equal(term('FFeBW'), '伯祖母');
  assert.equal(term('FFyBW'), '叔祖母');
  for (const code of ['FFeZ', 'FFyZ']) assert.equal(term(code), '姑奶奶', code);
  for (const code of ['MFeZ', 'MFyZ']) assert.equal(term(code), '姑婆', code);
  assert.equal(term('FFeZH'), '姑爷爷');
  assert.equal(term('MFeZH'), '姑公');
  assert.equal(rule('MFeZH').confidence, 'low');
  for (const code of ['FMeB', 'MMyB']) assert.equal(term(code), '舅公', code);
  for (const code of ['FMeBW', 'MMyBW']) assert.equal(term(code), '舅婆', code);
  for (const code of ['FMeZ', 'FMyZ']) assert.equal(term(code), '姨奶奶', code);
  for (const code of ['MMeZ', 'MMyZ']) assert.equal(term(code), '姨婆', code);
  for (const code of ['FMeZH', 'MMyZH']) assert.equal(term(code), '姨公', code);
  // 姥爷's brothers have no dictionary word: spelled out with the words that do exist.
  assert.equal(label(zhCN, path('MFeB'), 'M').status, 'none');
  assert.equal(term('MFeB'), '外公的哥哥');
  assert.equal(term('MFyBW'), '外公的弟媳');
});

test('普通话: a parent\'s cousins', () => {
  assert.equal(term('FFeBeS'), '堂伯／堂叔');
  assert.equal(term('FFeZeS'), '表伯／表叔');
  assert.equal(term('FMyBeS'), '表伯／表叔');
  assert.equal(term('FFeByD'), '堂姑');
  assert.equal(term('FMeZyD'), '表姑');
  assert.equal(term('MFeBeS'), '堂舅');
  assert.equal(term('MFeByD'), '堂姨');
  assert.equal(term('MMeBeS'), '表舅');
  assert.equal(term('MFeZyD'), '表姨');
});

test('普通话: children, grandchildren and beyond', () => {
  assert.equal(term('yS'), '儿子');
  assert.equal(term('yD'), '女儿');
  assert.equal(term('ySyS'), '孙子');
  assert.equal(term('ySyD'), '孙女');
  assert.equal(term('yDyS'), '外孙');
  assert.equal(term('yDyD'), '外孙女');
  assert.equal(term('ySySyS'), '曾孙');
  assert.deepEqual(rule('ySySyS').variants, ['重孙', '重孙子']);
  assert.equal(term('ySySyD'), '曾孙女');
  assert.equal(term('ySySySyS'), '玄孙');
  assert.equal(term('ySySySyD'), '玄孙女');
  assert.equal(rule('ySySySyD').confidence, 'low');
  assert.equal(term('ySySW'), '孙媳妇');
  assert.equal(term('ySyDH'), '孙女婿');
  for (const code of ['yDySyS', 'ySyDyS', 'yDyDyS', 'yDySW', 'yDyDH']) assert.equal(rule(code).confidence, 'low', code);
});

test('普通话: husband and wife, and each other\'s family', () => {
  assert.equal(term('H', 'F'), '丈夫');
  assert.equal(term('W', 'M'), '妻子');
  assert.deepEqual(rule('H', 'F').variants, ['老公', '爱人', '先生']);
  assert.deepEqual(rule('W', 'M').variants, ['老婆', '爱人', '媳妇', '太太']);
  for (const [code, ego] of [['H', 'F'], ['W', 'M']] as const) assert.match(rule(code, ego).note!, /大陆特有/, code);

  assert.equal(term('HF', 'F'), '公公');
  assert.equal(said('HF', 'F'), '爸爸');
  assert.equal(term('HM', 'F'), '婆婆');
  assert.equal(said('HM', 'F'), '妈妈');
  assert.equal(term('WF'), '岳父');
  assert.deepEqual(rule('WF').variants, ['老丈人', '丈人']);
  assert.equal(term('WM'), '岳母');
  assert.deepEqual(rule('WM').variants, ['丈母娘']);

  assert.equal(term('HeB', 'F'), '大伯子');
  assert.equal(said('HeB', 'F'), '大哥');
  assert.equal(term('HyB', 'F'), '小叔子');
  assert.equal(term('HeZ', 'F'), '大姑子');
  assert.equal(term('HyZ', 'F'), '小姑子');
  assert.equal(term('HeBW', 'F'), '嫂子');
  assert.equal(term('HyBW', 'F'), '弟媳');
  for (const code of ['HeBW', 'HyBW']) assert.match(rule(code, 'F').note!, /妯娌/, code);
  assert.equal(term('HeZH', 'F'), '姐夫');
  assert.equal(term('HyZH', 'F'), '妹夫');

  assert.equal(term('WeB'), '大舅子');
  assert.equal(rule('WeB').formal, '内兄');
  assert.equal(term('WyB'), '小舅子');
  assert.equal(rule('WyB').formal, '内弟');
  assert.equal(term('WeZ'), '大姨子');
  assert.equal(term('WyZ'), '小姨子');
  assert.equal(term('WeBW'), '舅嫂');
  assert.equal(said('WeBW'), '嫂子');
  assert.equal(said('WyBW'), '弟妹');
  assert.equal(term('WeZH'), '连襟');
  assert.equal(said('WeZH'), '姐夫');
  assert.equal(rule('WeZH').formal, '襟兄');
  assert.equal(term('WyZH'), '连襟');
  assert.equal(said('WyZH'), '妹夫');
  assert.equal(rule('WyZH').formal, '襟弟');
  assert.equal(term('WeByS'), '内侄');
  assert.equal(term('WyByD'), '内侄女');
});

test('普通话: children\'s spouses, their parents, and step relations', () => {
  assert.equal(term('ySW'), '儿媳妇');
  assert.equal(rule('ySW').formal, '儿媳');
  assert.match(rule('ySW').note!, /妻子/);
  assert.equal(term('yDH'), '女婿');
  assert.equal(term('ySWF'), '亲家公');
  assert.equal(term('yDHF'), '亲家公');
  assert.equal(term('ySWM'), '亲家母');
  assert.equal(term('FW'), '继母');
  assert.deepEqual(rule('FW').variants, ['后妈', '后娘']);
  assert.equal(term('MH'), '继父');
  assert.equal(term('WyS'), '继子');
  assert.equal(term('HyD', 'F'), '继女');
});

test('普通话: where the mainland and Taiwan differ, and where they do not', () => {
  const differs: Array<[string, string, string, Sex?]> = [
    ['FyBW', '婶子', '嬸嬸'], ['FeZH', '姑父', '姑丈'], ['MeZ', '姨妈', '阿姨'], ['MeZH', '姨父', '姨丈'],
    ['eBW', '嫂子', '嫂嫂'], ['FFeB', '伯祖父', '伯公'], ['FFyB', '叔祖父', '叔公'], ['FFeBW', '伯祖母', '伯婆'], ['FFyBW', '叔祖母', '嬸婆'],
    ['FFeZ', '姑奶奶', '姑婆'], ['FFeZH', '姑爷爷', '姑公'], ['FMeZ', '姨奶奶', '姨婆'],
    ['H', '丈夫', '先生', 'F'], ['W', '妻子', '太太'], ['HeB', '大伯子', '大伯', 'F'], ['HyB', '小叔子', '小叔', 'F'], ['HeZ', '大姑子', '大姑', 'F'], ['HyZ', '小姑子', '小姑', 'F'],
    ['WeZH', '连襟', '襟兄'], ['WyZH', '连襟', '襟弟'], ['ySW', '儿媳妇', '媳婦'], ['ySySySyD', '玄孙女', '玄孫'],
  ];
  for (const [code, here, there, ego] of differs) {
    assert.equal(term(code, ego ?? 'M'), here, code);
    assert.equal(taiwan(code, ego ?? 'M'), there, code);
  }
  // In most of these the Taiwanese headword is still known on the mainland, and is kept as a variant.
  for (const [code, v, ego] of [['FyBW', '婶婶'], ['FeZH', '姑丈'], ['MeZ', '阿姨'], ['MeZH', '姨丈'], ['eBW', '嫂嫂'], ['FFeB', '伯公'], ['FFeZ', '姑婆'], ['H', '先生', 'F'], ['W', '太太'], ['HeB', '大伯', 'F'], ['ySW', '媳妇']] as const) {
    assert.ok(rule(code, ego ?? 'M').variants!.includes(v), `${code}: ${v}`);
  }
  // Often claimed to differ, but the same word on both sides (only the script differs).
  const same: Array<[string, string, string, Sex?]> = [
    ['MF', '外公', '外公'], ['MM', '外婆', '外婆'], ['MMeZ', '姨婆', '姨婆'], ['MeBW', '舅妈', '舅媽'], ['FeB', '伯父', '伯父'], ['FeBW', '伯母', '伯母'], ['yBW', '弟媳', '弟媳'], ['WF', '岳父', '岳父'], ['WM', '岳母', '岳母'],
    ['HF', '公公', '公公', 'F'], ['HM', '婆婆', '婆婆', 'F'], ['WeB', '大舅子', '大舅子'], ['WyZ', '小姨子', '小姨子'], ['FFF', '曾祖父', '曾祖父'], ['FMeB', '舅公', '舅公'],
  ];
  for (const [code, here, there, ego] of same) {
    assert.equal(term(code, ego ?? 'M'), here, code);
    assert.equal(taiwan(code, ego ?? 'M'), there, code);
  }
  // 姐 and 侄 are how the mainland writes 姊 and 姪.
  assert.equal(term('eZ'), '姐姐');
  assert.equal(taiwan('eZ'), '姊姊');
  assert.equal(term('eByS'), '侄子');
  assert.equal(taiwan('eByS'), '姪子');
});

test('普通话: every chart position is named, follows the spouse, or is deliberately spelled out', () => {
  for (const fam of [chartFamily, asWoman]) {
    const who = fam === asWoman ? 'woman' : 'man';
    const labels = labelAll(fam, 'me', zhCN);
    const none: string[] = [];
    for (const p of fam.people) {
      const l = labels.get(p.id)!;
      assert.ok(['exact', 'ambiguous', 'follow', 'self', 'none'].includes(l.status), p.id);
      assert.ok(l.term, p.id);
      if (l.status === 'none') none.push(p.id);
    }
    assert.deepEqual(none.sort(), [...UNNAMED].sort(), who);
  }
  assert.equal(labelFor(chartFamily, 'me', 'me', zhCN).status, 'self');
  assert.equal(labelFor(chartFamily, 'me', 'me', zhCN).term, '我');
  // What a spelled-out position reads like.
  assert.equal(labelFor(chartFamily, 'me', 'mf_eb', zhCN).term, '外公的哥哥');
  assert.equal(labelFor(chartFamily, 'me', 'mf_eb_w', zhCN).term, '外公的嫂子');
  assert.equal(labelFor(chartFamily, 'me', 'mf_yb_w', zhCN).term, '外公的弟媳');
});

test('普通话: a spouse\'s relatives with no word of their own follow what the spouse says', () => {
  for (const fam of [chartFamily, asWoman]) {
    const expected: Record<string, string> = {
      sp_ff: '爷爷', sp_mm: '外婆', sp_f_eb: '伯父', sp_f_yb_w: '婶子', sp_f_z: '姑姑', sp_f_z_h: '姑父', sp_m_b: '舅舅', sp_m_z: '姨妈', sp_m_z_h: '姨父',
      sp_zs: '外甥', sp_yz_d: '外甥女',
    };
    for (const [id, want] of Object.entries(expected)) {
      const l = labelFor(fam, 'me', id, zhCN);
      assert.equal(l.status, 'follow', id);
      assert.equal(l.term, want, id);
    }
  }
  // A wife has no word of her own for her husband's nephews and nieces; a husband has 内侄 for his wife's brother's children.
  assert.equal(labelFor(asWoman, 'me', 'sp_bs', zhCN).status, 'follow');
  assert.equal(labelFor(asWoman, 'me', 'sp_bs', zhCN).term, '侄子');
  assert.equal(labelFor(chartFamily, 'me', 'sp_bs', zhCN).status, 'exact');
  assert.equal(labelFor(chartFamily, 'me', 'sp_bs', zhCN).term, '内侄');
});
