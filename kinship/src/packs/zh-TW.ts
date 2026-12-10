import type { Pack, Rule } from '../engine.ts';

// 台灣華語 (Taiwanese Mandarin).
// Every rule with a `confidence` was checked against the sources listed in
// research/kin-terms-research.md; source keys resolve through sources.ts.
// `term` is the everyday word for the relationship, `address` what you say to
// the person's face, `formal` the written form. Forms that sources label as
// northern/mainland usage (姥姥, 大爺, 嬸子 …) are deliberately left out.

type Conf = Rule['confidence'];
const r = (kin: string, term: string, confidence: Conf, sources: string[], extra: Partial<Rule> = {}): Rule => ({
  kin, term, confidence, sources, ...extra,
});

/** 表: children of father's sisters and of mother's brothers and sisters (T1, R:表兄弟). */
function biao(suffix: string, term: string, confidence: Conf, sources: string[], extra: Partial<Rule> = {}): Rule[] {
  return ['FZ', 'MG'].map((via) => r(via + suffix, term, confidence, sources, extra));
}

const EITHER_SIDE = '教育部辭典 2022 年起註明「今亦稱」不分父母雙方；外公／阿公兩種用法都通行。';
const ORDER = '常依排行加上大、二、三…小，例如大伯、二伯、小叔。';

