import type { Pack, Rule } from '../engine.ts';

// 한국어 (대한민국 표준어).
// Every rule was checked against the sources listed in research/kin-terms-ko.md;
// source keys resolve through ko-KR.sources.ts (K1 = 국립국어원 『표준 언어 예절』 2011,
// K2 = 국립국어원 『우리, 뭐라고 부를까요?』 2020, KS: = 표준국어대사전, KU: = 우리말샘).
//
// `term` is the 지칭어: the word I use when I tell someone else who this relative is
// (시아버지, 처남, 사촌 형). `address` is the 호칭어, what I say to the person's face,
// when it differs (아버님, 형님, 형). `formal` is the Sino-Korean written form (백부, 종조부).
// Where a relative is addressed by name, `byName` is set and no address is given.
//
// Korean depends on the speaker's sex far more than the other packs do: 형/오빠,
// 누나/언니, and nearly every in-law term. Those rules carry `ego`.
// Relatives with no established term (a cousin's husband, a granddaughter's son,
// a sister's grandchild …) have no rule and are spelled out; see the research notes.

type Conf = Rule['confidence'];
type Extra = Partial<Rule>;
const r = (kin: string, term: string, confidence: Conf, sources: string[], extra: Extra = {}): Rule => ({
  kin, term, confidence, sources, ...extra,
});
/** The same relative, named differently by a man and by a woman. */
const man = (kin: string, term: string, confidence: Conf, sources: string[], extra: Extra = {}): Rule =>
  r(kin, term, confidence, sources, { ego: 'M', ...extra });
const woman = (kin: string, term: string, confidence: Conf, sources: string[], extra: Extra = {}): Rule =>
  r(kin, term, confidence, sources, { ego: 'F', ...extra });

const NO_OE = '국립국어원 2020년 안내서: 요즘은 ‘외-’를 붙이지 않고 부르거나, 사는 곳 이름을 넣어 ‘○○ 할머니’처럼 구별하는 가정도 많다.';
const BY_ORDER = '여럿이면 ‘첫째, 둘째 …, 막내’를 앞에 붙여 구별한다.';
const SEOBANG = '성을 넣어 ‘김 서방’처럼 ‘○ 서방’이라고도 부른다.';
const NIM = '국립국어원 2020년 안내서: 서열로는 아래여도 나보다 나이가 많은 상대는 ‘-님’을 붙여 높여 부를 수 있다.';
const FLEX_2020 = '국립국어원 2020년 안내서: 전통 호칭이 불편하면 ‘○○ 씨’나 자녀 이름을 넣은 ‘○○ 삼촌/고모’로 불러도 된다. 전통 호칭을 그대로 써도 된다.';
const NO_SPECIAL_2011 = '『표준 언어 예절』(2011)은 어머니 쪽 조부모의 형제자매를 따로 이르는 말이 없다고 했고, 2020년 안내서는 친가·외가를 가르지 않고 이 말을 제시한다. 아직 쓰임이 굳지 않은 말이다.';

/**
 * 사촌: the child of a parent's sibling. Addressed exactly like my own brothers and
 * sisters (형, 오빠, 누나, 언니, or by name when younger); the branch word only
 * appears when I tell someone else who they are (K1 표 I-66, I-67).
 */
function cousins(via: string, branch: string, sources: string[], hanja: { eS?: string } = {}): Rule[] {
  const elder = '부를 때는 친형제자매와 똑같이 부른다.';
  return [
    man(`${via}eS`, `${branch} 형`, 'high', sources, { address: ['형', '형님'], note: elder, ...(hanja.eS ? { formal: hanja.eS } : {}) }),
    woman(`${via}eS`, `${branch} 오빠`, 'high', sources, { address: ['오빠'], note: elder }),
    man(`${via}eD`, `${branch} 누나`, 'high', sources, { address: ['누나', '누님'], note: elder }),
    woman(`${via}eD`, `${branch} 언니`, 'high', sources, { address: ['언니'], note: elder }),
    r(`${via}yS`, `${branch} 동생`, 'high', sources, { byName: true }),
    r(`${via}yD`, `${branch} 동생`, 'high', sources, { byName: true }),
  ];
}

