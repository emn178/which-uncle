import type { Pack, Rule } from '../engine.ts';

// 普通话 (Mainland China Standard Mandarin, simplified characters).
// Every rule was checked against the sources listed in research/kin-terms-zh-cn.md;
// source keys resolve through zh-CN.sources.ts (ZD: = 汉典 词语解释, ZW: = Wiktionary entry,
// ZS: = Wiktionary dialectal synonyms table, CN1 = 民法典, CN2 = BBC on 外婆/姥姥,
// CN3–CN7 = Wikipedia, CN8 = relationship.js as a cross-check).
//
// `term` is the everyday word for the relationship, `address` what you say to the
// person's face, `formal` the written form, as in zh-TW.ts, whose layout this follows.
// Where the north and the south say different things, `term` is usually the form the mainland
// dictionary leaves unmarked (婶子, 姑奶奶; it labels 婶婶, 姑婆 as 〈方〉), the other form is in
// `variants`, and the `note` says who uses which. The mother's parents are the exception: 外公 and
// 外婆 lead, though the dictionary marks them 〈方〉, because the whole country understands them
// and 姥爷, 姥姥 are northern; the words built on them (姑婆, 姨婆) follow.
// Words that belong to other Chinese languages (阿公, 阿嬷, 嫲嫲 …) are left out.

type Conf = Rule['confidence'];
const r = (kin: string, term: string, confidence: Conf, sources: string[], extra: Partial<Rule> = {}): Rule => ({
  kin, term, confidence, sources, ...extra,
});

/** 表: children of father's sisters and of mother's brothers and sisters (ZD:表兄弟). */
function biao(suffix: string, term: string, confidence: Conf, sources: string[], extra: Partial<Rule> = {}): Rule[] {
  return ['FZ', 'MG'].map((via) => r(via + suffix, term, confidence, sources, extra));
}

const ORDER = '常按排行加上大、二、三…小，例如大伯、二伯、小叔。';
const NORTH_SOUTH = '南方多说“外公”“外婆”，北方多说“姥爷”“姥姥”，两种说法在普通话里都通行。辞书把“外公”“外婆”标为方言；这里取全国都听得懂的一组。';
const GREAT = '口语各地不同：北方多说“太爷爷”“太奶奶”，也说“老爷爷”“老奶奶”，南方多说“太公”“太婆”。';
const NO_DICT = '辞书未收。';
const GRAND_UNCLE = '书面称呼。口语各地不同：北方多称“大爷爷”“小爷爷”或按排行称呼，南方多称“伯公”“叔公”。';
const SHUBO = '北方和西南口语也用“叔伯”来说，如“叔伯哥哥”“叔伯妹妹”。';
const ZHOULI = '兄弟的妻子彼此是“妯娌”，但不当面这样叫，跟着丈夫叫。';
const LIANJIN = '姐妹的丈夫彼此是“连襟”，当面跟着妻子叫姐夫、妹夫。北京、东北俗称“一担挑”，西北、西南俗称“挑担”。';
const AIREN = '“爱人”是大陆特有的说法，不分男女，多在向别人介绍时用。';

