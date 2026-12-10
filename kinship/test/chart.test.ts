import { test } from 'node:test';
import assert from 'node:assert/strict';
import { labelAll, labelFor } from '../src/engine.ts';
import type { Family } from '../src/engine.ts';
import { CHART_UNCLES, chartFamily } from '../src/chart-family.ts';
import { folding } from '../src/fold.ts';
import { enUS } from '../src/packs/en-US.ts';
import { zhTW } from '../src/packs/zh-TW.ts';

const UNNAMED: string[] = [];

const asWoman: Family = {
  ...chartFamily,
  people: chartFamily.people.map((p) => (p.id === 'me' ? { ...p, sex: 'F' } : p.id === 'sp' ? { ...p, sex: 'M' } : p)),
};

test('every position on the chart has a 台灣華語 term, whoever I am', () => {
  for (const fam of [chartFamily, asWoman]) {
    for (const [id, l] of labelAll(fam, 'me', zhTW)) {
      // A niece's and a sister's child's children have no established term; the chart spells them out.
      const expected = UNNAMED.includes(id) ? ['none'] : ['exact', 'follow', 'self'];
      assert.ok(expected.includes(l.status), `${id}: ${l.status} ${l.term}`);
    }
  }
});

test('the chart spans four generations up and four down', () => {
  const z = labelAll(chartFamily, 'me', zhTW);
  const expected: Record<string, string> = {
    ffff: '高祖父', fffm: '高祖母', fff: '曾祖父', ffm: '曾祖母', mff: '外曾祖父', ff: '爺爺', mm: '外婆',
    ff_eb: '伯公', ff_yb_w: '嬸婆', ff_z: '姑婆', ff_z_h: '姑公', fm_b: '舅公', fm_b_w: '舅婆', fm_z: '姨婆', fm_z_h: '姨公',
    mf_yb: '叔公', mm_b: '舅公', mm_z: '姨婆',
    tang_e_s_w: '堂嫂', tang_e_d_h: '堂姊夫', tang_y_s_w: '堂弟媳', tang_y_d_h: '堂妹夫',
    biao_g_s_w: '表嫂', biao_j_d_h: '表姊夫', biao_j_s_w: '表弟媳', biao_y_d_h: '表妹夫',
    tang_e_s: '堂哥', tang_y_d: '堂妹', biao_g_s: '表哥', biao_j_d: '表姊', biao_y_d: '表妹',
    eb_w: '嫂嫂', yb_w: '弟媳', ez_h: '姊夫', yz_h: '妹夫',
    bs: '姪子', zd: '外甥女', s_w: '媳婦', d_h: '女婿', bss: '姪孫', bsd: '姪孫女',
    ss: '孫子', ss_w: '孫媳婦', sd_h: '孫女婿', ds: '外孫', dd: '外孫女', sss: '曾孫', ssd: '曾孫女', ssss: '玄孫',
  };
  for (const [id, term] of Object.entries(expected)) assert.equal(z.get(id)!.term, term, id);
  const e = labelAll(chartFamily, 'me', enUS);
  assert.equal(e.get('ffff')!.term, 'great-great-grandfather');
  assert.equal(e.get('ssss')!.term, 'great-great-grandson');
  assert.deepEqual(CHART_UNCLES.map((id) => e.get(id)!.term), Array(5).fill('uncle'));
  assert.equal(new Set(CHART_UNCLES.map((id) => z.get(id)!.term)).size, 5);
});

