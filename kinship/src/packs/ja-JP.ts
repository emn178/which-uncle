import type { Pack, Rule } from '../engine.ts';

// 日本語 (standard Japanese).
// Every rule was checked against the sources listed in research/kin-terms-ja.md;
// source keys resolve through ja-JP.sources.ts (JA_SOURCES).
// `term` is the plain word used when talking ABOUT one's own relative to someone
// outside the family (父, 祖父, 伯父, 兄 …: the 「ウチ」 form of 文化庁「敬語の指針」, J1),
// written the way it goes on a family chart. `address` is what you say to the
// person's face (お父さん, おじいちゃん, おじさん …). Kana spellings and readings
// that cannot be guessed from the kanji are in `variants` and `note`.
// Relatives with no established Japanese term (a cousin's husband or wife, a
// grandchild's husband or wife, a child's parents-in-law) have no rule and are
// spelled out instead.

type Conf = Rule['confidence'];
const r = (kin: string, term: string, confidence: Conf, sources: string[], extra: Partial<Rule> = {}): Rule => ({
  kin, term, confidence, sources, ...extra,
});

/**
 * おじ・おば and 大おじ・大おば: the kanji follows the blood relative's age against my
 * parent (or grandparent). A husband or wife takes the kanji of the person they married (J2).
 */
function byAge(up: string, sex: 'M' | 'F', elder: string, younger: string, blood: [Conf, string[]], married: [Conf, string[]], extra: (kanji: string, isBlood: boolean) => Partial<Rule>): Rule[] {
  const own = sex === 'M' ? 'B' : 'Z';
  const viaSpouse = sex === 'M' ? 'ZH' : 'BW';
  return [
    r(`${up}e${own}`, elder, blood[0], blood[1], extra(elder, true)),
    r(`${up}y${own}`, younger, blood[0], blood[1], extra(younger, true)),
    r(`${up}e${viaSpouse}`, elder, married[0], married[1], extra(elder, false)),
    r(`${up}y${viaSpouse}`, younger, married[0], married[1], extra(younger, false)),
  ];
}

const UCHI = '家族以外の人に話すときは「父」「母」「祖父」「兄」のように言い、本人には「お父さん」「おじいさん」「お兄さん」のように呼びかける（文化庁「敬語の指針」）。';
const SIDES = '父方・母方の区別はない。';
const OJI_KANJI = '読みはどれも「おじ」。父母の兄は「伯父」、弟は「叔父」と書く。年上か年下か分からないときや、まとめて言うときは、ひらがなで「おじ」と書く。';
const OBA_KANJI = '読みはどれも「おば」。父母の姉は「伯母」、妹は「叔母」と書く。年上か年下か分からないときや、まとめて言うときは、ひらがなで「おば」と書く。';
const MARRIED_KANJI = '漢字は、血のつながっている側（父母のきょうだい）が父母より年上か年下かで決まる。国語辞典は「父母の姉妹の夫」「父母の兄弟の妻」も「おじ」「おば」とするが、どちらの漢字を当てるかまでは書いていない。';
const OOOJI = '読みは「おおおじ」。祖父母の兄は「大伯父」、弟は「大叔父」と書く。「伯祖父」「叔祖父」とも書く。呼びかけには「おじさん」「おじいさん」を使うことが多い。';
const OOOBA = '読みは「おおおば」。祖父母の姉は「大伯母」、妹は「大叔母」と書く。「伯祖母」「叔祖母」とも書く。呼びかけには「おばさん」「おばあさん」を使うことが多い。';
const OO_MARRIED = '大おじ・大おばの配偶者も同じ語で呼ぶ。漢字は、血のつながっている側が祖父母より年上か年下かで決まる（ウィキペディア「続柄」による。国語辞典は「両親のおじ」「両親のおば」と説明するだけで、配偶者には触れていない）。';
const ITOKO = '読みはどれも「いとこ」。自分より年上か年下か、男か女かで「従兄」「従弟」「従姉」「従妹」と書き分ける。父方・母方は区別しない。';
const ITOKO_ELDER = '親しい間柄では「お兄さん」「お姉さん」、そうでなければ名前に「さん」を付けて呼ぶことが多い。';
const GI = '「義」を付けて書いても、「あに」「あね」「おとうと」「いもうと」と読むことが多い。「義理の兄」のような言い方もある。';
const GI_AGE = '兄・姉か弟・妹かは、自分との年齢の上下ではなく、きょうだい（または配偶者）から見た続柄で決まる。そのため義兄・義姉が自分より年下のこともある。';
const GI_ADDRESS = '呼びかけ方に決まりはなく、年上なら「お兄さん」「お姉さん」と呼ぶこともある。';
const SHUUTO = '「舅（しゅうと）」「姑（しゅうとめ）」は本人への呼びかけには使わない。本人には「お義父さん」「お義母さん」（読みは「おとうさん」「おかあさん」）と呼びかける。「義父」「義母」は継父母・養父母を指すこともある。';
const MATAOI = '国語辞典（デジタル大辞泉・日本国語大辞典）の見出しは「又甥（またおい）」「姪孫（てっそん）」で、「甥の子」「兄弟姉妹の孫」と説明する。「大甥（おおおい）」「大姪（おおめい）」はウィクショナリーとウィキペディアにあり、辞典によって語が異なる。';
const ITOKO_CHIGAI = '親のいとこも、いとこの子も「いとこ違い」と言う。';

