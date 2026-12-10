import { test } from 'node:test';
import assert from 'node:assert/strict';
import { label } from '../src/engine.ts';
import type { Age, Pack, Rel, Sex, Step } from '../src/engine.ts';
import { enUS } from '../src/packs/en-US.ts';
import { jaJP } from '../src/packs/ja-JP.ts';
import { koKR } from '../src/packs/ko-KR.ts';
import { zhCN } from '../src/packs/zh-CN.ts';
import { zhTW } from '../src/packs/zh-TW.ts';
import { resolveSource } from '../src/sources.ts';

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
const term = (pack: Pack, code: string, ego: Sex = 'M') => label(pack, path(code), ego).term;

test('every cited source key resolves to a title and a URL', () => {
  for (const pack of [zhTW, zhCN, enUS, jaJP, koKR]) {
    for (const rule of pack.rules) {
      for (const key of rule.sources ?? []) {
        const s = resolveSource(key);
        assert.ok(s && s.url.startsWith('https://') && s.title, `${pack.id} ${rule.kin}: ${key}`);
      }
    }
  }
});

test('only the step relations are still unchecked; everything else has sources', () => {
  for (const pack of [zhTW, enUS]) {
    const unchecked = pack.rules.filter((r) => !r.confidence).map((r) => r.kin).sort();
    assert.deepEqual(unchecked, ['ED', 'ES', 'FW', 'MH'], pack.id);
    for (const rule of pack.rules) {
      if (rule.confidence) assert.ok((rule.sources ?? []).length > 0, `${pack.id} ${rule.kin}`);
      if (rule.confidence === 'high') assert.ok(rule.sources!.length >= 2 || pack.id === 'en-US', `${pack.id} ${rule.kin}`);
    }
  }
});

test('every pack: a rule with a confidence has sources, and one without a confidence has none to show', () => {
  for (const pack of [zhTW, zhCN, enUS, jaJP, koKR]) {
    assert.ok(pack.rules.length > 0 && pack.selfTerm && pack.joiner !== undefined, pack.id);
    for (const rule of pack.rules) {
      assert.ok(rule.term, `${pack.id} ${rule.kin}`);
      if (rule.confidence) assert.ok((rule.sources ?? []).length > 0, `${pack.id} ${rule.kin}`);
    }
  }
});

test('台灣華語: elder/younger matters only where the sources say it does', () => {
  // Father's brothers split by age relative to father; his sisters and mother's siblings do not.
  assert.equal(term(zhTW, 'FeB'), '伯父');
  assert.equal(term(zhTW, 'FyB'), '叔叔');
  for (const code of ['FeZ', 'FyZ', 'FZ']) assert.equal(term(zhTW, code), '姑姑', code);
  for (const code of ['MeB', 'MyB', 'MB']) assert.equal(term(zhTW, code), '舅舅', code);
  for (const code of ['MeZ', 'MyZ', 'MZ']) assert.equal(term(zhTW, code), '阿姨', code);
});

test('台灣華語: 堂 is father\'s brothers\' children, 表 is everyone else', () => {
  assert.equal(term(zhTW, 'FeBeS'), '堂哥');
  assert.equal(term(zhTW, 'FyByD'), '堂妹');
  for (const via of ['FeZ', 'MeB', 'MyZ']) {
    assert.equal(term(zhTW, via + 'eS'), '表哥', via);
    assert.equal(term(zhTW, via + 'yD'), '表妹', via);
  }
  assert.equal(term(zhTW, 'FeBeSW'), '堂嫂');
  assert.equal(term(zhTW, 'MeBeSW'), '表嫂');
  // Cousins' children follow the cousin's sex (MOE dictionary), not the side.
  assert.equal(term(zhTW, 'FeBeSyS'), '堂姪');
  assert.equal(term(zhTW, 'MeZeSyS'), '表姪');
  assert.equal(term(zhTW, 'MeZeDyS'), '表甥');
});