test('what they call me depends on whether I am a man or a woman', () => {
  const pairs: [string, string, string][] = [
    ['ffff', '玄孫', '玄孫'], ['fff', '曾孫', '曾孫女'], ['ff', '孫子', '孫女'], ['mf', '外孫', '外孫女'],
    ['f_eb', '姪子', '姪女'], ['m_b', '外甥', '外甥女'], ['ff_eb', '姪孫', '姪孫女'],
    ['eb', '弟弟', '妹妹'], ['yz', '哥哥', '姊姊'], ['tang_e_s', '堂弟', '堂妹'], ['biao_j_s', '表哥', '表姊'],
    ['bs', '叔叔', '姑姑'], ['zs', '舅舅', '阿姨'], ['s', '爸爸', '媽媽'], ['ss', '爺爺', '奶奶'], ['ds', '外公', '外婆'],
    ['sss', '曾祖父', '曾祖母'], ['ssss', '高祖父', '高祖母'], ['s_w', '公公', '婆婆'], ['d_h', '岳父', '岳母'],
    ['sp', '先生', '太太'], ['sp_f', '女婿', '媳婦'],
  ];
  for (const [id, man, woman] of pairs) {
    assert.equal(labelFor(chartFamily, id, 'me', zhTW).term, man, `${id} to a man`);
    assert.equal(labelFor(asWoman, id, 'me', zhTW).term, woman, `${id} to a woman`);
  }
});

test('great-uncles related only through a grandmother are still found', () => {
  // 奶奶's brother has no parents on the chart; a placeholder parent id links them.
  assert.equal(labelFor(chartFamily, 'me', 'fm_b', zhTW).code, 'FMeB');
  assert.equal(labelFor(chartFamily, 'me', 'mm_z', zhTW).code, 'MMyZ');
});

test("my spouse's grandparents, uncles and aunts take my spouse's words for them", () => {
  const z = labelAll(chartFamily, 'me', zhTW);
  const expected: Record<string, string> = {
    sp_ff: '爺爺', sp_fm: '奶奶', sp_mf: '外公', sp_mm: '外婆',
    sp_f_eb: '伯父', sp_f_yb: '叔叔', sp_f_z: '姑姑', sp_m_b: '舅舅', sp_m_z: '阿姨',
  };
  for (const [id, term] of Object.entries(expected)) {
    assert.equal(z.get(id)!.term, term, id);
    assert.equal(z.get(id)!.status, 'follow', id);
  }
});

test('every third-degree relative is on the chart', () => {
  const z = labelAll(chartFamily, 'me', zhTW);
  const expected: Record<string, string> = {
    fff: '曾祖父', ffm: '曾祖母', fmf: '外曾祖父', fmm: '外曾祖母', mff: '外曾祖父', mfm: '外曾祖母', mmf: '外曾祖父', mmm: '外曾祖母',
    sss: '曾孫', ssd: '曾孫女', sd_s: '曾外孫', sd_d: '曾外孫女', ds_s: '外曾孫', ds_d: '外曾孫女', dd_s: '外曾外孫', dd_d: '外曾外孫女',
  };
  for (const [id, term] of Object.entries(expected)) assert.equal(z.get(id)!.term, term, id);
  // The contested ones say so.
  for (const id of ['fmf', 'mmm', 'sd_s', 'dd_d']) {
    assert.equal(z.get(id)!.rules[0].confidence, 'low', id);
    assert.match(z.get(id)!.rules[0].note ?? '', /說法不一/, id);
  }
  // And they have a word for me too.
  assert.equal(labelFor(chartFamily, 'fmf', 'me', zhTW).term, '外曾孫');
  assert.equal(labelFor(chartFamily, 'mmf', 'me', zhTW).term, '外曾外孫');
  assert.equal(labelFor(chartFamily, 'sd_s', 'me', zhTW).term, '外曾祖父');
  assert.equal(labelFor(asWoman, 'dd_d', 'me', zhTW).term, '外曾祖母');
});

test('玄孫 covers a great-grandson\'s son and daughter alike', () => {
  const z = labelAll(chartFamily, 'me', zhTW);
  assert.equal(z.get('ssss')!.term, '玄孫');
  assert.equal(z.get('sssd')!.term, '玄孫');
  assert.deepEqual(z.get('sssd')!.rules[0].variants, ['玄孫女']);
  assert.equal(labelFor(asWoman, 'sssd', 'me', zhTW).term, '高祖母');
});