export const zhTW: Pack = {
  id: 'zh-TW',
  name: '台灣華語',
  selfTerm: '我',
  joiner: '的',
  ordinals: ['大', '二', '三', '四', '五', '六', '七', '八', '九', '十'],
  words: {
    F: '爸爸', M: '媽媽', B: '兄弟', Z: '姊妹', S: '兒子', D: '女兒', H: '先生', W: '太太',
    eB: '哥哥', yB: '弟弟', eZ: '姊姊', yZ: '妹妹',
  },
  rules: [
    // ── 直系 ──
    r('F', '爸爸', 'high', ['T1', 'T3', 'R:父親', 'R:爸爸'], { formal: '父親', variants: ['爸'] }),
    r('M', '媽媽', 'high', ['T1', 'T3', 'R:母親', 'R:媽媽'], { formal: '母親', variants: ['媽'] }),
    r('FF', '爺爺', 'high', ['T1', 'T3', 'T4', 'R:祖父', 'R:爺爺', 'C:阿公'], { formal: '祖父', variants: ['阿公'], note: EITHER_SIDE }),
    r('FM', '奶奶', 'high', ['T1', 'T3', 'T4', 'R:祖母', 'R:奶奶', 'C:外婆'], { formal: '祖母', variants: ['阿嬤'], note: EITHER_SIDE }),
    r('MF', '外公', 'high', ['T1', 'T3', 'T4', 'R:外祖父', 'R:外公', 'C:外公', 'NT'], { formal: '外祖父', variants: ['阿公'], note: EITHER_SIDE }),
    r('MM', '外婆', 'high', ['T1', 'T3', 'T4', 'R:外祖母', 'R:外婆', 'C:外婆', 'NT'], { formal: '外祖母', variants: ['阿嬤'], note: EITHER_SIDE }),
    r('FFF', '曾祖父', 'high', ['R:曾祖父', 'C:曾祖父', 'S:阿祖'], { address: ['阿祖'], variants: ['曾祖'] }),
    r('FFM', '曾祖母', 'high', ['R:曾祖母', 'C:曾祖母', 'S:阿祖'], { address: ['阿祖'] }),
    r('FFFF', '高祖父', 'high', ['R:高祖', 'R:高祖母', 'W1'], { variants: ['高祖'] }),
    r('FFFM', '高祖母', 'high', ['R:高祖母', 'R:高祖', 'W1']),
    r('MFF', '外曾祖父', 'medium', ['W1', 'W2', 'W4', 'J'], { note: '辭典未收，僅次要來源一致。' }),
    r('MFM', '外曾祖母', 'medium', ['W1', 'W2', 'W4', 'J'], { note: '辭典未收，僅次要來源一致。' }),
    // 祖母、外祖母的父母：來源說法不一，列出各種說法並標為低可信度。
    r('FMF', '外曾祖父', 'low', ['W2', 'J', 'W4'], { variants: ['曾外祖父'], note: '各來源說法不一，教育部辭典沒有收；有的稱「外曾祖父」，有的稱「曾外祖父」。' }),
    r('FMM', '外曾祖母', 'low', ['W2', 'J', 'W4'], { variants: ['曾外祖母'], note: '各來源說法不一，教育部辭典沒有收；有的稱「外曾祖母」，有的稱「曾外祖母」。' }),
    r('MMF', '外曾祖父', 'low', ['W1', 'J'], { variants: ['外曾外祖父'], note: '各來源說法不一，教育部辭典沒有收；有的把媽媽那邊的曾祖輩都稱「外曾祖父」，有的另稱「外曾外祖父」。' }),
    r('MMM', '外曾祖母', 'low', ['W1', 'J'], { variants: ['外曾外祖母'], note: '各來源說法不一，教育部辭典沒有收；有的把媽媽那邊的曾祖輩都稱「外曾祖母」，有的另稱「外曾外祖母」。' }),
    r('S', '兒子', 'high', ['T2', 'T3', 'T4', 'R:兒子'], { byName: true }),
    r('D', '女兒', 'high', ['T2', 'T3', 'T4', 'R:女兒'], { byName: true }),
    r('SS', '孫子', 'high', ['T1', 'T2', 'T3', 'T4', 'R:孫子'], { byName: true }),
    r('SD', '孫女', 'high', ['T1', 'T2', 'T3', 'R:孫女'], { byName: true }),
    r('DS', '外孫', 'high', ['T1', 'T2', 'T3', 'T4', 'R:外孫'], { byName: true, variants: ['孫子'] }),
    r('DD', '外孫女', 'high', ['T1', 'T2', 'T3', 'R:外孫女'], { byName: true, variants: ['孫女'] }),
    r('SSS', '曾孫', 'high', ['R:曾孫', 'C:曾孫', 'W1'], { byName: true }),
    r('SSD', '曾孫女', 'medium', ['W4', 'J'], { byName: true, note: '辭典未收，依「曾孫」規則構成。' }),
    r('SSSS', '玄孫', 'high', ['R:玄孫', 'W1'], { byName: true, variants: ['元孫'], note: '教育部辭典：曾孫的子女，從自己往下數第五代。' }),
    r('SSSD', '玄孫', 'high', ['R:玄孫', 'W1'], { byName: true, variants: ['玄孫女'], note: '教育部辭典的「玄孫」指曾孫的子女，不分男女；要強調是女生時也說「玄孫女」，但辭典沒有另外收這個詞。' }),
    r('DSS', '外曾孫', 'low', ['W4', 'J', 'W2'], { byName: true, note: '辭典未收。' }),
    r('DSD', '外曾孫女', 'low', ['W4', 'J', 'W2'], { byName: true, note: '辭典未收。' }),
    r('SDS', '曾外孫', 'low', ['W4', 'J', 'W2'], { byName: true, variants: ['外曾孫'], note: '各來源說法不一，教育部辭典沒有收；有的稱「曾外孫」，有的稱「外曾孫」。日常直接叫名字。' }),
    r('SDD', '曾外孫女', 'low', ['W4', 'J', 'W2'], { byName: true, variants: ['外曾孫女'], note: '各來源說法不一，教育部辭典沒有收；有的稱「曾外孫女」，有的稱「外曾孫女」。日常直接叫名字。' }),
    r('DDS', '外曾外孫', 'low', ['J', 'W4'], { byName: true, variants: ['重外孫'], note: '各來源說法不一，教育部辭典沒有收；有的稱「外曾外孫」，有的稱「重外孫」。日常直接叫名字。' }),
    r('DDD', '外曾外孫女', 'low', ['J', 'W4'], { byName: true, variants: ['重外孫女'], note: '各來源說法不一，教育部辭典沒有收；有的稱「外曾外孫女」，有的稱「重外孫女」。日常直接叫名字。' }),
    r('SSW', '孫媳婦', 'medium', ['S:孫新婦', 'W4', 'J'], { byName: true, variants: ['孫媳'] }),
    r('SDH', '孫女婿', 'high', ['R:孫女婿', 'K:孫女婿', 'W4'], { byName: true }),
    r('DSW', '外孫媳婦', 'low', ['W4', 'J'], { byName: true, variants: ['外孫媳'], note: '辭典沒有收這個詞，依「外孫」加「媳婦」的構詞而來。' }),
    r('DDH', '外孫女婿', 'low', ['W4', 'J'], { byName: true, note: '辭典沒有收這個詞，依「外孫女」加「婿」的構詞而來。' }),

    // ── 兄弟姊妹 ──
    r('eB', '哥哥', 'high', ['T1', 'T2', 'T3', 'T4', 'R:哥哥'], { address: ['哥哥', '哥'], formal: '兄', note: '常依排行稱大哥、二哥。', ranked: '哥' }),
    r('yB', '弟弟', 'high', ['T1', 'T3', 'T4', 'R:弟弟', 'W3'], { byName: true }),
    r('eZ', '姊姊', 'high', ['T1', 'T3', 'T4', 'R:姊姊', 'R:姐姐'], { address: ['姊姊', '姊'], variants: ['姐姐'], ranked: '姊' }),
    r('yZ', '妹妹', 'high', ['T1', 'T3', 'T4', 'R:妹妹'], { byName: true }),
    r('eBW', '嫂嫂', 'high', ['T1', 'T2', 'T3', 'T4', 'R:嫂嫂', 'R:大嫂', 'R:嫂子'], { variants: ['大嫂', '嫂子'], note: '「大嫂」專指大哥的太太。', ranked: '嫂' }),
    r('yBW', '弟媳', 'high', ['T1', 'T2', 'T3', 'T4', 'R:弟媳', 'R:弟妹', 'R:弟婦'], { byName: true, variants: ['弟妹', '弟婦'], note: '「弟妹」也可指弟弟和妹妹。' }),
    r('eZH', '姊夫', 'high', ['T1', 'T2', 'T3', 'T4', 'R:姊夫', 'R:姐夫'], { variants: ['姐夫', '姊丈'] }),
    r('yZH', '妹夫', 'high', ['T1', 'T2', 'T3', 'T4', 'R:妹夫', 'R:妹婿'], { byName: true, variants: ['妹婿', '妹丈'] }),
    r('BS', '姪子', 'high', ['T1', 'T2', 'T3', 'T4', 'R:姪子', 'C:姪子'], { byName: true, variants: ['姪兒'] }),
    r('BD', '姪女', 'high', ['T1', 'T2', 'T3', 'T4', 'R:姪女'], { byName: true }),
    r('ZS', '外甥', 'high', ['T1', 'T2', 'T3', 'T4', 'R:外甥', 'C:外甥'], { byName: true }),
    r('ZD', '外甥女', 'high', ['T1', 'T2', 'T3', 'T4', 'R:外甥女'], { byName: true }),
    r('BSW', '姪媳婦', 'medium', ['W4', 'J', 'S:孫新婦'], { byName: true, variants: ['姪媳'] }),
    r('BDH', '姪女婿', 'high', ['R:姪女婿', 'K:姪女婿', 'W4'], { byName: true, variants: ['姪婿'] }),
    r('ZSW', '外甥媳婦', 'low', ['K:外甥媳婦', 'J'], { byName: true }),
    r('ZDH', '外甥女婿', 'low', ['K:外甥女婿', 'J'], { byName: true }),
    r('BSS', '姪孫', 'high', ['R:姪孫', 'K:姪孫', 'W4'], { byName: true }),
    r('BSD', '姪孫女', 'medium', ['K:姪孫女', 'W4'], { byName: true }),
    // 姊妹的孫子女（ZSS, ZSD）：沒有確立的稱呼，不收。

    // ── 父母的兄弟姊妹 ──
    r('FeB', '伯父', 'high', ['T1', 'T2', 'T3', 'T4', 'R:伯父', 'R:伯伯'], { address: ['伯伯', '阿伯'], note: `比爸爸年長的兄弟。${ORDER}`, ranked: '伯' }),
    r('FyB', '叔叔', 'high', ['T1', 'T2', 'T3', 'T4', 'R:叔父', 'R:叔叔'], { address: ['叔叔', '阿叔'], formal: '叔父', note: `比爸爸年幼的兄弟。${ORDER}`, ranked: '叔' }),
    r('FeBW', '伯母', 'high', ['T1', 'T2', 'T3', 'T4', 'R:伯母', 'C:伯母'], { address: ['伯母', '阿姆'], ranked: '伯母' }),
    r('FyBW', '嬸嬸', 'high', ['T1', 'T2', 'T3', 'T4', 'R:嬸嬸', 'R:嬸母', 'R:叔母'], { address: ['嬸嬸', '阿嬸'], formal: '叔母', variants: ['嬸母'], ranked: '嬸' }),
    r('FZ', '姑姑', 'high', ['T1', 'T2', 'T3', 'T4', 'R:姑姑', 'R:姑媽', 'R:姑母'], { address: ['姑姑', '阿姑'], formal: '姑母', variants: ['姑媽'], note: '不分比爸爸大或小。常依排行稱大姑、二姑、小姑。', ranked: '姑' }),
    r('FZH', '姑丈', 'high', ['T1', 'T2', 'T3', 'T4', 'R:姑丈', 'R:姑父', 'C:姑丈'], { variants: ['姑父'], ranked: '姑丈' }),
    r('MB', '舅舅', 'high', ['T1', 'T2', 'T3', 'T4', 'R:舅舅', 'R:舅父'], { address: ['舅舅', '阿舅'], formal: '舅父', note: '不分比媽媽大或小。常依排行稱大舅、二舅、小舅。', ranked: '舅' }),
    r('MBW', '舅媽', 'high', ['T1', 'T2', 'T3', 'T4', 'R:舅媽', 'R:舅母', 'C:舅媽'], { formal: '舅母', ranked: '舅媽' }),
    r('MZ', '阿姨', 'high', ['T1', 'T2', 'T3', 'T4', 'R:阿姨', 'R:姨媽', 'R:姨母', 'C:阿姨'], { formal: '姨母', variants: ['姨媽'], note: '不分比媽媽大或小。常依排行稱大姨、二姨、小姨。', ranked: '姨' }),
    r('MZH', '姨丈', 'high', ['T1', 'T2', 'T3', 'T4', 'R:姨丈', 'R:姨父', 'C:姨丈'], { variants: ['姨父'], ranked: '姨丈' }),

    // ── 堂：伯叔的子女（T1, R:堂兄弟）。長幼以自己為準。 ──
    r('FBeS', '堂哥', 'high', ['T1', 'T3', 'T4', 'R:堂哥', 'R:堂兄', 'C:堂哥'], { address: ['堂哥', '哥'], formal: '堂兄' }),
    r('FByS', '堂弟', 'high', ['T3', 'T4', 'R:堂弟'], { byName: true }),
    r('FBeD', '堂姊', 'high', ['T1', 'T3', 'T4', 'R:堂姊'], { address: ['堂姊', '姊'], variants: ['堂姐'] }),
    r('FByD', '堂妹', 'high', ['T3', 'T4', 'R:堂妹'], { byName: true }),
    r('FBeSW', '堂嫂', 'medium', ['K:堂嫂', 'W3', 'W4', 'J']),
    r('FBySW', '堂弟媳', 'low', ['J'], { byName: true }),
    r('FBeDH', '堂姊夫', 'medium', ['W3', 'J'], { variants: ['堂姐夫'] }),
    r('FByDH', '堂妹夫', 'medium', ['K:堂妹夫', 'W3', 'J'], { byName: true }),
    r('FBSS', '堂姪', 'high', ['R:堂姪', 'W4', 'J'], { byName: true }),
    r('FBSD', '堂姪女', 'medium', ['W4', 'J'], { byName: true }),
    // 堂姊妹的子女：來源說法不一，列出各種說法並標為低可信度。
    r('FBDS', '堂外甥', 'low', ['J', 'W4'], { byName: true, variants: ['表姪'], note: '各來源說法不一：有的稱「堂外甥」，有的歸為「表姪」；教育部辭典沒有收。日常直接叫名字。' }),
    r('FBDD', '堂外甥女', 'low', ['J', 'W4'], { byName: true, variants: ['表姪女'], note: '各來源說法不一：有的稱「堂外甥女」，有的歸為「表姪女」；教育部辭典沒有收。日常直接叫名字。' }),

    // ── 表：姑、舅、姨的子女 ──
    ...biao('eS', '表哥', 'high', ['T1', 'T3', 'T4', 'R:表哥', 'C:表哥', 'R:表兄弟'], { formal: '表兄' }),
    ...biao('yS', '表弟', 'high', ['T3', 'T4', 'R:表弟'], { byName: true }),
    ...biao('eD', '表姊', 'high', ['T1', 'T3', 'T4', 'R:表姊'], { variants: ['表姐'] }),
    ...biao('yD', '表妹', 'high', ['T3', 'T4', 'R:表妹'], { byName: true }),
    ...biao('eSW', '表嫂', 'medium', ['K:表嫂', 'W3', 'W4']),
    ...biao('ySW', '表弟媳', 'low', ['W3'], { byName: true, variants: ['表弟妹'] }),
    ...biao('eDH', '表姊夫', 'medium', ['K:表姐夫', 'W3'], { variants: ['表姐夫'] }),
    ...biao('yDH', '表妹夫', 'low', ['W3'], { byName: true }),
    // 教育部辭典以表親本人的性別區分：表兄弟的子女是表姪，表姊妹的兒子是表甥。
    ...biao('SS', '表姪', 'high', ['R:表姪', 'K:表姪'], { byName: true }),
    ...biao('SD', '表姪女', 'high', ['R:表姪', 'K:表姪女'], { byName: true }),
    ...biao('DS', '表甥', 'medium', ['R:表甥', 'W4'], { byName: true }),
    ...biao('DD', '表甥女', 'medium', ['R:表甥', 'W4'], { byName: true, note: '辭典只收「表甥」。' }),

    // ── 祖父母的兄弟姊妹。長幼以祖父為準。 ──
    r('FFeB', '伯公', 'high', ['T1', 'R:伯公', 'S:伯公', 'K:伯祖父'], { formal: '伯祖父' }),
    r('FFyB', '叔公', 'high', ['T1', 'R:叔公', 'C:叔公', 'S:叔公'], { formal: '叔祖父' }),
    r('FFeBW', '伯婆', 'medium', ['R:伯祖母', 'R:伯婆', 'S:姆婆', 'W2'], { formal: '伯祖母', variants: ['姆婆'], note: '口語常用源自台語的「姆婆」。' }),
    r('FFyBW', '嬸婆', 'high', ['R:嬸婆', 'C:嬸婆', 'R:叔祖母', 'S:嬸婆'], { formal: '叔祖母', variants: ['叔婆'] }),
    r('MFeB', '伯公', 'medium', ['W4', 'J', 'R:嬸婆'], { note: '辭典只以父親一方定義伯公；外祖父的哥哥依次要來源同稱。' }),
    r('MFyB', '叔公', 'medium', ['W4', 'J', 'R:嬸婆'], { note: '辭典只以父親一方定義叔公；外祖父的弟弟依次要來源同稱。' }),
    r('MFeBW', '伯婆', 'low', ['W4', 'J'], { variants: ['姆婆'] }),
    r('MFyBW', '嬸婆', 'high', ['R:嬸婆', 'S:嬸婆']),
    r('PFZ', '姑婆', 'high', ['R:姑婆', 'C:姑婆', 'S:姑婆']),
    r('PFZH', '姑公', 'high', ['R:姑公', 'S:丈公', 'K:姑丈公', 'W4'], { address: ['姑丈公', '丈公'], note: '口語常用源自台語的「丈公」「姑丈公」。' }),
    r('PMB', '舅公', 'high', ['R:舅公', 'C:舅公', 'S:舅公']),
    r('PMBW', '舅婆', 'medium', ['S:妗婆', 'K:舅婆', 'W2', 'W4', 'J'], { variants: ['妗婆'], note: '教育部國語辭典未收；台語辭典以「舅婆」對譯「妗婆」。' }),
    r('PMZ', '姨婆', 'high', ['R:姨婆', 'S:姨婆', 'K:姨婆']),
    r('PMZH', '姨公', 'high', ['R:姨公', 'S:丈公', 'K:姨公', 'W4'], { address: ['姨丈公', '丈公'], note: '口語常用源自台語的「丈公」「姨丈公」。' }),

    // ── 父母的堂表兄弟姊妹（堂伯／堂叔、表伯／表叔要看與父親的長幼，兩個並列）──
    r('FFBS', '堂伯／堂叔', 'medium', ['K:堂伯', 'K:堂叔', 'W4', 'J'], { note: '比爸爸年長的叫堂伯，比爸爸年幼的叫堂叔。' }),
    ...['FFZS', 'FMGS'].map((kin) => r(kin, '表伯／表叔', 'medium', ['R:表叔', 'W4', 'J'], { note: '比爸爸年長的叫表伯，比爸爸年幼的叫表叔。' })),
    r('FFBD', '堂姑', 'medium', ['K:堂姑', 'W4', 'J']),
    r('MFBS', '堂舅', 'medium', ['K:堂舅', 'W4', 'J']),
    r('MFBD', '堂姨', 'medium', ['K:堂姨', 'W4', 'J']),
    ...['FFZD', 'FMGD'].map((kin) => r(kin, '表姑', 'medium', ['W4', 'J', 'W1'])),
    ...['MFZS', 'MMGS'].map((kin) => r(kin, '表舅', 'medium', ['W4', 'J'])),
    ...['MFZD', 'MMGD'].map((kin) => r(kin, '表姨', 'medium', ['W4', 'J'])),

    // ── 配偶與姻親 ──
    r('H', '先生', 'high', ['T1', 'T3', 'T4', 'R:丈夫', 'R:先生'], { byName: true, formal: '丈夫', variants: ['老公'] }),
    r('W', '太太', 'high', ['T1', 'T3', 'T4', 'R:妻子', 'R:太太'], { byName: true, formal: '妻子', variants: ['老婆'] }),
    r('HF', '公公', 'high', ['T1', 'R:公公', 'C:公公', 'W1'], { address: ['爸爸'] }),
    r('HM', '婆婆', 'high', ['T1', 'R:婆婆', 'C:婆婆', 'W1'], { address: ['媽媽'] }),
    r('WF', '岳父', 'high', ['T1', 'R:岳父', 'W1'], { address: ['爸爸'], variants: ['丈人'] }),
    r('WM', '岳母', 'high', ['T1', 'R:岳母', 'R:丈母娘', 'W1'], { address: ['媽媽'], variants: ['丈母娘'] }),
    r('HeB', '大伯', 'high', ['T1', 'R:大伯子', 'C:大伯', 'S:大伯', 'W3'], { address: ['大哥'], variants: ['大伯子'], note: '「大伯」也指父親的大哥。先生有好幾位哥哥時依排行稱大伯、二伯。', ranked: '伯' }),
    r('HyB', '小叔', 'high', ['T1', 'R:小叔', 'C:小叔', 'S:小叔', 'W4'], { byName: true, note: '「小叔」也指父親最小的弟弟。' }),
    r('HeZ', '大姑', 'high', ['T1', 'R:大姑', 'R:大姑子', 'W4'], { address: ['姊姊'], variants: ['大姑子'], note: '「大姑」也指父親的大姊。先生有好幾位姊姊時依排行稱大姑、二姑。', ranked: '姑' }),
    r('HyZ', '小姑', 'high', ['T1', 'R:小姑', 'C:小姑', 'R:小姑子', 'S:小姑'], { byName: true, variants: ['小姑子'] }),
    r('HeBW', '嫂嫂', 'medium', ['R:妯娌', 'C:妯娌', 'W3', 'W1', 'W4'], { variants: ['大嫂'], note: '兄弟的太太彼此的關係稱「妯娌」，但不當面這樣叫。' }),
    r('HyBW', '弟媳', 'medium', ['R:妯娌', 'R:嬸', 'W3', 'W1'], { byName: true, variants: ['弟妹', '小嬸'], note: '兄弟的太太彼此的關係稱「妯娌」，但不當面這樣叫。' }),
    r('HeZH', '姊夫', 'medium', ['W3', 'T4'], { note: '沒有專屬稱呼，跟著先生叫。' }),
    r('HyZH', '妹夫', 'medium', ['W3', 'T4'], { byName: true, note: '沒有專屬稱呼，跟著先生叫。' }),
    r('HBS', '姪子', 'medium', ['T4'], { byName: true, note: '跟著先生叫。' }),
    r('HBD', '姪女', 'medium', ['T4'], { byName: true, note: '跟著先生叫。' }),
    r('HZS', '外甥', 'medium', ['T4'], { byName: true, note: '跟著先生叫。' }),
    r('HZD', '外甥女', 'medium', ['T4'], { byName: true, note: '跟著先生叫。' }),
    r('WeB', '大舅子', 'high', ['T1', 'R:大舅子', 'C:大舅子', 'R:內兄', 'W3'], { address: ['大哥'], formal: '內兄', note: '太太有好幾位哥哥時依排行稱大舅子、二舅子。', ranked: '舅子' }),
    r('WyB', '小舅子', 'high', ['T1', 'R:小舅子', 'C:小舅子', 'R:內弟'], { byName: true, formal: '內弟' }),
    r('WeZ', '大姨子', 'high', ['T1', 'R:大姨子', 'K:大姨子', 'W3'], { address: ['姊姊'], note: '太太有好幾位姊姊時依排行稱大姨子、二姨子。', ranked: '姨子' }),
    r('WyZ', '小姨子', 'high', ['T1', 'R:小姨子', 'C:小姨子'], { byName: true, variants: ['姨妹'] }),
    r('WeBW', '舅嫂', 'medium', ['R:舅嫂', 'R:內嫂', 'K:舅嫂', 'W3'], { address: ['嫂嫂', '大嫂'], variants: ['內嫂'], note: '「舅嫂」是辭典收的正式稱呼，日常跟著太太叫嫂嫂。' }),
    r('WyBW', '舅嫂', 'medium', ['R:舅嫂', 'K:舅嫂', 'W3'], { byName: true, address: ['弟妹'], note: '「舅嫂」是辭典收的正式稱呼，日常多直接叫名字。' }),
    r('WBS', '內姪', 'medium', ['R:內姪', 'W1'], { byName: true }),
    r('WBD', '內姪女', 'medium', ['R:內姪', 'W1'], { byName: true }),
    r('WeZH', '襟兄', 'high', ['R:連襟', 'R:襟兄', 'K:襟兄', 'W3'], { address: ['姊夫'], variants: ['連襟'], note: '姊妹的先生彼此的關係稱「連襟」。' }),
    r('WyZH', '襟弟', 'high', ['R:連襟', 'R:襟弟', 'K:襟弟', 'W3'], { byName: true, address: ['妹夫'], variants: ['連襟'], note: '姊妹的先生彼此的關係稱「連襟」。' }),
    r('SW', '媳婦', 'high', ['T1', 'T2', 'T3', 'T4', 'R:媳婦', 'C:媳婦'], { byName: true, variants: ['兒媳', '兒媳婦'] }),
    r('DH', '女婿', 'high', ['T1', 'T2', 'T3', 'T4', 'R:女婿'], { byName: true }),
    r('CEF', '親家公', 'high', ['R:親家', 'C:親家', 'R:親家公', 'K:親家公'], { variants: ['親家', '親家翁'] }),
    r('CEM', '親家母', 'high', ['R:親家母', 'S:親姆', 'K:親家母']),

    // ── 繼親：尚未查證來源 ──
    { kin: 'FW', term: '繼母' },
    { kin: 'MH', term: '繼父' },
    { kin: 'ES', term: '繼子' },
    { kin: 'ED', term: '繼女' },
  ],
};