test('台灣華語: grandparents\' siblings', () => {
  assert.equal(term(zhTW, 'FFeB'), '伯公');
  assert.equal(term(zhTW, 'FFyB'), '叔公');
  assert.equal(term(zhTW, 'FFyBW'), '嬸婆');
  for (const code of ['FFeZ', 'MFyZ']) assert.equal(term(zhTW, code), '姑婆', code);
  for (const code of ['FMeB', 'MMyB']) assert.equal(term(zhTW, code), '舅公', code);
  for (const code of ['FMeZ', 'MMyZ']) assert.equal(term(zhTW, code), '姨婆', code);
  assert.equal(term(zhTW, 'FFeZH'), '姑公');
  assert.equal(term(zhTW, 'MMyZH'), '姨公');
});

test('台灣華語: in-laws depend on whose side and on age', () => {
  assert.equal(term(zhTW, 'HF', 'F'), '公公');
  assert.equal(term(zhTW, 'WF'), '岳父');
  assert.equal(term(zhTW, 'HeB', 'F'), '大伯');
  assert.equal(term(zhTW, 'HyZ', 'F'), '小姑');
  assert.equal(term(zhTW, 'WeB'), '大舅子');
  assert.equal(term(zhTW, 'WyZ'), '小姨子');
  assert.equal(term(zhTW, 'WeZH'), '襟兄');
  assert.equal(term(zhTW, 'WyZH'), '襟弟');
  assert.equal(term(zhTW, 'ySW'), '媳婦');
  assert.equal(term(zhTW, 'yDHF'), '親家公');
  assert.equal(term(zhTW, 'ySWM'), '親家母');
});

test('台灣華語: relatives whose sources conflict are spelled out, not named', () => {
  for (const code of ['eZySyS', 'eBeDyS']) {
    assert.equal(label(zhTW, path(code), 'M').status, 'none', code);
  }
});

test('台灣華語: a contested term that is shown says so and is marked low confidence', () => {
  const l = label(zhTW, path('FeByDyS'), 'M');
  assert.equal(l.term, '堂外甥');
  assert.equal(l.rules[0].confidence, 'low');
  assert.deepEqual(l.rules[0].variants, ['表姪']);
  assert.match(l.rules[0].note ?? '', /說法不一/);
  // A father's cousin is 堂伯 or 堂叔 depending on age relative to the father.
  assert.equal(label(zhTW, path('FFeBeS'), 'M').term, '堂伯／堂叔');
});

test('American English collapses side, age and marriage distinctions', () => {
  for (const code of ['FeB', 'FyB', 'MeB', 'FeZH', 'MyZH']) assert.equal(term(enUS, code), 'uncle', code);
  for (const code of ['FeZ', 'MyZ', 'FeBW', 'MyBW']) assert.equal(term(enUS, code), 'aunt', code);
  for (const code of ['FF', 'MF']) assert.equal(term(enUS, code), 'grandfather', code);
  for (const code of ['FeBeS', 'FeZyD', 'MyByS', 'MeZeD']) assert.equal(term(enUS, code), 'cousin', code);
  for (const code of ['WeB', 'HyB', 'eZH', 'WyZH', 'HeZH']) assert.equal(term(enUS, code), 'brother-in-law', code);
  for (const code of ['WeZ', 'yBW', 'HeBW', 'WyBW']) assert.equal(term(enUS, code), 'sister-in-law', code);
  for (const code of ['FFeB', 'MMyB', 'FMeZH']) assert.equal(term(enUS, code), 'great-uncle', code);
  for (const code of ['eBySyS', 'yZyDyS']) assert.equal(term(enUS, code), 'grandnephew', code);
});

test('American English cousin degrees', () => {
  assert.equal(term(enUS, 'FeBeSyS'), 'first cousin once removed');
  assert.equal(term(enUS, 'FFeBeS'), 'first cousin once removed');
  assert.equal(term(enUS, 'MFyZeDyD'), 'second cousin');
});

test('American English has no conventional term for these, so none is invented', () => {
  for (const code of ['FeBeSW', 'eBySW', 'ySWF']) {
    assert.equal(label(enUS, path(code), 'M').status, 'none', code);
  }
});

test('American English: a relative with no term is described with the terms that exist', () => {
  assert.equal(label(enUS, path('ySySW'), 'M').term, "grandson's wife");
  assert.equal(label(enUS, path('ySyDH'), 'F').term, "granddaughter's husband");
});