export const koKR: Pack = {
  id: 'ko-KR',
  name: '한국어',
  selfTerm: '나',
  joiner: '의 ',
  // 첫째 큰아버지, 둘째 고모 (K1, K2, KS:작은아버지). The engine cannot say 막내.
  ordinals: ['첫째 ', '둘째 ', '셋째 ', '넷째 ', '다섯째 ', '여섯째 ', '일곱째 ', '여덟째 ', '아홉째 ', '열째 '],
  // 형/오빠, 누나/언니 depend on who is speaking, which one fixed word cannot follow,
  // so paths are spelled out with the neutral wording the dictionary itself uses.
  words: {
    F: '아버지', M: '어머니', B: '남자 형제', Z: '여자 형제', S: '아들', D: '딸', H: '남편', W: '아내',
    eB: '손위 남자 형제', yB: '남동생', eZ: '손위 여자 형제', yZ: '여동생',
  },
  // An elder brother or sister is named by whose it is: a man's 형 and 누나, a woman's 오빠 and 언니.
  wordsFrom: {
    M: { eB: '형', eZ: '누나' },
    F: { eB: '오빠', eZ: '언니' },
  },
  rules: [
    // ── 직계 ──
    r('F', '아버지', 'high', ['K1', 'K2', 'KS:아버지', 'KS:아빠', 'KS:부친'], {
      address: ['아버지', '아빠'], formal: '부친',
      note: '‘아빠’는 격식을 차리지 않는 자리라면 어른이 되어서도 쓸 수 있다(2011년 『표준 언어 예절』에서 허용, 2020년 안내서도 같음). 격식을 갖춰야 하는 자리에서는 ‘아버지’라고 한다.',
    }),
    r('M', '어머니', 'high', ['K1', 'K2', 'KS:어머니', 'KS:엄마', 'KS:모친'], {
      address: ['어머니', '엄마'], formal: '모친',
      note: '‘엄마’는 격식을 차리지 않는 자리라면 어른이 되어서도 쓸 수 있다(2011년 『표준 언어 예절』에서 허용, 2020년 안내서도 같음). 격식을 갖춰야 하는 자리에서는 ‘어머니’라고 한다.',
    }),
    r('FF', '할아버지', 'high', ['K1', 'K2', 'KS:할아버지', 'KS:조부', 'KS:친할아버지'], { formal: '조부', variants: ['친할아버지'], note: '외할아버지와 구별해 말할 때 ‘친할아버지’라고 한다.' }),
    r('FM', '할머니', 'high', ['K1', 'K2', 'KS:할머니', 'KS:조모', 'KS:친할머니'], { formal: '조모', variants: ['친할머니'], note: '외할머니와 구별해 말할 때 ‘친할머니’라고 한다.' }),
    r('MF', '외할아버지', 'high', ['K1', 'K2', 'KS:외할아버지', 'KS:외조부'], { address: ['할아버지', '외할아버지'], formal: '외조부', note: `부를 때는 보통 ‘외-’를 붙이지 않는다(『표준 언어 예절』 2011). ${NO_OE}` }),
    r('MM', '외할머니', 'high', ['K1', 'K2', 'KS:외할머니', 'KS:외조모'], { address: ['할머니', '외할머니'], formal: '외조모', note: `부를 때는 보통 ‘외-’를 붙이지 않는다(『표준 언어 예절』 2011). ${NO_OE}` }),
    r('FFF', '증조할아버지', 'high', ['K1', 'KS:증조할아버지', 'KS:증조부', 'K3'], { formal: '증조부' }),
    r('FFM', '증조할머니', 'high', ['K1', 'KS:증조할머니', 'KS:증조모', 'K3'], { formal: '증조모' }),
    r('FFFF', '고조할아버지', 'high', ['KS:고조할아버지', 'KS:고조부', 'K3'], { formal: '고조부' }),
    r('FFFM', '고조할머니', 'high', ['KS:고조할머니', 'KS:고조모', 'K3'], { formal: '고조모' }),
    // 아버지의 외가(진외가) 쪽 증조부모.
    r('FMF', '진외조부', 'medium', ['K1', 'KS:진외조부'], { variants: ['진외할아버지'], note: '사전: 아버지의 외조부. 『표준 언어 예절』은 ‘진외할아버지’, ‘진외조부’라고 하되 흔히 ‘아버지 외할아버지’처럼 풀어 말한다고 한다. ‘진외할아버지’는 아버지의 외삼촌을 가리킬 때도 쓰여 뜻이 겹친다.' }),
    r('FMM', '진외조모', 'medium', ['K1', 'KS:진외조모'], { variants: ['진외할머니'], note: '사전: 아버지의 외조모. 『표준 언어 예절』은 ‘진외할머니’, ‘진외조모’라고 하되 흔히 ‘아버지 외할머니’처럼 풀어 말한다고 한다.' }),
    // 어머니 쪽 증조부모.
    r('MFF', '외증조할아버지', 'high', ['K1', 'KU:외증조할아버지', 'KS:외증조부'], { formal: '외증조부', note: '표준국어대사전에는 ‘외증조부’(어머니의 할아버지)만 올라 있고 ‘외증조할아버지’는 우리말샘과 『표준 언어 예절』에 나온다.' }),
    r('MFM', '외증조할머니', 'medium', ['K1', 'KS:외증조모', 'KU:외증조할머니'], { formal: '외증조모', note: '우리말샘은 ‘외증조모’를 어머니의 할머니로 풀이하면서 ‘외증조할머니’는 어머니의 외할머니로 풀이해 서로 어긋난다. 『표준 언어 예절』은 어머니의 할머니를 ‘외증조할머니’라고 한다.' }),
    r('MMF', '외외증조할아버지', 'low', ['K1'], { formal: '외외증조부', variants: ['외증조할아버지'], note: '『표준 언어 예절』에만 나오고 사전에는 없다. 흔히 ‘어머니 외할아버지’처럼 풀어 말한다.' }),
    r('MMM', '외외증조할머니', 'low', ['K1', 'KU:외증조할머니'], { formal: '외외증조모', variants: ['외증조할머니'], note: '자료마다 다르다: 『표준 언어 예절』은 ‘외외증조할머니’, 우리말샘은 ‘외증조할머니’를 어머니의 외할머니로 풀이한다. 흔히 ‘어머니 외할머니’처럼 풀어 말한다.' }),

    r('S', '아들', 'high', ['K1', 'K2', 'KS:아들'], { byName: true }),
    r('D', '딸', 'high', ['K1', 'K2', 'KS:딸'], { byName: true }),
    r('SS', '손자', 'high', ['K1', 'K2', 'KS:손자'], { byName: true, variants: ['친손자'] }),
    r('SD', '손녀', 'high', ['K1', 'K2', 'KS:손녀'], { byName: true }),
    r('DS', '외손자', 'high', ['K1', 'K2', 'KS:외손자'], { byName: true, variants: ['손자'], note: '국립국어원 2020년 안내서: 굳이 구별할 필요가 없을 때는 외손주도 ‘손자’, ‘손녀’라고 한다.' }),
    r('DD', '외손녀', 'high', ['K1', 'K2', 'KS:외손녀'], { byName: true, variants: ['손녀'], note: '국립국어원 2020년 안내서: 굳이 구별할 필요가 없을 때는 외손주도 ‘손자’, ‘손녀’라고 한다.' }),
    r('SSS', '증손자', 'high', ['KS:증손자', 'KS:증손', 'K3'], { byName: true, variants: ['증손'] }),
    r('SSD', '증손녀', 'medium', ['KS:증손녀'], { byName: true }),
    r('SSSS', '고손자', 'medium', ['KS:고손자', 'KS:현손', 'K3'], { byName: true, variants: ['현손', '고손'], note: '사전은 ‘고손자’와 ‘현손’을 같은 말(증손자의 아들)로 풀이한다. 위키백과 「계촌법」은 4대를 고손, 5대를 현손으로 달리 적는다.' }),
    r('SSSD', '고손녀', 'medium', ['KS:고손녀'], { byName: true, variants: ['현손녀'] }),
    r('DSS', '외증손', 'low', ['KU:외증손'], { byName: true, note: '우리말샘에만 있다(외손자의 아들). 표준국어대사전에는 없다.' }),
    // 손녀의 자녀, 외손녀의 자녀, 외손자의 딸: 사전에 따로 말이 없어 풀어서 말한다.
    r('SSW', '손자며느리', 'medium', ['KS:손자며느리', 'KS:손부'], { formal: '손부', variants: ['손주며느리'] }),
    r('SDH', '손녀사위', 'medium', ['KS:손녀사위', 'KS:손서'], { formal: '손서', variants: ['손주사위'] }),

    // ── 형제자매: 말하는 사람이 남자냐 여자냐에 따라 다르다 ──
    man('eB', '형', 'high', ['K1', 'K2', 'KS:형'], { address: ['형', '형님'], note: '나이 차가 크거나 서로 나이가 들면 ‘형님’이라고 부른다.' }),
    woman('eB', '오빠', 'high', ['K1', 'K2', 'KS:오빠'], { address: ['오빠'], variants: ['오라버니'] }),
    man('eZ', '누나', 'high', ['K1', 'K2', 'KS:누나'], { address: ['누나', '누님'], note: '나이 차가 크거나 서로 나이가 들면 ‘누님’이라고 부른다.' }),
    woman('eZ', '언니', 'high', ['K1', 'K2', 'KS:언니'], { address: ['언니'] }),
    r('yB', '남동생', 'high', ['K1', 'K2', 'KS:남동생', 'KS:동생'], { byName: true, variants: ['동생'], note: '이름을 부른다. 나이가 들거나 결혼한 동생은 ‘동생’이라고 부르기도 한다. ‘아우’는 예스러운 말.' }),
    r('yZ', '여동생', 'high', ['K1', 'K2', 'KS:여동생', 'KS:동생'], { byName: true, variants: ['동생'], note: '이름을 부른다. 나이가 들거나 결혼한 동생은 ‘동생’이라고 부르기도 한다.' }),

    // 형제자매의 배우자
    man('eBW', '형수', 'high', ['K1', 'K2', 'KS:형수', 'KS:형수님'], { address: ['형수님', '아주머니'], note: '전통 호칭은 ‘아주머니’지만 지금은 ‘형수님’을 가장 많이 쓴다.' }),
    woman('eBW', '새언니', 'high', ['K1', 'K2', 'KS:새언니', 'KS:올케언니', 'KS:올케'], { address: ['새언니', '언니'], variants: ['올케언니', '올케'], note: '나보다 나이가 적어도 ‘새언니’, ‘언니’라고 부른다(『표준 언어 예절』). 2020년 안내서는 나보다 어리면 ‘올케’라고 불러도 된다고 한다.' }),
    man('yBW', '제수', 'high', ['K1', 'K2', 'KS:제수', 'KS:계수', 'KS:제수씨'], { address: ['제수씨'], variants: ['계수', '계수씨'] }),
    woman('yBW', '올케', 'high', ['K1', 'K2', 'KU:올케'], { address: ['올케'], note: `‘올케’는 오빠의 아내와 남동생의 아내를 모두 가리킨다. ${NIM}` }),
    man('eZH', '매형', 'high', ['K1', 'K2', 'KS:매형', 'KS:자형', 'KS:매부'], { variants: ['자형', '매부'], note: '‘매형’은 중부 지방, ‘자형’은 남부 지방에서 주로 쓰던 말로 둘 다 표준이다. ‘매부’는 누나의 남편과 여동생의 남편에 두루 쓴다.' }),
    woman('eZH', '형부', 'high', ['K1', 'K2', 'KS:형부']),
    man('yZH', '매제', 'high', ['K1', 'K2', 'KU:매제', 'KS:매부'], { variants: ['매부', '○ 서방'], note: `${SEOBANG} ‘매제’는 2011년 『표준 언어 예절』에서 새로 인정되었다.` }),
    woman('yZH', '제부', 'high', ['K1', 'K2', 'KS:제부'], { variants: ['○ 서방'], note: `${SEOBANG} ‘제부’는 2011년 『표준 언어 예절』에서 새로 인정되었다.` }),

    // 조카: 어릴 때는 이름을 부른다. 누이·자매의 자녀를 가려 말할 때만 한자어를 쓴다.
    r('GS', '조카', 'high', ['K1', 'K2', 'KS:조카'], { byName: true, note: '장성하거나 결혼한 조카는 ‘조카’, 나이가 많으면 ‘조카님’이라고 부른다.' }),
    r('GD', '조카', 'high', ['K1', 'K2', 'KS:조카', 'KS:조카딸', 'KS:질녀'], { byName: true, variants: ['조카딸', '질녀'], note: '장성하거나 결혼한 조카는 ‘조카’, 나이가 많으면 ‘조카님’이라고 부른다.' }),
    man('ZS', '조카', 'high', ['K1', 'K2', 'KS:조카', 'KS:생질'], { byName: true, formal: '생질', note: '누이의 아들을 구별해 말할 때 ‘생질’이라고 한다.' }),
    man('ZD', '조카', 'high', ['K1', 'K2', 'KS:조카', 'KS:생질녀'], { byName: true, formal: '생질녀', variants: ['조카딸'], note: '누이의 딸을 구별해 말할 때 ‘생질녀’라고 한다.' }),
    woman('ZS', '조카', 'high', ['K1', 'K2', 'KS:조카', 'KS:이질'], { byName: true, formal: '이질', note: '자매의 아들을 구별해 말할 때 ‘이질’이라고 한다.' }),
    woman('ZD', '조카', 'high', ['K1', 'K2', 'KS:조카', 'KS:이질', 'KU:이질녀'], { byName: true, formal: '이질녀', variants: ['조카딸', '이질'], note: '자매의 딸을 구별해 말할 때 ‘이질’, ‘이질녀’라고 한다.' }),
    r('GSW', '조카며느리', 'high', ['K1', 'K2', 'KS:조카며느리', 'KS:질부'], { address: ['아가', '새아가', '질부'], formal: '질부', note: '누이의 며느리는 ‘생질부’, 자매의 며느리는 ‘이질부’로 구별해 말할 수 있다. 2020년 안내서: ‘아가’가 불편하면 ‘○○ 씨’나 ‘질부’라고 부른다.' }),
    r('GDH', '조카사위', 'high', ['K1', 'K2', 'KS:조카사위', 'KS:질서'], { formal: '질서', variants: ['○ 서방'], note: SEOBANG }),
    r('BCS', '종손자', 'medium', ['KS:종손자', 'KS:종손', 'K3'], { byName: true, variants: ['종손'], note: '사전: 형이나 아우의 손자. 한자어 지칭이고 일상에서는 이름을 부른다. ‘종손(宗孫)’은 종가의 맏손자를 뜻하는 다른 낱말이기도 하다.' }),
    r('BCD', '종손녀', 'medium', ['KS:종손녀'], { byName: true, note: '사전: 형이나 아우의 손녀. 한자어 지칭이고 일상에서는 이름을 부른다.' }),
    // 누이·자매의 손주: 사전에 따로 말이 없어 풀어서 말한다.

    // ── 아버지의 형제자매 ──
    r('FeB', '큰아버지', 'high', ['K1', 'K2', 'KS:큰아버지', 'KU:큰아버지', 'KS:백부'], { formal: '백부', variants: ['큰아빠'], ranked: '큰아버지', note: `아버지의 형은 모두 ‘큰아버지’다. ${BY_ORDER} ‘백부’는 아버지의 맏형만 가리킨다. 결혼하지 않았으면 ‘(큰)삼촌’이라고도 한다(2020년 안내서). ‘큰아빠’는 어린아이의 말.` }),
    r('FyB', '작은아버지', 'high', ['K1', 'K2', 'KS:작은아버지', 'KS:숙부', 'KU:삼촌'], { address: ['작은아버지', '삼촌'], formal: '숙부', variants: ['삼촌', '작은아빠'], note: '결혼하지 않은 아버지의 남동생은 ‘삼촌’이라고 부른다. 여럿이면 아버지 바로 아래 동생부터 ‘첫째 작은아버지, 둘째 작은아버지 …, 막내 작은아버지’라고 한다. ‘작은아빠’는 어린아이의 말.' }),
    r('FeBW', '큰어머니', 'high', ['K1', 'K2', 'KS:큰어머니', 'KU:큰어머니'], { formal: '백모', variants: ['큰엄마'], ranked: '큰어머니', note: `${BY_ORDER} ‘백모’는 아버지 맏형의 아내만 가리킨다. ‘큰엄마’는 어린아이의 말.` }),
    r('FyBW', '작은어머니', 'high', ['K1', 'K2', 'KS:작은어머니', 'KS:숙모'], { formal: '숙모', variants: ['숙모', '작은엄마'], note: '‘작은엄마’는 어린아이의 말.' }),
    r('FZ', '고모', 'high', ['K1', 'K2', 'KS:고모'], { ranked: '고모', note: `${BY_ORDER} 2020년 안내서는 아버지의 누나를 ‘큰고모’, 여동생을 ‘작은고모’라고도 한다고 하지만, 사전은 ‘큰고모’를 고모들 가운데 맏이로 풀이한다.` }),
    r('FZH', '고모부', 'high', ['K1', 'K2', 'KS:고모부', 'KS:고숙'], { formal: '고숙', note: '지역이나 집안에 따라 ‘아저씨’라고 부르기도 한다.' }),

    // ── 어머니의 형제자매 ──
    r('MB', '외삼촌', 'high', ['K1', 'K2', 'KS:외삼촌', 'KS:외숙'], { formal: '외숙', variants: ['외숙부'], note: '어머니보다 위인지 아래인지에 따라 ‘큰외삼촌’, ‘작은외삼촌’이라고도 한다. 국립국어원 2020년 안내서: ‘외-’를 붙이지 않고 ‘삼촌’이라고 부르는 가정도 있다.' }),
    r('MBW', '외숙모', 'high', ['K1', 'K2', 'KS:외숙모'], { note: '국립국어원 2020년 안내서: ‘외-’를 붙이지 않고 ‘숙모’라고 부르는 가정도 있다.' }),
    r('MZ', '이모', 'high', ['K1', 'K2', 'KS:이모'], { ranked: '이모', note: `${BY_ORDER} 어머니보다 위인지 아래인지에 따라 ‘큰이모’, ‘작은이모’라고도 한다.` }),
    r('MZH', '이모부', 'high', ['K1', 'K2', 'KS:이모부', 'KU:이숙'], { formal: '이숙' }),

    // ── 사촌: 부를 때는 형·오빠·누나·언니, 가리킬 때만 갈래를 밝힌다 ──
    ...cousins('FB', '사촌', ['K1', 'KS:사촌', 'KU:친사촌', 'K4'], { eS: '종형' }),
    ...cousins('FZ', '고종사촌', ['K1', 'KS:고종사촌', 'K4'], { eS: '고종형' }),
    ...cousins('MB', '외사촌', ['K1', 'KS:외사촌', 'K4'], { eS: '외종형' }),
    ...cousins('MZ', '이종사촌', ['K1', 'KS:이종사촌', 'K4'], { eS: '이종형' }),
    // 사촌 형의 아내: 사전 「형수」 항목이 ‘사촌 형수, 고종 형수, 이종 형수’를 든다. 그 밖의 사촌 배우자는 풀어서 말한다.
    man('FBeSW', '사촌 형수', 'medium', ['KS:형수', 'KS:종수'], { address: ['형수님'], formal: '종수' }),
    man('FZeSW', '고종 형수', 'medium', ['KS:형수'], { address: ['형수님'] }),
    man('MZeSW', '이종 형수', 'medium', ['KS:형수'], { address: ['형수님'] }),
    // 사촌의 자녀(오촌 조카): 사전에 오른 말은 한자어뿐이다.
    r('FBSS', '당질', 'medium', ['KS:당질', 'KS:종질', 'KS:종질부', 'K3'], { byName: true, variants: ['종질'], note: '사전: 사촌 형제의 아들. 한자어 지칭이고 일상에서는 이름을 부르거나 ‘오촌 조카’라고 한다.' }),
    r('FBSD', '당질녀', 'medium', ['KS:당질녀', 'KU:종질녀'], { byName: true, variants: ['종질녀'], note: '사전: 사촌 형제의 딸. 한자어 지칭이고 일상에서는 이름을 부른다.' }),
    r('MBCS', '외종질', 'medium', ['KS:외종질', 'K3'], { byName: true, note: '사전: 외사촌의 아들. 한자어 지칭이고 일상에서는 이름을 부른다.' }),

    // ── 조부모의 형제자매 ──
    r('FFeB', '큰할아버지', 'high', ['K1', 'K2', 'KS:큰할아버지', 'KS:종조부'], { formal: '종조부', variants: ['종조할아버지'] }),
    r('FFyB', '작은할아버지', 'high', ['K1', 'K2', 'KS:작은할아버지', 'KS:종조부'], { formal: '종조부', variants: ['종조할아버지'] }),
    r('FFeBW', '큰할머니', 'high', ['K1', 'K2', 'KS:큰할머니', 'KS:종조모'], { formal: '종조모', variants: ['종조할머니'] }),
    r('FFyBW', '작은할머니', 'high', ['K1', 'K2', 'KS:작은할머니', 'KS:종조모'], { formal: '종조모', variants: ['종조할머니'] }),
    r('FFZ', '고모할머니', 'high', ['K1', 'K2', 'KS:고모할머니', 'KS:대고모'], { formal: '대고모', variants: ['왕고모'], note: '본래 말은 ‘대고모’, ‘왕고모’이고 ‘고모할머니’는 어린이들이 쓰던 말을 2011년 『표준 언어 예절』이 인정한 것이다.' }),
    r('FFZH', '고모할아버지', 'high', ['K1', 'K2', 'KS:고모할아버지', 'KS:대고모부'], { formal: '대고모부', variants: ['왕고모부'] }),
    r('FMB', '진외종조부', 'medium', ['K1', 'KS:진외종조부'], { variants: ['진외할아버지'], note: '사전: 아버지의 외삼촌. 『표준 언어 예절』은 ‘진외할아버지’, ‘진외종조부’라고 하되 흔히 ‘아버지 외삼촌’처럼 풀어 말하거나 사는 곳 이름을 넣어 ‘○○ 할아버지’라고 한다.' }),
    r('FMBW', '진외종조모', 'medium', ['K1'], { variants: ['진외할머니'], note: '『표준 언어 예절』에만 나온다. 흔히 ‘아버지 외숙모’처럼 풀어 말하거나 사는 곳 이름을 넣어 ‘○○ 할머니’라고 한다.' }),
    r('FMZ', '이모할머니', 'high', ['K1', 'K2', 'KS:이모할머니']),
    r('FMZH', '이모할아버지', 'high', ['K1', 'K2', 'KS:이모할아버지']),
    r('MFeB', '큰외할아버지', 'medium', ['K1'], { formal: '외종조부', variants: ['외종조할아버지'], note: '『표준 언어 예절』에만 나온다(어머니의 큰아버지). 사전에는 없다.' }),
    r('MFyB', '작은외할아버지', 'medium', ['K1'], { formal: '외종조부', variants: ['외종조할아버지'], note: '『표준 언어 예절』에만 나온다(어머니의 작은아버지). 사전에는 없다.' }),
    r('MFeBW', '큰외할머니', 'medium', ['K1'], { formal: '외종조모', variants: ['외종조할머니'], note: '『표준 언어 예절』에만 나온다. 사전에는 없다.' }),
    r('MFyBW', '작은외할머니', 'medium', ['K1'], { formal: '외종조모', variants: ['외종조할머니'], note: '『표준 언어 예절』에만 나온다. 사전에는 없다.' }),
    r('MFZ', '고모할머니', 'low', ['K2'], { note: NO_SPECIAL_2011 }),
    r('MFZH', '고모할아버지', 'low', ['K2'], { note: NO_SPECIAL_2011 }),
    r('MMZ', '이모할머니', 'low', ['K2'], { note: NO_SPECIAL_2011 }),
    r('MMZH', '이모할아버지', 'low', ['K2'], { note: NO_SPECIAL_2011 }),
    // 외할머니의 남자 형제와 그 아내: 어느 자료에도 말이 없어 풀어서 말한다.

    // ── 부모의 사촌 ──
    r('FFBS', '당숙', 'high', ['K2', 'KS:당숙', 'KU:종숙', 'K5'], { address: ['아저씨', '당숙'], formal: '종숙', note: '큰할아버지나 작은할아버지의 아들. ‘당숙 어른’이라고 높여 부르기도 한다.' }),
    r('FFBSW', '당숙모', 'high', ['K2', 'KS:당숙모', 'K5'], { address: ['아주머니', '당숙모'], formal: '종숙모' }),
    r('FFBD', '당고모', 'high', ['K2', 'KS:당고모', 'KU:종고모'], { formal: '종고모' }),
    r('FFBDH', '당고모부', 'high', ['K2', 'KS:당고모부']),
    r('MFBS', '외당숙', 'medium', ['KS:외당숙', 'KU:외종숙', 'K3'], { formal: '외종숙', note: '사전: 어머니의 사촌 오빠나 남동생.' }),
    r('MFBSW', '외당숙모', 'medium', ['KS:외당숙모']),

    // ── 부부 ──
    r('H', '남편', 'high', ['K1', 'K2', 'KS:남편', 'KU:여보'], { address: ['여보'], note: '자녀가 있으면 ‘○○ 아빠’라고도 부른다. 남에게 ‘우리 신랑’이라고 하기보다 ‘우리 남편’이라고 하는 것이 좋다(2020년 안내서).' }),
    r('W', '아내', 'high', ['K1', 'K2', 'KS:아내', 'KU:여보'], { address: ['여보'], note: '자녀가 있으면 ‘○○ 엄마’라고도 부른다. 자기 아내를 ‘부인’이라고 하지 않는다. ‘와이프’보다 ‘아내’를 권한다(2020년 안내서).' }),

    // ── 시가: 여자가 남편의 가족을 ──
    r('HF', '시아버지', 'high', ['K1', 'K2', 'KS:시아버지', 'KU:아버님'], { address: ['아버님'], variants: ['시아버님'], note: '국립국어원 2020년 안내서: 친부모와 구분할 필요가 없으면 양가 부모 모두 ‘아버지’, ‘어머니’라고 불러도 된다.' }),
    r('HM', '시어머니', 'high', ['K1', 'K2', 'KS:시어머니', 'KU:어머님'], { address: ['어머님', '어머니'], variants: ['시어머님'], note: '『표준 언어 예절』(2011)은 시어머니를 ‘어머니’라고 부르는 것도 인정한다. 국립국어원 2020년 안내서: 친부모와 구분할 필요가 없으면 양가 부모 모두 ‘아버지’, ‘어머니’라고 불러도 된다.' }),
    r('HeB', '시아주버니', 'high', ['K1', 'K2', 'KS:시아주버니', 'KS:아주버니', 'KU:아주버님'], { address: ['아주버님'], formal: '시숙', note: '국립국어원 2020년 안내서: 나보다 어리면 자녀 이름을 넣어 ‘○○ 큰아버지’라고 부르거나 남편이 부르는 대로 ‘형님’이라고 할 수 있다.' }),
    r('HyB', '시동생', 'high', ['K1', 'K2', 'KS:시동생', 'KU:도련님', 'KU:서방님'], { address: ['도련님', '서방님'], note: `전통적으로 결혼하지 않은 시동생은 ‘도련님’, 결혼한 시동생은 ‘서방님’이라고 부른다. ${FLEX_2020}` }),
    r('HeZ', '시누이', 'high', ['K1', 'K2', 'KS:시누이', 'KU:형님'], { address: ['형님'], note: '국립국어원 2020년 안내서: ‘형님’ 대신 ‘언니’라고 부르는 가정도 있고, 나보다 어리면 ‘○○ 고모’나 남편이 부르는 대로 ‘누님’이라고 할 수 있다.' }),
    r('HyZ', '시누이', 'high', ['K1', 'K2', 'KS:시누이', 'KU:아가씨', 'KU:아기씨'], { address: ['아가씨', '아기씨'], note: `결혼한 뒤에도 ‘아가씨’라고 부르는 것이 전통이다. ${FLEX_2020}` }),
    r('HeBW', '큰동서', 'high', ['K1', 'K2', 'KS:큰동서', 'KU:형님', 'KS:동서'], { address: ['형님'], variants: ['동서', '맏동서'], note: '나보다 나이가 적어도 ‘형님’이라고 부르는 것이 전통이다. ‘맏동서’는 남편 맏형의 아내만 가리킨다.' }),
    r('HyBW', '동서', 'high', ['K1', 'K2', 'KU:동서', 'KS:작은동서'], { address: ['동서'], variants: ['작은동서'], note: NIM }),
    r('HeZH', '아주버님', 'high', ['K1', 'K2', 'KU:아주버님'], { variants: ['시누이 남편', '아주버니'], note: '1992년 『표준 화법 해설』은 ‘아주버님’, ‘서방님’을 둘 다 인정했으나 2011년 『표준 언어 예절』은 ‘아주버님’만 쓰도록 했다. 2020년 안내서: 남편이 부르는 말에 ‘-님’을 붙여 ‘매형님’이라고 불러도 된다.' }),
    r('HyZH', '서방님', 'high', ['K1', 'K2', 'KU:서방님'], { variants: ['시누이 남편'], note: '결혼한 시동생을 부르는 말과 같다. 2020년 안내서: 남편이 부르는 말에 ‘-님’을 붙여 ‘매부님’, ‘매제님’이라고 불러도 된다.' }),
    r('HGC', '조카', 'high', ['K1', 'KS:조카', 'KU:시조카'], { byName: true, variants: ['시조카'], note: '남편의 조카는 남편이 부르고 가리키는 대로 한다.' }),

    // ── 처가: 남자가 아내의 가족을 ──
    r('WF', '장인', 'high', ['K1', 'K2', 'KS:장인', 'KS:장인어른', 'KU:아버님'], { address: ['장인어른', '아버님'], note: '국립국어원 2020년 안내서: 특별히 구분할 상황이 아니면 양가 부모 모두 ‘아버지’, ‘어머니’라고 불러도 된다. 남에게 말할 때도 ‘장인’보다 ‘장인어른’으로 높이는 것이 좋다.' }),
    r('WM', '장모', 'high', ['K1', 'K2', 'KS:장모', 'KS:장모님', 'KU:어머님'], { address: ['장모님', '어머님'], note: '국립국어원 2020년 안내서: 특별히 구분할 상황이 아니면 양가 부모 모두 ‘아버지’, ‘어머니’라고 불러도 된다. 남에게 말할 때도 ‘장모’보다 ‘장모님’으로 높이는 것이 좋다.' }),
    r('WeB', '처남', 'high', ['K1', 'K2', 'KS:처남', 'KU:형님'], { address: ['형님'], note: '전통 호칭은 ‘처남’이었으나 지금은 ‘형님’이라고 부른다. 나보다 어리면 ‘처남’이라고 부를 수 있다(사전도 ‘처남’을 자기보다 나이가 적은 아내의 오빠로 풀이한다).' }),
    r('WyB', '처남', 'high', ['K1', 'K2', 'KU:처남'], { address: ['처남'], note: `『표준 언어 예절』은 이름을 부르는 것이 바람직하지 않다고 했으나 2020년 안내서는 이름을 부르는 가정도 있다고 한다. ${NIM}` }),
    r('WeZ', '처형', 'high', ['K1', 'K2', 'KS:처형'], { address: ['처형'] }),
    r('WyZ', '처제', 'high', ['K1', 'K2', 'KS:처제'], { address: ['처제'], note: NIM }),
    r('WeBW', '처남댁', 'high', ['K1', 'K2', 'KS:처남댁'], { address: ['아주머니'], variants: ['처남의 댁'], note: '2011년 『표준 언어 예절』에서 ‘처남댁’을 인정했다. 2020년 안내서는 호칭으로 ‘아주머니’, ‘아주머님’을 든다.' }),
    r('WyBW', '처남댁', 'high', ['K1', 'K2', 'KS:처남댁'], { address: ['처남댁'], variants: ['처남의 댁'] }),
    r('WeZH', '동서', 'high', ['K1', 'K2', 'KU:동서', 'KU:큰동서'], { address: ['형님'], variants: ['큰동서'], note: '나보다 나이가 적으면 ‘동서’라고 부른다.' }),
    r('WyZH', '동서', 'high', ['K1', 'K2', 'KU:동서', 'KU:서방'], { address: ['동서'], variants: ['○ 서방'], note: `${SEOBANG} ${NIM}` }),
    r('WGC', '처조카', 'high', ['K1', 'K2', 'KS:처조카'], { byName: true, note: '아내가 부르는 대로 부르고, 구별해 말할 때만 ‘처조카’라고 한다.' }),

    // ── 자녀의 배우자, 사돈 ──
    r('SW', '며느리', 'high', ['K1', 'K2', 'KS:며느리', 'KU:새아가'], { address: ['아가', '새아가'], variants: ['자부'], note: '손주가 생기면 ‘○○ 어멈/엄마’라고도 부른다. 국립국어원 2020년 안내서: 요즘은 이름을 부르는 가정도 많다.' }),
    r('DH', '사위', 'high', ['K1', 'K2', 'KS:사위', 'KU:서방'], { variants: ['○ 서방'], note: `${SEOBANG} 손주가 생기면 ‘○○ 아범/아빠’라고도 부른다. 국립국어원 2020년 안내서: 요즘은 이름을 부르는 가정도 많다.` }),
    r('CEF', '바깥사돈', 'high', ['K1', 'K2', 'KS:바깥사돈', 'KS:사돈', 'KU:밭사돈'], { address: ['사돈어른', '사돈'], variants: ['사돈', '밭사돈'], note: '국립국어원 2020년 안내서: 관계에 상관없이 ‘사돈’, ‘사돈어른’을 쓸 수 있고 손주 이름을 넣어 ‘○○ 할아버지’라고 불러도 된다.' }),
    r('CEM', '안사돈', 'high', ['K1', 'K2', 'KS:안사돈', 'KS:사부인'], { address: ['사부인'], variants: ['사돈'], note: '내가 어머니라면 ‘사돈’이라고도 부른다. 국립국어원 2020년 안내서: 손주 이름을 넣어 ‘○○ 할머니’라고 불러도 된다.' }),

    // ── 재혼으로 생긴 가족 ──
    r('FW', '새어머니', 'medium', ['KS:새어머니', 'KU:의붓어머니', 'KU:계모'], { formal: '계모', variants: ['의붓어머니'] }),
    r('MH', '새아버지', 'medium', ['KS:새아버지', 'KU:의붓아버지', 'KS:계부'], { formal: '계부', variants: ['의붓아버지'] }),
    r('ES', '의붓아들', 'medium', ['KS:의붓아들'], { byName: true }),
    r('ED', '의붓딸', 'medium', ['KS:의붓딸'], { byName: true }),
  ],
};