test('folding a branch hides its descendants but never the line to me or my spouse', () => {
  const fold = folding(chartFamily, ['me', 'sp']);
  const ids = (folded: string[]) => fold.visible(new Set(folded)).people.map((p) => p.id);

  // 伯父's household: his children and grandchildren go, he and 伯母 stay.
  const noCousins = ids(['f_eb']);
  for (const id of ['tang_e_s', 'tang_e_d', 'tang_e_s_s']) assert.ok(!noCousins.includes(id), id);
  for (const id of ['f_eb', 'f_eb_w', 'tang_y_s']) assert.ok(noCousins.includes(id), id);
  // Two children, their husband and wife, and four grandchildren.
  assert.equal(fold.counts.get('f_eb'), 8);
  for (const id of ['tang_e_s_w', 'tang_e_d_h']) assert.ok(!noCousins.includes(id), id);

  // 爺爺: uncles, aunts, their spouses and descendants go; 爸爸, my siblings and I stay.
  const noUncles = ids(['ff']);
  for (const id of ['f_eb', 'f_eb_w', 'f_z_h', 'tang_y_d', 'biao_g_s_s']) assert.ok(!noUncles.includes(id), id);
  for (const id of ['ff', 'fm', 'f', 'm', 'me', 'eb', 'ff_eb', 'm_b']) assert.ok(noUncles.includes(id), id);

  // My spouse's parents: the siblings-in-law go, my spouse stays.
  const noInLaws = ids(['sp_f']);
  assert.ok(!noInLaws.includes('sp_eb') && !noInLaws.includes('sp_bs'));
  assert.ok(noInLaws.includes('sp') && noInLaws.includes('sp_f') && noInLaws.includes('sp_f_eb'));

  // Everything folded leaves the direct ancestors, their spouses, me and my spouse.
  const core = ids(fold.all);
  assert.ok(core.includes('ffff') && core.includes('mmm') && core.includes('sp_mm') && core.includes('me'));
  for (const id of ['eb', 's', 'ff_eb', 'm_b', 'sp_eb']) assert.ok(!core.includes(id), id);

});

test('folding above someone hides that whole side of the family', () => {
  const fold = folding(chartFamily, ['me', 'sp']);
  const ids = (up: string[]) => fold.visible(new Set(), new Set(up)).people.map((p) => p.id);

  // Above my spouse: every in-law goes, my spouse stays.
  const noInLaws = ids(['sp']);
  assert.ok(noInLaws.includes('sp'));
  assert.deepEqual(noInLaws.filter((id) => id.startsWith('sp_')), []);
  assert.equal(noInLaws.length, chartFamily.people.length - fold.countsUp.get('sp')!);

  // Above 爸爸: his parents, siblings, cousins' families go; he, 媽媽 and her side stay.
  const noFatherSide = ids(['f']);
  for (const id of ['ff', 'fm', 'fff', 'fmf', 'ff_eb', 'f_eb', 'f_z_h', 'tang_e_s', 'biao_g_d_d']) assert.ok(!noFatherSide.includes(id), id);
  for (const id of ['f', 'm', 'mf', 'm_b', 'me', 'eb', 's', 'sp_f']) assert.ok(noFatherSide.includes(id), id);

  // Above me: only my spouse's family, my spouse, my descendants and I are left.
  const justUs = ids(['me']);
  for (const id of ['f', 'm', 'eb', 'yz', 'bs', 'm_b']) assert.ok(!justUs.includes(id), id);
  for (const id of ['me', 'sp', 's', 'ssss', 'sp_f', 'sp_eb']) assert.ok(justUs.includes(id), id);

  // Married-in relatives with no parents on the chart cannot fold upwards.
  assert.equal(fold.countsUp.has('f_eb_w'), false);
  assert.equal(fold.countsUp.has('eb'), false);
});