export const zhCN: Pack = {
  id: 'zh-CN',
  name: '普通话',
  selfTerm: '我',
  joiner: '的',
  ordinals: ['大', '二', '三', '四', '五', '六', '七', '八', '九', '十'],
  words: {
    F: '爸爸', M: '妈妈', B: '兄弟', Z: '姐妹', S: '儿子', D: '女儿', H: '丈夫', W: '妻子',
    eB: '哥哥', yB: '弟弟', eZ: '姐姐', yZ: '妹妹',
  },
  rules: [
    // ── 直系 ──
    r('F', '爸爸', 'high', ['ZD:爸爸', 'ZW:爸爸', 'ZS:爸爸', 'ZD:爹', 'CN1'], { formal: '父亲', variants: ['爸', '爹'], note: '“爹”多用于口语，农村较常见。' }),
    r('M', '妈妈', 'high', ['ZD:妈妈', 'ZW:妈妈', 'ZS:媽媽', 'CN1'], { formal: '母亲', variants: ['妈', '娘'], note: '一些地方口语说“娘”。' }),
    r('FF', '爷爷', 'high', ['ZD:爷爷', 'ZD:祖父', 'ZW:爷爷', 'ZS:祖父', 'CN1'], { formal: '祖父', note: '武汉、扬州、合肥等地口语说“爹爹”。' }),
    r('FM', '奶奶', 'high', ['ZD:奶奶', 'ZD:祖母', 'ZW:奶奶', 'ZS:祖母', 'CN1'], { formal: '祖母', note: '成都、重庆等地口语说“婆婆”。' }),
    r('MF', '外公', 'high', ['ZD:外公', 'ZD:姥爷', 'ZW:外公', 'ZW:姥爷', 'ZS:外祖父', 'CN2', 'CN1'], { formal: '外祖父', variants: ['姥爷'], note: NORTH_SOUTH }),
    r('MM', '外婆', 'high', ['ZD:外婆', 'ZD:姥姥', 'ZW:外婆', 'ZW:姥姥', 'ZS:外祖母', 'ZD:姥娘', 'CN2', 'CN1'], { formal: '外祖母', variants: ['姥姥', '姥娘'], note: `${NORTH_SOUTH}山东、河南等地说“姥娘”。` }),
    r('FFF', '曾祖父', 'high', ['ZD:曾祖父', 'ZW:曾祖父', 'ZS:曾祖父', 'ZW:太爷爷', 'ZD:老爷爷', 'ZD:太爷', 'ZD:太公', 'CN3'], { address: ['太爷爷'], variants: ['曾祖', '老爷爷', '太爷', '太公'], note: GREAT }),
    r('FFM', '曾祖母', 'high', ['ZD:曾祖母', 'ZW:曾祖母', 'ZS:曾祖母', 'ZW:老奶奶', 'ZD:太婆', 'CN3'], { address: ['太奶奶'], variants: ['老奶奶', '太婆'], note: GREAT }),
    r('FFFF', '高祖父', 'high', ['ZD:高祖父', 'ZW:高祖父', 'ZS:高祖父', 'ZD:高祖'], { variants: ['高祖'] }),
    r('FFFM', '高祖母', 'high', ['ZD:高祖母', 'ZW:高祖母', 'ZS:高祖母']),
    r('MFF', '外曾祖父', 'medium', ['CN3', 'CN5', 'CN7', 'CN8'], { variants: ['太姥爷', '外太公'], note: `${NO_DICT}北方口语说“太姥爷”，南方说“外太公”。` }),
    r('MFM', '外曾祖母', 'medium', ['CN3', 'CN5', 'CN7', 'CN8'], { variants: ['太姥姥', '外太婆'], note: `${NO_DICT}北方口语说“太姥姥”，南方说“外太婆”。` }),
    // 奶奶、外婆的父母：来源说法不一，列出各种说法并标为低可信度。
    r('FMF', '外曾祖父', 'low', ['CN5', 'CN8'], { variants: ['曾外祖父'], note: '各来源说法不一，辞书未收：有的称“外曾祖父”，有的称“曾外祖父”。' }),
    r('FMM', '外曾祖母', 'low', ['CN5', 'CN8'], { variants: ['曾外祖母'], note: '各来源说法不一，辞书未收：有的称“外曾祖母”，有的称“曾外祖母”。' }),
    r('MMF', '外曾祖父', 'low', ['CN3', 'CN8'], { variants: ['外曾外祖父', '太姥爷'], note: '各来源说法不一，辞书未收：有的把妈妈那边的曾祖辈都称“外曾祖父”，有的另称“外曾外祖父”；北方口语说“太姥爷”。' }),
    r('MMM', '外曾祖母', 'low', ['CN3', 'CN8'], { variants: ['外曾外祖母', '太姥姥'], note: '各来源说法不一，辞书未收：有的把妈妈那边的曾祖辈都称“外曾祖母”，有的另称“外曾外祖母”；北方口语说“太姥姥”。' }),
    r('S', '儿子', 'high', ['ZD:儿子', 'ZW:儿子', 'ZS:兒子', 'CN1'], { byName: true }),
    r('D', '女儿', 'high', ['ZD:女儿', 'ZW:女儿', 'ZS:女兒', 'ZD:闺女', 'CN1'], { byName: true, variants: ['闺女'], note: '北方口语也说“闺女”。' }),
    r('SS', '孙子', 'high', ['ZD:孙子', 'ZW:孙子', 'ZS:孫子', 'CN1'], { byName: true }),
    r('SD', '孙女', 'high', ['ZD:孙女', 'ZW:孙女', 'ZS:孫女', 'CN1'], { byName: true }),
    r('DS', '外孙', 'high', ['ZD:外孙', 'ZD:外孙子', 'ZW:外孙', 'ZS:外孫', 'CN1'], { byName: true, variants: ['外孙子'] }),
    r('DD', '外孙女', 'high', ['ZD:外孙女', 'ZW:外孙女', 'ZS:外孫女', 'CN1'], { byName: true }),
    r('SSS', '曾孙', 'high', ['ZD:曾孙', 'ZW:曾孙', 'ZS:曾孫', 'ZD:重孙', 'ZW:重孙子'], { byName: true, variants: ['重孙', '重孙子'], note: '口语多说“重孙”“重孙子”。' }),
    r('SSD', '曾孙女', 'high', ['ZD:曾孙女', 'ZW:曾孙女', 'ZS:曾孫女', 'ZD:重孙女'], { byName: true, variants: ['重孙女'], note: '口语多说“重孙女”。' }),
    r('SSSS', '玄孙', 'high', ['ZD:玄孙', 'ZW:玄孙', 'ZS:玄孫'], { byName: true, note: '辞书：曾孙的儿子。' }),
    r('SSSD', '玄孙女', 'low', ['CN7', 'CN8'], { byName: true, note: '辞书只收“玄孙”（曾孙的儿子）；“玄孙女”依此类推，辞书未收。' }),
    r('DSS', '外曾孙', 'low', ['CN7', 'CN8'], { byName: true, variants: ['重外孙'], note: NO_DICT }),
    r('DSD', '外曾孙女', 'low', ['CN7', 'CN8'], { byName: true, variants: ['重外孙女'], note: NO_DICT }),
    r('SDS', '曾外孙', 'low', ['CN7', 'CN8'], { byName: true, note: `${NO_DICT}日常直接叫名字。` }),
    r('SDD', '曾外孙女', 'low', ['CN7', 'CN8'], { byName: true, note: `${NO_DICT}日常直接叫名字。` }),
    r('DDS', '外曾外孙', 'low', ['CN8', 'CN7'], { byName: true, variants: ['重外孙'], note: '各来源说法不一，辞书未收：有的称“外曾外孙”，有的称“重外孙”。日常直接叫名字。' }),
    r('DDD', '外曾外孙女', 'low', ['CN8', 'CN7'], { byName: true, variants: ['重外孙女'], note: '各来源说法不一，辞书未收：有的称“外曾外孙女”，有的称“重外孙女”。日常直接叫名字。' }),
    r('SSW', '孙媳妇', 'high', ['ZD:孙媳妇', 'ZW:孙媳妇', 'ZS:孫媳婦', 'CN7'], { byName: true, variants: ['孙媳'] }),
    r('SDH', '孙女婿', 'high', ['ZD:孙女婿', 'ZW:孙女婿', 'ZS:孫女婿', 'CN7'], { byName: true }),
    r('DSW', '外孙媳妇', 'low', ['CN7'], { byName: true, note: '辞书未收，依“外孙”加“媳妇”构成。' }),
    r('DDH', '外孙女婿', 'low', ['CN7'], { byName: true, note: '辞书未收，依“外孙女”加“婿”构成。' }),

    // ── 兄弟姐妹 ──
    r('eB', '哥哥', 'high', ['ZD:哥哥', 'ZW:哥哥', 'ZS:哥哥', 'CN1'], { address: ['哥哥', '哥'], formal: '兄', note: '常按排行称大哥、二哥。', ranked: '哥' }),
    r('yB', '弟弟', 'high', ['ZD:弟弟', 'ZW:弟弟', 'ZS:弟弟', 'CN1'], { byName: true }),
    r('eZ', '姐姐', 'high', ['ZD:姐姐', 'ZW:姐姐', 'ZS:姐姐', 'CN1'], { address: ['姐姐', '姐'], note: '常按排行称大姐、二姐。', ranked: '姐' }),
    r('yZ', '妹妹', 'high', ['ZD:妹妹', 'ZW:妹妹', 'ZS:妹妹', 'CN1'], { byName: true }),
    r('eBW', '嫂子', 'high', ['ZD:嫂子', 'ZW:嫂子', 'ZS:嫂子', 'ZD:嫂嫂', 'ZD:大嫂', 'CN3'], { variants: ['嫂嫂', '大嫂'], note: '“大嫂”专指大哥的妻子。', ranked: '嫂' }),
    r('yBW', '弟媳', 'high', ['ZD:弟媳', 'ZW:弟媳', 'ZS:弟婦', 'ZD:弟妹', 'ZD:弟媳妇', 'CN3'], { byName: true, variants: ['弟妹', '弟媳妇', '弟妇'], note: '北方口语多说“弟妹”，当面也可以这样叫；“弟妹”也指弟弟和妹妹。' }),
    r('eZH', '姐夫', 'high', ['ZD:姐夫', 'ZW:姐夫', 'ZS:姐夫', 'ZD:姐丈', 'CN6'], { variants: ['姐丈'] }),
    r('yZH', '妹夫', 'high', ['ZD:妹夫', 'ZW:妹夫', 'ZS:妹夫', 'ZD:妹婿', 'CN6'], { byName: true, variants: ['妹婿'] }),
    r('BS', '侄子', 'high', ['ZD:侄子', 'ZD:侄儿', 'ZW:侄子', 'ZS:姪子'], { byName: true, variants: ['侄儿'] }),
    r('BD', '侄女', 'high', ['ZD:侄女', 'ZW:侄女', 'ZS:姪女'], { byName: true }),
    r('ZS', '外甥', 'high', ['ZD:外甥', 'ZW:外甥', 'ZS:外甥'], { byName: true, note: '山东等地方言里“外甥”也指外孙。' }),
    r('ZD', '外甥女', 'high', ['ZD:外甥女', 'ZW:外甥女', 'ZS:外甥女'], { byName: true }),
    r('BSW', '侄媳妇', 'high', ['ZD:侄媳妇', 'ZW:侄媳妇', 'ZS:姪媳婦', 'ZD:侄妇', 'CN7', 'CN8'], { byName: true, variants: ['侄媳', '侄妇'] }),
    r('BDH', '侄女婿', 'high', ['ZD:侄女婿', 'ZW:侄女婿', 'ZS:姪女婿', 'ZW:侄婿'], { byName: true, variants: ['侄婿'] }),
    r('ZSW', '外甥媳妇', 'low', ['ZW:外甥媳妇'], { byName: true, note: '汉典未收，只有一个来源。' }),
    r('ZDH', '外甥女婿', 'low', ['ZW:外甥女婿'], { byName: true, note: '汉典未收，只有一个来源。' }),
    r('BSS', '侄孙', 'high', ['ZD:侄孙', 'ZW:侄孙', 'ZS:姪孫'], { byName: true }),
    r('BSD', '侄孙女', 'high', ['ZD:侄孙女', 'ZW:侄孙女', 'ZS:姪孫女'], { byName: true }),
    // 姐妹的孙子女（ZSS, ZSD）：来源说法不一（外甥孙、侄外孙），不收。

    // ── 父母的兄弟姐妹 ──
    r('FeB', '伯父', 'high', ['ZD:伯父', 'ZW:伯父', 'ZS:伯父', 'ZD:伯伯', 'ZD:大爷', 'ZW:大爷', 'ZD:大伯'], { address: ['伯伯'], variants: ['大爷', '大伯'], note: `比爸爸年长的兄弟。北方口语多称“大爷”，南方多称“伯伯”。${ORDER}`, ranked: '伯' }),
    r('FyB', '叔叔', 'high', ['ZD:叔叔', 'ZD:叔父', 'ZW:叔叔', 'ZS:叔父'], { address: ['叔叔'], formal: '叔父', note: `比爸爸年幼的兄弟。${ORDER}`, ranked: '叔' }),
    r('FeBW', '伯母', 'high', ['ZD:伯母', 'ZW:伯母', 'ZS:伯母', 'ZD:大娘', 'ZW:大娘', 'ZD:大妈'], { address: ['伯母'], variants: ['大娘', '大妈'], note: '北方口语多称“大娘”，北京、南京等地称“大妈”。', ranked: '伯母' }),
    r('FyBW', '婶子', 'high', ['ZD:婶子', 'ZD:婶母', 'ZD:婶婶', 'ZW:婶子', 'ZW:婶婶', 'ZS:嬸母'], { address: ['婶子', '婶儿'], formal: '婶母', variants: ['婶婶', '婶儿', '叔母'], note: '北方口语说“婶子”“婶儿”，南方和西南多说“婶婶”（辞书标为方言）。', ranked: '婶' }),
    r('FZ', '姑姑', 'high', ['ZD:姑姑', 'ZD:姑妈', 'ZD:姑母', 'ZW:姑姑', 'ZS:姑姑'], { address: ['姑姑'], formal: '姑母', variants: ['姑妈'], note: '不分比爸爸大或小；“姑妈”多指已婚的。常按排行称大姑、二姑、小姑。', ranked: '姑' }),
    r('FZH', '姑父', 'high', ['ZD:姑父', 'ZD:姑丈', 'ZD:姑夫', 'ZW:姑父', 'ZS:姑父'], { variants: ['姑夫', '姑丈'], note: '北方说“姑父”（也写作“姑夫”）；“姑丈”多见于南方和台湾，西南等地多称“姑爹”。', ranked: '姑父' }),
    r('MB', '舅舅', 'high', ['ZD:舅舅', 'ZD:舅父', 'ZW:舅舅', 'ZS:舅父'], { address: ['舅舅'], formal: '舅父', note: '不分比妈妈大或小。常按排行称大舅、二舅、小舅。', ranked: '舅' }),
    r('MBW', '舅妈', 'high', ['ZD:舅妈', 'ZD:舅母', 'ZD:妗子', 'ZW:舅妈', 'ZS:舅母'], { formal: '舅母', variants: ['舅母', '妗子'], note: '山东、河南、陕西等地口语称“妗子”。', ranked: '舅妈' }),
    r('MZ', '姨妈', 'high', ['ZD:姨妈', 'ZD:姨母', 'ZD:阿姨', 'ZW:姨妈', 'ZW:姨', 'ZS:姨母'], { formal: '姨母', variants: ['姨', '阿姨'], note: '不分比妈妈大或小。北方口语多单说“姨”，常按排行称大姨、二姨、小姨。“阿姨”在大陆多用来称呼没有亲属关系的女性长辈，称妈妈的姐妹是方言用法。', ranked: '姨' }),
    r('MZH', '姨父', 'high', ['ZD:姨父', 'ZD:姨夫', 'ZD:姨丈', 'ZW:姨父', 'ZS:姨丈'], { variants: ['姨夫', '姨丈'], note: '北方说“姨父”（也写作“姨夫”）；“姨丈”多见于南方和台湾，成都、武汉等地称“姨爹”。', ranked: '姨父' }),

    // ── 堂：伯伯、叔叔的子女（ZD:堂兄弟）。长幼以自己为准。 ──
    r('FBeS', '堂哥', 'high', ['ZW:堂哥', 'ZW:堂兄', 'ZS:堂兄', 'ZD:堂兄弟', 'ZD:叔伯', 'CN7'], { address: ['堂哥', '哥'], formal: '堂兄', variants: ['叔伯哥哥'], note: SHUBO }),
    r('FByS', '堂弟', 'high', ['ZW:堂弟', 'ZS:堂弟', 'ZD:堂兄弟', 'ZD:叔伯', 'CN7'], { byName: true, variants: ['叔伯弟弟'], note: SHUBO }),
    r('FBeD', '堂姐', 'high', ['ZW:堂姐', 'ZW:堂姐妹', 'ZS:堂姐', 'ZD:叔伯', 'CN7'], { address: ['堂姐', '姐'], variants: ['叔伯姐姐'], note: SHUBO }),
    r('FByD', '堂妹', 'high', ['ZW:堂妹', 'ZW:堂姐妹', 'ZS:堂妹', 'ZD:叔伯', 'CN7'], { byName: true, variants: ['叔伯妹妹'], note: SHUBO }),
    r('FBeSW', '堂嫂', 'medium', ['ZW:堂嫂', 'CN6', 'CN7', 'CN8']),
    r('FBySW', '堂弟媳', 'low', ['CN8'], { byName: true, variants: ['堂弟妹'], note: '辞书未收，只有一个次要来源。' }),
    r('FBeDH', '堂姐夫', 'medium', ['ZW:堂姐夫', 'CN6', 'CN8']),
    r('FByDH', '堂妹夫', 'medium', ['ZW:堂妹夫', 'CN6', 'CN8'], { byName: true }),
    r('FBSS', '堂侄', 'medium', ['CN7', 'CN8'], { byName: true, note: NO_DICT }),
    r('FBSD', '堂侄女', 'medium', ['CN7', 'CN8'], { byName: true, note: NO_DICT }),
    r('FBDS', '堂外甥', 'low', ['CN8'], { byName: true, note: '辞书未收，只有一个次要来源。日常直接叫名字。' }),
    r('FBDD', '堂外甥女', 'low', ['CN8'], { byName: true, note: '辞书未收，只有一个次要来源。日常直接叫名字。' }),

    // ── 表：姑姑、舅舅、姨妈的子女 ──
    ...biao('eS', '表哥', 'high', ['ZD:表哥', 'ZD:表兄', 'ZD:表兄弟', 'ZW:表哥', 'ZS:表哥', 'CN7'], { formal: '表兄' }),
    ...biao('yS', '表弟', 'high', ['ZD:表弟', 'ZW:表弟', 'ZS:表弟', 'CN7'], { byName: true }),
    ...biao('eD', '表姐', 'high', ['ZD:表姐', 'ZW:表姐', 'ZS:表姐', 'CN7']),
    ...biao('yD', '表妹', 'high', ['ZD:表妹', 'ZW:表妹', 'ZS:表妹', 'CN7'], { byName: true }),
    ...biao('eSW', '表嫂', 'medium', ['ZW:表嫂', 'ZS:表嫂', 'CN6', 'CN7'], { note: '汉典未收。' }),
    ...biao('ySW', '表弟媳', 'low', ['CN6'], { byName: true, variants: ['表弟妹'], note: '辞书未收，只有一个次要来源。' }),
    ...biao('eDH', '表姐夫', 'medium', ['ZW:表姐夫', 'CN6']),
    ...biao('yDH', '表妹夫', 'low', ['CN6'], { byName: true, note: '辞书未收，只有一个次要来源。' }),
    // 汉典以表亲本人的性别区分：表兄弟的子女是表侄、表侄女，表姐妹的儿子是表甥。
    ...biao('SS', '表侄', 'high', ['ZD:表侄', 'ZW:表侄', 'CN7'], { byName: true }),
    ...biao('SD', '表侄女', 'high', ['ZD:表侄女', 'ZW:表侄女'], { byName: true }),
    ...biao('DS', '表甥', 'medium', ['ZD:表甥', 'CN3'], { byName: true, variants: ['表外甥'], note: '辞书：表姐妹的儿子。也说“表外甥”。' }),
    ...biao('DD', '表甥女', 'medium', ['ZD:表甥'], { byName: true, note: '辞书只收“表甥”。' }),

    // ── 爷爷、奶奶的兄弟姐妹 ──
    r('FFeB', '伯祖父', 'high', ['ZD:伯祖', 'ZD:伯公', 'ZW:伯祖父', 'ZW:伯祖', 'ZS:伯祖', 'CN5', 'CN8'], { variants: ['伯祖', '伯公', '大爷爷'], note: GRAND_UNCLE }),
    r('FFyB', '叔祖父', 'high', ['ZD:叔祖', 'ZD:叔公', 'ZW:叔祖父', 'ZW:叔祖', 'ZS:叔祖', 'CN5', 'CN8'], { variants: ['叔祖', '叔公', '小爷爷'], note: GRAND_UNCLE }),
    r('FFeBW', '伯祖母', 'high', ['ZD:伯祖母', 'ZD:伯婆', 'ZW:伯祖母', 'ZS:伯祖母', 'CN8'], { variants: ['伯婆', '大奶奶'], note: '书面称呼。北方口语称“大奶奶”或按排行称呼，南方多称“伯婆”。' }),
    r('FFyBW', '叔祖母', 'high', ['ZD:叔祖母', 'ZD:叔婆', 'ZW:叔祖母', 'ZW:婶婆', 'ZS:叔祖母', 'CN8'], { variants: ['叔婆', '婶婆', '小奶奶'], note: '书面称呼。北方口语称“小奶奶”或按排行称呼，南方多称“叔婆”“婶婆”。' }),
    // 外公的兄弟和他们的妻子（MFeB, MFyB, MFeBW, MFyBW）：辞书未收，各地说法不一（大姥爷、伯外公、外伯祖…），不收，照字面说“外公的哥哥”。
    r('FFZ', '姑奶奶', 'high', ['ZD:姑奶奶', 'ZD:姑婆', 'ZW:姑奶奶', 'ZS:姑奶奶'], { variants: ['姑婆'], note: '南方多称“姑婆”（辞书标为方言）。' }),
    r('MFZ', '姑婆', 'medium', ['ZD:姑婆', 'ZD:姑姥姥', 'ZW:姑姥姥', 'CN7'], { variants: ['姑姥姥', '姑奶奶'], note: '说“外公”“外婆”的地方称“姑婆”，北方说“姑姥姥”，也有称“姑奶奶”的。辞书的“姑婆”以爸爸一边释义。' }),
    r('FFZH', '姑爷爷', 'high', ['ZD:姑爷爷', 'ZW:姑爷爷', 'ZS:姑爺爺', 'CN7', 'CN8'], { variants: ['姑公', '姑丈公'], note: '南方有称“姑公”“姑丈公”的。' }),
    r('MFZH', '姑公', 'low', ['CN8'], { variants: ['姑姥爷'], note: '辞书未收外公一边的说法：与“姑婆”相配称“姑公”，北方与“姑姥姥”相配称“姑姥爷”，后者只有一个次要来源。' }),
    r('FMB', '舅公', 'high', ['ZD:舅公', 'ZD:舅祖', 'ZW:舅公', 'ZW:舅爷', 'CN7', 'CN8'], { variants: ['舅爷', '舅爷爷', '舅祖'], note: '北方口语多称“舅爷”“舅爷爷”。' }),
    r('MMB', '舅公', 'high', ['ZD:舅公', 'ZW:舅公', 'CN7', 'CN8'], { variants: ['舅姥爷'], note: '北方口语称“舅姥爷”。' }),
    r('FMBW', '舅婆', 'medium', ['ZW:舅婆', 'CN3', 'CN7', 'CN8'], { variants: ['舅奶奶'], note: '汉典未收。北方口语称“舅奶奶”。' }),
    r('MMBW', '舅婆', 'medium', ['ZW:舅婆', 'CN7', 'CN8'], { variants: ['舅姥姥'], note: '汉典未收。北方口语称“舅姥姥”。' }),
    r('FMZ', '姨奶奶', 'high', ['ZD:姨奶奶', 'ZD:姨婆', 'ZW:姨奶奶', 'ZW:姨婆', 'ZS:姨婆'], { variants: ['姨婆'], note: '南方多称“姨婆”。' }),
    r('MMZ', '姨婆', 'high', ['ZD:姨婆', 'ZD:姨姥姥', 'ZW:姨姥姥', 'ZS:姨婆'], { variants: ['姨姥姥'], note: '南方多称“姨婆”，北方说“姨姥姥”。' }),
    r('FMZH', '姨公', 'medium', ['ZW:姨公', 'CN7', 'CN8'], { variants: ['姨爷爷'], note: '汉典未收。也有称“姨爷爷”的。' }),
    r('MMZH', '姨公', 'low', ['CN7', 'CN8'], { variants: ['姨姥爷'], note: '辞书只以奶奶一边定义“姨公”；外婆的姐妹的丈夫依次要来源同称，北方口语称“姨姥爷”。' }),

    // ── 父母的堂表兄弟姐妹（堂伯／堂叔、表伯／表叔要看与爸爸的长幼，两个并列）──
    r('FFBS', '堂伯／堂叔', 'medium', ['ZW:堂伯', 'ZW:堂叔', 'CN7', 'CN8'], { note: '比爸爸年长的叫堂伯，比爸爸年幼的叫堂叔。' }),
    ...['FFZS', 'FMGS'].map((kin) => r(kin, '表伯／表叔', 'high', ['ZD:表伯', 'ZD:表叔', 'ZW:表叔', 'CN7'], { note: '比爸爸年长的叫表伯，比爸爸年幼的叫表叔。' })),
    r('FFBD', '堂姑', 'medium', ['ZW:堂姑', 'CN7', 'CN8']),
    r('MFBS', '堂舅', 'high', ['ZD:堂舅', 'ZW:堂舅', 'CN7']),
    r('MFBD', '堂姨', 'high', ['ZD:堂姨', 'ZW:堂姨', 'CN7']),
    ...['FFZD', 'FMGD'].map((kin) => r(kin, '表姑', 'medium', ['CN7', 'CN3'], { note: NO_DICT })),
    ...['MFZS', 'MMGS'].map((kin) => r(kin, '表舅', 'high', ['ZD:表舅', 'CN7'])),
    ...['MFZD', 'MMGD'].map((kin) => r(kin, '表姨', 'low', ['CN7'], { note: '辞书未收，只有一个次要来源；与“表舅”相配。' })),

    // ── 配偶与姻亲 ──
    r('H', '丈夫', 'high', ['ZD:丈夫', 'ZD:老公', 'ZD:爱人', 'ZD:先生', 'ZW:丈夫', 'ZW:爱人', 'ZS:丈夫'], { byName: true, variants: ['老公', '爱人', '先生'], note: `口语多说“老公”，“先生”较正式。${AIREN}` }),
    r('W', '妻子', 'high', ['ZD:妻子', 'ZD:老婆', 'ZD:爱人', 'ZD:媳妇', 'ZD:太太', 'ZW:妻子', 'ZW:爱人', 'ZS:妻子'], { byName: true, variants: ['老婆', '爱人', '媳妇', '太太'], note: `口语多说“老婆”，北方也说“媳妇”，“太太”较正式。${AIREN}` }),
    r('HF', '公公', 'high', ['ZD:公公', 'ZW:公公', 'ZS:公公', 'CN1', 'CN3'], { address: ['爸爸'] }),
    r('HM', '婆婆', 'high', ['ZD:婆婆', 'ZW:婆婆', 'ZS:婆婆', 'CN1', 'CN3'], { address: ['妈妈'] }),
    r('WF', '岳父', 'high', ['ZD:岳父', 'ZD:老丈人', 'ZD:丈人', 'ZW:岳父', 'ZS:岳父', 'CN1', 'CN3'], { address: ['爸爸'], variants: ['老丈人', '丈人'], note: '口语里对别人说起时多称“老丈人”。' }),
    r('WM', '岳母', 'high', ['ZD:岳母', 'ZD:丈母娘', 'ZW:岳母', 'ZS:岳母', 'CN1', 'CN3'], { address: ['妈妈'], variants: ['丈母娘'], note: '口语里对别人说起时多称“丈母娘”。' }),
    r('HeB', '大伯子', 'high', ['ZD:大伯子', 'ZD:大伯', 'ZW:大伯子', 'ZS:大伯子', 'CN3', 'CN6'], { address: ['大哥'], variants: ['大伯', '大伯哥'], note: '“大伯”也指爸爸的大哥。东北、山东等地也说“大伯哥”。', ranked: '伯子' }),
    r('HyB', '小叔子', 'high', ['ZD:小叔子', 'ZD:小叔', 'ZW:小叔子', 'ZS:小叔子', 'CN3'], { byName: true, variants: ['小叔'], note: '“小叔”也指爸爸最小的弟弟。' }),
    r('HeZ', '大姑子', 'high', ['ZD:大姑子', 'ZW:大姑子', 'ZW:大姑', 'ZS:大姑子', 'CN3'], { address: ['姐姐'], variants: ['大姑', '大姑姐'], note: '“大姑”也指爸爸的大姐。东北等地也说“大姑姐”。', ranked: '姑子' }),
    r('HyZ', '小姑子', 'high', ['ZD:小姑子', 'ZD:小姑', 'ZW:小姑子', 'ZS:小姑子', 'CN3'], { byName: true, variants: ['小姑'] }),
    r('HeBW', '嫂子', 'medium', ['ZD:妯娌', 'ZW:妯娌', 'ZS:妯娌', 'CN6'], { variants: ['大嫂'], note: ZHOULI }),
    r('HyBW', '弟媳', 'medium', ['ZD:妯娌', 'ZW:妯娌', 'ZS:妯娌', 'CN6'], { byName: true, variants: ['弟妹'], note: ZHOULI }),
    r('HeZH', '姐夫', 'medium', ['ZD:姐夫', 'CN6'], { note: '没有专门的称呼，跟着丈夫叫；辞书“姐夫”也指配偶的姐姐的丈夫。' }),
    r('HyZH', '妹夫', 'medium', ['CN6'], { byName: true, note: '没有专门的称呼，跟着丈夫叫。' }),
    // 丈夫的侄子、外甥（HBS, HBD, HZS, HZD）和妻子的外甥（WZS, WZD）：没有专门的称呼，不收，由引擎跟着配偶叫。
    r('WeB', '大舅子', 'high', ['ZD:大舅子', 'ZD:内兄', 'ZW:大舅子', 'ZS:大舅子', 'CN3', 'CN8'], { address: ['大哥'], formal: '内兄', variants: ['大舅哥'], note: '东北等地也说“大舅哥”。', ranked: '舅子' }),
    r('WyB', '小舅子', 'high', ['ZD:小舅子', 'ZD:内弟', 'ZW:小舅子', 'ZS:小舅子', 'CN3'], { byName: true, formal: '内弟' }),
    r('WeZ', '大姨子', 'high', ['ZD:大姨子', 'ZW:大姨子', 'ZS:大姨子', 'CN3', 'CN8'], { address: ['姐姐'], variants: ['大姨姐'], note: '东北等地也说“大姨姐”。', ranked: '姨子' }),
    r('WyZ', '小姨子', 'high', ['ZD:小姨子', 'ZD:姨妹', 'ZW:小姨子', 'ZS:小姨子', 'CN3'], { byName: true, variants: ['姨妹'] }),
    r('WeBW', '舅嫂', 'medium', ['ZD:舅嫂', 'ZD:妗子', 'ZW:舅嫂', 'CN6'], { address: ['嫂子'], variants: ['大妗子'], note: '“舅嫂”是辞书收的称呼，日常跟着妻子叫嫂子；北方一些地方称“大妗子”。' }),
    r('WyBW', '舅嫂', 'medium', ['ZD:舅嫂', 'ZD:妗子', 'ZW:舅嫂', 'CN6'], { byName: true, address: ['弟妹'], variants: ['小妗子'], note: '“舅嫂”是辞书收的称呼，日常多直接叫名字；北方一些地方称“小妗子”。' }),
    r('WBS', '内侄', 'high', ['ZD:内侄', 'ZW:内侄', 'CN3'], { byName: true }),
    r('WBD', '内侄女', 'high', ['ZD:内侄女', 'CN3'], { byName: true }),
    r('WeZH', '连襟', 'high', ['ZD:连襟', 'ZD:襟兄', 'ZD:姐夫', 'ZW:连襟', 'ZW:襟兄', 'ZS:連襟'], { address: ['姐夫'], formal: '襟兄', note: LIANJIN }),
    r('WyZH', '连襟', 'high', ['ZD:连襟', 'ZW:连襟', 'ZW:襟弟', 'ZS:連襟', 'CN6'], { byName: true, address: ['妹夫'], formal: '襟弟', note: LIANJIN }),
    r('SW', '儿媳妇', 'high', ['ZD:儿媳妇', 'ZD:儿媳', 'ZD:媳妇', 'ZW:儿媳妇', 'ZS:媳婦', 'CN1'], { byName: true, formal: '儿媳', variants: ['儿媳', '媳妇'], note: '“媳妇”在北方口语里多指妻子，所以说“儿媳妇”来区别。' }),
    r('DH', '女婿', 'high', ['ZD:女婿', 'ZD:姑爷', 'ZW:女婿', 'ZS:女婿', 'CN1'], { byName: true, variants: ['姑爷'], note: '岳父母家的人口语也称“姑爷”。' }),
    r('CEF', '亲家公', 'high', ['ZD:亲家公', 'ZD:亲家', 'ZW:亲家公', 'ZS:親家公'], { variants: ['亲家'], note: '口语多直接叫“亲家”。' }),
    r('CEM', '亲家母', 'high', ['ZD:亲家母', 'ZW:亲家母', 'ZS:親家母'], { variants: ['亲家'] }),

    // ── 继亲 ──
    r('FW', '继母', 'high', ['ZD:继母', 'ZD:后妈', 'ZD:后娘', 'ZW:继母', 'ZS:繼母', 'CN1'], { variants: ['后妈', '后娘'], note: '口语说“后妈”“后娘”。' }),
    r('MH', '继父', 'high', ['ZD:继父', 'ZD:后爹', 'ZW:继父', 'ZW:后爸', 'ZS:繼父', 'CN1'], { variants: ['后爸', '后爹'], note: '口语说“后爸”“后爹”。' }),
    r('ES', '继子', 'high', ['ZD:继子', 'ZW:继子', 'CN1'], { byName: true }),
    r('ED', '继女', 'medium', ['ZW:继女', 'CN1'], { byName: true, note: '汉典未收；民法典作“继子女”。' }),
  ],
};