const pack: Pack = {
  id: 'ja-JP',
  name: '日本語',
  selfTerm: '私',
  joiner: 'の',
  words: {
    F: '父', M: '母', B: '兄弟', Z: '姉妹', S: '息子', D: '娘', H: '夫', W: '妻',
    eB: '兄', yB: '弟', eZ: '姉', yZ: '妹',
  },
  rules: [
    // ── 直系 ──
    r('F', '父', 'high', ['J1', 'J2', 'JD:父', 'JD:お父さん', 'JW:父'], { address: ['お父さん'], variants: ['父親', 'おやじ'], note: UCHI }),
    r('M', '母', 'high', ['J1', 'J2', 'JD:母', 'JD:お母さん', 'JW:母'], { address: ['お母さん'], variants: ['母親', 'おふくろ'], note: UCHI }),
    r('PF', '祖父', 'high', ['J1', 'J2', 'JD:祖父', 'JD:おじいさん', 'JW:祖父', 'JW:おじいさん'], { address: ['おじいちゃん', 'おじいさん'], note: SIDES }),
    r('PM', '祖母', 'high', ['J1', 'J2', 'JD:祖母', 'JD:おばあさん', 'JW:祖母', 'JW:おばあさん'], { address: ['おばあちゃん', 'おばあさん'], note: SIDES }),
    r('MF', '祖父', 'high', ['J1', 'J2', 'JD:祖父', 'JD:外祖父', 'JW:おじいさん'], { address: ['おじいちゃん', 'おじいさん'], variants: ['外祖父'], note: `${SIDES}母方の祖父だけを指す語に「外祖父（がいそふ）」があるが、ふだんは「母方の祖父」と言う。` }),
    r('MM', '祖母', 'high', ['J1', 'J2', 'JD:祖母', 'JD:外祖母', 'JW:おばあさん'], { address: ['おばあちゃん', 'おばあさん'], variants: ['外祖母'], note: `${SIDES}母方の祖母だけを指す語に「外祖母（がいそぼ）」があるが、ふだんは「母方の祖母」と言う。` }),
    r('PPF', '曽祖父', 'high', ['J2', 'JD:曽祖父', 'JN:曽祖父', 'JW:曽祖父', 'JD:ひいじいさん'], { address: ['ひいおじいさん', 'ひいじいさん'], variants: ['曾祖父', 'ひいじじ'], note: '読みは「そうそふ」。祖父母の父。父方・母方を問わず、四人とも同じ語。「曾」は旧字体で、常用漢字表の字体は「曽」。' }),
    r('PPM', '曽祖母', 'high', ['J2', 'JD:曽祖母', 'JW:曽祖母', 'JD:ひいばあさん'], { address: ['ひいおばあさん', 'ひいばあさん'], variants: ['曾祖母', 'ひいばば'], note: '読みは「そうそぼ」。祖父母の母。父方・母方を問わず、四人とも同じ語。「曾」は旧字体で、常用漢字表の字体は「曽」。' }),
    r('PPPF', '高祖父', 'high', ['J2', 'JD:高祖父'], { variants: ['ひいひいおじいさん'], note: '読みは「こうそふ」。祖父母の祖父。' }),
    r('PPPM', '高祖母', 'high', ['J2', 'JD:高祖母'], { variants: ['ひいひいおばあさん'], note: '読みは「こうそぼ」。祖父母の祖母。' }),
    r('S', '息子', 'high', ['J2', 'JD:息子', 'JW:息子'], { byName: true }),
    r('D', '娘', 'high', ['J2', 'JD:娘', 'JW:娘'], { byName: true }),
    r('CS', '孫', 'high', ['J2', 'JD:孫', 'JW:孫'], { byName: true, variants: ['孫息子'], note: '息子の子も娘の子も「孫」。家を継ぐ子の子を「内孫」、嫁いだ娘などの子を「外孫」と呼び分けることがある。' }),
    r('CD', '孫', 'high', ['J2', 'JD:孫', 'JD:孫娘', 'JW:孫'], { byName: true, variants: ['孫娘'], note: '息子の子も娘の子も「孫」。女の子であることを示すときは「孫娘」と言う。' }),
    r('CCS', '曽孫', 'high', ['J2', 'JD:曽孫', 'JW:曽孫'], { byName: true, variants: ['ひ孫', 'ひまご', '曾孫'], note: '読みは「ひまご」または「そうそん」。孫の子で、男女とも同じ語。' }),
    r('CCD', '曽孫', 'high', ['J2', 'JD:曽孫', 'JW:曽孫'], { byName: true, variants: ['ひ孫', 'ひまご', '曾孫'], note: '読みは「ひまご」または「そうそん」。孫の子で、男女とも同じ語。' }),
    r('CCCS', '玄孫', 'high', ['J2', 'JD:玄孫', 'JN:玄孫', 'JW:玄孫'], { byName: true, variants: ['やしゃご'], note: '読みは「やしゃご」または「げんそん」。曽孫の子（孫の孫）で、男女とも同じ語。' }),
    r('CCCD', '玄孫', 'high', ['J2', 'JD:玄孫', 'JN:玄孫', 'JW:玄孫'], { byName: true, variants: ['やしゃご'], note: '読みは「やしゃご」または「げんそん」。曽孫の子（孫の孫）で、男女とも同じ語。' }),
    // 孫の夫・妻（CSW, CDH）、子の配偶者の親（CEF, CEM）：国語辞典に現代語としての見出しがなく、不収。

    // ── 兄弟姉妹 ──
    r('eB', '兄', 'high', ['J1', 'J2', 'J13', 'JD:兄', 'JD:お兄さん', 'JD:お兄ちゃん', 'JW:兄'], { address: ['お兄ちゃん', 'お兄さん'], note: UCHI }),
    r('yB', '弟', 'high', ['J2', 'JD:弟', 'JW:弟'], { byName: true }),
    r('eZ', '姉', 'high', ['J1', 'J2', 'JD:姉', 'JD:お姉さん', 'JD:お姉ちゃん', 'JW:姉'], { address: ['お姉ちゃん', 'お姉さん'], note: UCHI }),
    r('yZ', '妹', 'high', ['J2', 'JD:妹', 'JW:妹'], { byName: true }),
    r('eBW', '義姉', 'high', ['J2', 'J12', 'JD:義姉', 'JD:姉', 'JD:兄嫁', 'JW:義姉'], { address: ['お姉さん'], variants: ['兄嫁', '義理の姉'], note: `読みは「ぎし」。兄の妻。「兄嫁（あによめ）」とも言う。${GI}${GI_AGE}${GI_ADDRESS}` }),
    r('yBW', '義妹', 'high', ['J2', 'J12', 'JD:義妹', 'JD:妹', 'JN:弟嫁', 'JW:義妹'], { byName: true, variants: ['弟嫁', '義理の妹'], note: `読みは「ぎまい」。弟の妻。「弟嫁（おとうとよめ）」とも言う。${GI}${GI_AGE}` }),
    r('eZH', '義兄', 'high', ['J2', 'J12', 'JD:義兄', 'JD:兄', 'JN:義兄', 'JD:姉婿', 'JW:義兄'], { address: ['お兄さん'], variants: ['姉婿', '義理の兄'], note: `読みは「ぎけい」。姉の夫。「姉婿（あねむこ）」とも言う。${GI}${GI_AGE}${GI_ADDRESS}` }),
    r('yZH', '義弟', 'high', ['J2', 'J12', 'JD:義弟', 'JD:弟', 'JD:妹婿', 'JW:義弟'], { byName: true, variants: ['妹婿', '義理の弟'], note: `読みは「ぎてい」。妹の夫。「妹婿（いもうとむこ）」とも言う。${GI}${GI_AGE}` }),
    r('GS', '甥', 'high', ['J2', 'J10', 'JD:甥', 'JN:甥', 'JW:甥', 'JD:甥っ子'], { byName: true, variants: ['甥っ子', 'おい'], note: '読みは「おい」。兄弟の子も姉妹の子も同じ語。' }),
    r('GD', '姪', 'high', ['J2', 'J11', 'JD:姪', 'JW:姪', 'JD:姪っ子'], { byName: true, variants: ['姪っ子', 'めい'], note: '読みは「めい」。兄弟の子も姉妹の子も同じ語。' }),
    r('GCS', '大甥', 'medium', ['J2', 'J10', 'JW:甥', 'JW:おおおじ', 'JD:又甥', 'JN:又甥', 'JN:姪孫'], { byName: true, variants: ['又甥', '姪孫'], note: `読みは「おおおい」。兄弟姉妹の孫（甥・姪の息子）。${MATAOI}` }),
    r('GCD', '大姪', 'medium', ['J2', 'J11', 'JW:姪', 'JW:おおおじ', 'JN:姪孫'], { byName: true, variants: ['又姪', '姪孫'], note: `読みは「おおめい」。兄弟姉妹の孫（甥・姪の娘）。${MATAOI}「又姪」は国語辞典に見出しがない。` }),
    // 甥・姪の夫や妻（GSW, GDH）：「甥嫁」「姪婿」は国語辞典に見出しがなく、不収。

    // ── 父母の兄弟姉妹（おじ・おば）。兄姉か弟妹かは父母から見て決まる。 ──
    ...byAge('P', 'M', '伯父', '叔父',
      ['high', ['J1', 'J2', 'J3', 'JD:伯父', 'JD:叔父', 'JN:伯父', 'JN:叔父', 'JW:伯父', 'JW:叔父', 'JD:おじさん']],
      ['medium', ['J2', 'J3', 'JJ:おじ', 'JW:おじ', 'JD:伯父']],
      (_, isBlood) => ({ address: ['おじさん'], variants: ['おじ'], note: isBlood ? OJI_KANJI : `おば（父母の姉妹）の夫。${OJI_KANJI}${MARRIED_KANJI}` })),
    ...byAge('P', 'F', '伯母', '叔母',
      ['high', ['J1', 'J2', 'J4', 'JD:伯母', 'JD:叔母', 'JN:伯母', 'JW:伯母', 'JW:叔母', 'JD:おばさん']],
      ['medium', ['J2', 'J4', 'JW:おば', 'JD:伯母', 'JN:伯母']],
      (_, isBlood) => ({ address: ['おばさん'], variants: ['おば'], note: isBlood ? OBA_KANJI : `おじ（父母の兄弟）の妻。${OBA_KANJI}${MARRIED_KANJI}` })),

    // ── 祖父母の兄弟姉妹（大おじ・大おば）。兄姉か弟妹かは祖父母から見て決まる。 ──
    ...byAge('PP', 'M', '大伯父', '大叔父',
      ['high', ['J2', 'J3', 'JD:大伯父', 'JD:大叔父', 'JW:おおおじ']],
      ['medium', ['J2', 'JD:大伯父', 'JD:伯父']],
      (kanji, isBlood) => ({ variants: ['大おじ', 'おおおじ', kanji === '大伯父' ? '伯祖父' : '叔祖父'], note: isBlood ? OOOJI : `${OOOJI}${OO_MARRIED}` })),
    ...byAge('PP', 'F', '大伯母', '大叔母',
      ['high', ['J2', 'J4', 'JD:大伯母', 'JD:大叔母', 'JW:おおおば']],
      ['medium', ['J2', 'JD:大伯母', 'JD:伯母']],
      (kanji, isBlood) => ({ variants: ['大おば', 'おおおば', kanji === '大伯母' ? '伯祖母' : '叔祖母'], note: isBlood ? OOOBA : `${OOOBA}${OO_MARRIED}` })),

    // ── いとこ：おじ・おばの子。長幼は自分との比較。 ──
    r('PGeS', '従兄', 'high', ['J2', 'J5', 'JD:いとこ', 'JD:従兄', 'JN:従兄弟', 'JW:いとこ'], { variants: ['いとこ', '従兄弟'], note: `${ITOKO}${ITOKO_ELDER}` }),
    r('PGyS', '従弟', 'high', ['J2', 'J5', 'JD:いとこ', 'JD:従弟', 'JN:従兄弟', 'JW:いとこ'], { byName: true, variants: ['いとこ', '従兄弟'], note: ITOKO }),
    r('PGeD', '従姉', 'high', ['J2', 'J5', 'JD:いとこ', 'JD:従姉', 'JN:従兄弟', 'JW:いとこ'], { variants: ['いとこ', '従姉妹'], note: `${ITOKO}${ITOKO_ELDER}` }),
    r('PGyD', '従妹', 'high', ['J2', 'J5', 'JD:いとこ', 'JD:従妹', 'JN:従兄弟', 'JW:いとこ'], { byName: true, variants: ['いとこ', '従姉妹'], note: ITOKO }),
    // いとこの夫・妻（PGCE）：国語辞典に語がなく、不収。ウィキペディア「続柄」だけが配偶者も「従兄」「従姉」などに含める。
    r('PGCS', 'いとこ甥', 'medium', ['J2', 'J5', 'JD:いとこおい', 'JD:いとこ違い'], { byName: true, formal: '従甥', variants: ['いとこ違い', '従兄弟甥'], note: `読みは「いとこおい」。いとこの息子。国語辞典は「従兄弟甥」と書き、ウィキペディアは「従甥」と書く。${ITOKO_CHIGAI}` }),
    r('PGCD', 'いとこ姪', 'medium', ['J2', 'J5', 'JD:いとこめい', 'JD:いとこ違い'], { byName: true, formal: '従姪', variants: ['いとこ違い', '従兄弟姪'], note: `読みは「いとこめい」。いとこの娘。国語辞典は「従兄弟姪」と書き、ウィキペディアは「従姪」と書く。${ITOKO_CHIGAI}` }),

    // ── 父母のいとこ、その子（はとこ）。標準の図には出てこないが、実際の家系図のために収める。 ──
    r('PPGS', 'いとこおじ', 'high', ['J2', 'J5', 'JD:いとこおじ', 'JN:従兄弟伯父', 'JW:いとこおじ', 'JD:いとこ違い'], { variants: ['従伯父', '従叔父', 'いとこ違い'], note: `父母のいとこにあたる男性。父母より年上なら「従伯父」、年下なら「従叔父」と書く（ウィキペディアによる。国語辞典の表記は「従兄弟伯父」）。${ITOKO_CHIGAI}` }),
    r('PPGD', 'いとこおば', 'high', ['J2', 'J5', 'JD:いとこおば', 'JN:従兄弟伯父', 'JW:いとこおば', 'JD:いとこ違い'], { variants: ['従伯母', '従叔母', 'いとこ違い'], note: `父母のいとこにあたる女性。父母より年上なら「従伯母」、年下なら「従叔母」と書く（ウィキペディアによる。国語辞典の表記は「従兄弟伯母」）。${ITOKO_CHIGAI}` }),
    r('PPGCS', 'はとこ', 'high', ['J2', 'J6', 'JD:はとこ', 'JD:またいとこ', 'JN:又従兄弟', 'JW:はとこ', 'JW:またいとこ'], { byName: true, variants: ['またいとこ', 'ふたいとこ', '再従兄弟'], note: '父母のいとこの子。祖父母どうしが兄弟姉妹にあたる。「またいとこ」とも言う。' }),
    r('PPGCD', 'はとこ', 'high', ['J2', 'J6', 'JD:はとこ', 'JD:またいとこ', 'JN:又従兄弟', 'JW:はとこ', 'JW:またいとこ'], { byName: true, variants: ['またいとこ', 'ふたいとこ', '再従姉妹'], note: '父母のいとこの子。祖父母どうしが兄弟姉妹にあたる。「またいとこ」とも言う。' }),

    // ── 配偶者と姻族 ──
    r('H', '夫', 'high', ['J9', 'JD:夫', 'JD:主人'], { byName: true, variants: ['主人', '旦那', '亭主'], note: '家族以外の人に話すときの言い方。「主人」は、妻が他人に対して自分の夫を指す語。' }),
    r('W', '妻', 'high', ['J9', 'JD:妻', 'JD:家内', 'JD:嫁'], { byName: true, variants: ['家内', '女房', '嫁'], note: '家族以外の人に話すときの言い方。「家内」は、他人に対して自分の妻を指す語。「嫁」はもともと息子の妻を指す。' }),
    r('HF', '義父', 'high', ['J8', 'J9', 'JD:義父', 'JN:義父', 'JD:舅', 'JN:舅', 'JD:お父さん'], { address: ['お義父さん'], variants: ['舅', 'しゅうと', '義理の父'], note: `読みは「ぎふ」。${SHUUTO}` }),
    r('HM', '義母', 'high', ['J8', 'J9', 'JD:義母', 'JD:姑', 'JN:舅', 'JD:お母さん'], { address: ['お義母さん'], variants: ['姑', 'しゅうとめ', '義理の母'], note: `読みは「ぎぼ」。${SHUUTO}` }),
    r('WF', '義父', 'high', ['J8', 'J9', 'JD:義父', 'JN:義父', 'JD:舅', 'JN:舅', 'JD:岳父', 'JW:岳父', 'JD:お父さん'], { address: ['お義父さん'], formal: '岳父', variants: ['舅', 'しゅうと', '義理の父'], note: `読みは「ぎふ」。妻の父は改まった文章で「岳父（がくふ）」とも書く。${SHUUTO}辞典は「舅」「姑」を夫または妻の父母とするが、夫の父母を指すことが多いとする事典もある。` }),
    r('WM', '義母', 'high', ['J8', 'J9', 'JD:義母', 'JD:姑', 'JN:舅', 'JD:岳母', 'JW:岳母', 'JD:お母さん'], { address: ['お義母さん'], formal: '岳母', variants: ['姑', 'しゅうとめ', '義理の母'], note: `読みは「ぎぼ」。妻の母は改まった文章で「岳母（がくぼ）」とも書く。${SHUUTO}辞典は「舅」「姑」を夫または妻の父母とするが、夫の父母を指すことが多いとする事典もある。` }),
    r('EeB', '義兄', 'high', ['J2', 'J7', 'J12', 'JD:義兄', 'JN:義兄', 'JW:義兄', 'JD:小舅', 'JN:小舅'], { address: ['お兄さん'], variants: ['小舅', '義理の兄'], note: `読みは「ぎけい」。配偶者の兄。配偶者の兄弟を「小舅（こじゅうと）」とも言う。${GI}${GI_AGE}${GI_ADDRESS}` }),
    r('EyB', '義弟', 'high', ['J2', 'J7', 'J12', 'JD:義弟', 'JW:義弟', 'JD:小舅', 'JN:小舅'], { byName: true, variants: ['小舅', '義理の弟'], note: `読みは「ぎてい」。配偶者の弟。配偶者の兄弟を「小舅（こじゅうと）」とも言う。${GI}${GI_AGE}` }),
    r('EeZ', '義姉', 'high', ['J2', 'J7', 'J12', 'JD:義姉', 'JW:義姉', 'JD:小姑', 'JN:小舅'], { address: ['お姉さん'], variants: ['小姑', '義理の姉'], note: `読みは「ぎし」。配偶者の姉。配偶者の姉妹を「小姑（こじゅうとめ、こじゅうと）」とも言う。${GI}${GI_AGE}${GI_ADDRESS}` }),
    r('EyZ', '義妹', 'high', ['J2', 'J7', 'J12', 'JD:義妹', 'JW:義妹', 'JD:小姑', 'JN:小舅'], { byName: true, variants: ['小姑', '義理の妹'], note: `読みは「ぎまい」。配偶者の妹。配偶者の姉妹を「小姑（こじゅうとめ、こじゅうと）」とも言う。${GI}${GI_AGE}` }),
    // 配偶者のきょうだいの配偶者（EGE）：決まった語がなく、配偶者と同じように「義兄」「義姉」などと呼ぶ（engine の follow）。
    // 姉妹の夫どうしを「相婿」、兄弟の妻どうしを「相嫁」と言うが、間柄の名で、相手を指す語ではない（JD:相婿、JD:相嫁）。
    r('EGS', '甥', 'medium', ['J2', 'J10'], { byName: true, variants: ['義理の甥', '義甥'], note: '配偶者の兄弟姉妹の息子。自分の甥と同じ語を使う。区別するときは「義理の甥」。国語辞典は甥を「自分の兄弟姉妹の息子」とだけ説明する。' }),
    r('EGD', '姪', 'medium', ['J2', 'J11'], { byName: true, variants: ['義理の姪'], note: '配偶者の兄弟姉妹の娘。自分の姪と同じ語を使う。区別するときは「義理の姪」。国語辞典は姪を「自分の兄弟姉妹の娘」とだけ説明する。' }),
    r('SW', '嫁', 'high', ['JD:嫁', 'JN:嫁', 'JW:嫁'], { byName: true, variants: ['息子の妻'], note: '息子の妻。自分の妻や他人の妻を指して言うこともあるので、はっきりさせたいときは「息子の妻」「息子の嫁」と言う。' }),
    r('DH', '婿', 'high', ['JD:婿', 'JN:婿', 'JD:娘婿', 'JD:女婿', 'JW:女婿'], { byName: true, variants: ['娘婿', '女婿'], note: '娘の夫。「娘婿（むすめむこ）」とも言い、改まった文章では「女婿（じょせい）」と書く。' }),

    // ── 継親・継子 ──
    r('FW', '継母', 'high', ['J8', 'JD:継母'], { variants: ['ままはは', '義母'], note: '読みは「けいぼ」または「ままはは」。父の妻で、実の母でない人。' }),
    r('MH', '継父', 'high', ['J8', 'JD:継父'], { variants: ['ままちち', '義父'], note: '読みは「けいふ」または「ままちち」。母の夫で、実の父でない人。' }),
    r('ES', '継子', 'high', ['J8', 'JD:継子', 'JD:連れ子'], { byName: true, variants: ['連れ子', 'ままこ'], note: '読みは「けいし」または「ままこ」。配偶者の子で、自分の実の子でない子。男女とも同じ語。' }),
    r('ED', '継子', 'high', ['J8', 'JD:継子', 'JD:連れ子', 'JD:継娘'], { byName: true, variants: ['連れ子', 'ままこ', '継娘'], note: '読みは「けいし」または「ままこ」。配偶者の子で、自分の実の子でない子。男女とも同じ語。娘は「継娘（ままむすめ）」とも言う。' }),
  ],
};

// How each written term is read aloud. The kanji often carry a distinction the voice
// does not: 伯父 and 叔父 are both おじ, the four cousin words are all いとこ.
const READINGS: Record<string, string> = {
  父: 'ちち', 母: 'はは', 祖父: 'そふ', 祖母: 'そぼ',
  曽祖父: 'そうそふ', 曽祖母: 'そうそぼ', 高祖父: 'こうそふ', 高祖母: 'こうそぼ',
  息子: 'むすこ', 娘: 'むすめ', 孫: 'まご', 曽孫: 'ひまご', 玄孫: 'やしゃご',
  兄: 'あに', 弟: 'おとうと', 姉: 'あね', 妹: 'いもうと',
  義姉: 'ぎし', 義妹: 'ぎまい', 義兄: 'ぎけい', 義弟: 'ぎてい',
  甥: 'おい', 姪: 'めい', 大甥: 'おおおい', 大姪: 'おおめい',
  伯父: 'おじ', 叔父: 'おじ', 伯母: 'おば', 叔母: 'おば',
  大伯父: 'おおおじ', 大叔父: 'おおおじ', 大伯母: 'おおおば', 大叔母: 'おおおば',
  従兄: 'いとこ', 従弟: 'いとこ', 従姉: 'いとこ', 従妹: 'いとこ',
  いとこ甥: 'いとこおい', いとこ姪: 'いとこめい',
  夫: 'おっと', 妻: 'つま', 義父: 'ぎふ', 義母: 'ぎぼ', 嫁: 'よめ', 婿: 'むこ',
  継母: 'けいぼ', 継父: 'けいふ', 継子: 'ままこ',
};

export const jaJP: Pack = {
  ...pack,
  rules: pack.rules.map((rule) => (READINGS[rule.term] ? { ...rule, reading: READINGS[rule.term] } : rule)),
};
