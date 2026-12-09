export type Lang = 'zh' | 'en';

interface Strings {
  /** Kinship system this interface language is bound to. */
  packId: string;
  switchLabel: string;
  title: string;
  compare: string;
  noCompare: string;
  packNames: Record<string, string>;
  explain: string;
  /** Before, the link, after: an example search that shows the five uncles. */
  tryUncle: [string, string, string];
  tryShort: string;
  sides: { paternal: string; maternal: string; spouse: string; self: string };
  close: string;
  map: { zoomIn: string; zoomOut: string; fit: string; findMe: string; hint: string; foldAll: string; unfoldAll: string; fold: string; unfold: string; foldUp: string; unfoldUp: string };
  iAm: string;
  sexes: Record<'M' | 'F', string>;
  me: string;
  thisIsMe: string;
  iCall: string;
  theyCall: string;
  iAmTheir: string;
  none: string;
  ambiguous: string;
  follow: string;
  toFace: string;
  byName: string;
  formal: string;
  also: string;
  confidence: Record<'high' | 'medium' | 'low', string>;
  unchecked: string;
  sourceCount: (n: number) => string;
  footerShort: string;
  settings: string;
  search: { placeholder: string; short: string; label: string; none: string; clear: string };
  about: {
    open: string;
    title: string;
    sections: { h: string; p?: string[]; list?: string[] }[];
    confTitle: string;
    confMeaning: Record<'high' | 'medium' | 'low', string>;
    count: (pack: string, total: number, high: number, medium: number, low: number) => string;
    sourcesTitle: string;
    sourcesIntro: string;
    entries: (n: number) => string;
  };
}

export const STRINGS: Record<Lang, Strings> = {
  zh: {
    packId: 'zh-TW',
    switchLabel: '中文',
    title: '叫人 Which Uncle?',
    compare: '對照',
    noCompare: '不對照',
    packNames: { 'zh-TW': '台灣華語', 'en-US': '美式英語' },
    explain: '深色那格是「我」。點任何一格，看我怎麼叫對方、對方怎麼叫我。',
    tryShort: '試試 uncle',
    tryUncle: ['英文一個 uncle，華語有五種叫法：', '搜尋 uncle', ' 看看。'],
    close: '關閉',
    sides: { paternal: '爸爸那邊', maternal: '媽媽那邊', spouse: '另一半那邊', self: '我這一家' },
    map: { zoomIn: '放大', zoomOut: '縮小', fit: '全覽', findMe: '回到我', hint: '拖曳可平移，滾輪或雙指可縮放', foldAll: '全部收合', unfoldAll: '全部展開', fold: '收合這一家的子孫', unfold: '展開這一家的子孫', foldUp: '收合這個人的長輩和那一邊的親戚', unfoldUp: '展開這個人的長輩和那一邊的親戚' },
    iAm: '我是',
    sexes: { M: '男', F: '女' },
    me: '我',
    thisIsMe: '這是我自己。點其他格子，看彼此怎麼稱呼。',
    iCall: '我叫對方',
    theyCall: '對方叫我',
    iAmTheir: '我是對方的：',
    none: '華語沒有查到確立的稱呼，所以直接寫出關係，不亂猜。',
    ambiguous: '要看誰比較年長才能決定。',
    follow: '沒有專屬的稱呼，習慣上跟著另一半叫。',
    toFace: '當面叫',
    byName: '通常直接叫名字',
    formal: '書面',
    also: '也可以叫',
    confidence: { high: '可信度高', medium: '可信度中', low: '可信度低' },
    unchecked: '尚未查證',
    sourceCount: (n) => `，${n} 個來源`,
    footerShort: '稱謂由 AI 依公開來源整理，未經語言學者審閱。',
    settings: '設定',
    search: { placeholder: '搜尋稱呼，例如 舅媽、阿公、uncle', short: '搜尋稱呼，例如 舅媽', label: '搜尋稱呼', none: '圖上找不到這個稱呼。', clear: '清除' },
    about: {
      open: '關於與資料來源',
      title: '關於「叫人 Which Uncle?」',
      sections: [
        {
          h: '這是什麼',
          p: [
            '見到親戚不知道怎麼叫？這張圖以「我」為中心，往上四代、往下四代，加上另一半的家人。每一格是一個親屬位置，寫的是我該怎麼稱呼那個位置的人。',
            '英文的 uncle 一個字，台灣華語要分成伯父、叔叔、舅舅、姑丈、姨丈五種。切換語言或打開「對照」，就能看到兩套稱謂系統怎麼切分同一個家。',
          ],
        },
        {
          h: '怎麼用',
          list: [
            '拖曳平移，滾輪或雙指縮放。深色那格是「我」。',
            '點任何一格：看我怎麼叫對方、對方怎麼叫我，還有當面的叫法、書面寫法和資料來源。',
            '「我是 男／女」會改變別人對我的稱呼，另一半也跟著換。',
            '搜尋可以輸入稱呼（舅媽、阿公、uncle），也可以輸入關係（媽媽的弟弟）。',
            '格子上下緣的小圓鈕可以收合：下緣收起子孫，上緣收起長輩那一邊。',
          ],
        },
        {
          h: '資料怎麼來的',
          p: [
            '稱謂由 AI 依公開來源逐條查對後整理：以教育部的辭典和附錄的親屬稱呼表為主，再用維基百科、Wiktionary 等交叉比對。沒有經過語言學者審閱，可能有錯。',
            '來源之間說法不一的稱呼會照實標示「說法不一」並列出其他說法；查不到確立稱呼的關係不會硬湊一個詞，而是直接寫出關係。',
          ],
        },
        {
          h: '收錄範圍與限制',
          list: [
            '三等親以內完整收錄；四等親只收常見的一部分。',
            '目前只有台灣華語和美式英語。台語、客語、原住民族語的稱謂各有系統，尚未收錄；華語口語中常見、源自台語的叫法（阿公、阿嬤、阿祖、丈公）列在「當面叫」或「也可以叫」。',
            '辭典標為北方或中國大陸用法的詞（姥姥、大爺、嬸子等）沒有收。',
            '實際叫法因家庭和地區而異，常常還會加上排行（大伯、二舅、小阿姨）。圖上是通行的說法，不是唯一正確的說法。',
            '繼親、收養、同父異母等關係尚未收錄。',
          ],
        },
      ],
      confTitle: '可信度是什麼意思',
      confMeaning: {
        high: '兩個以上獨立來源一致，其中包含辭典。',
        medium: '只有一個可靠來源，或用法因人而異。',
        low: '來源薄弱或彼此矛盾，僅供參考。',
      },
      count: (pack, total, high, medium, low) => `${pack}：${total} 條稱謂規則，可信度高 ${high}、中 ${medium}、低 ${low}。`,
      sourcesTitle: '引用的來源',
      sourcesIntro: '每個稱呼各自的來源，在點開格子後的「來源」裡。以下是全部引用到的資料：',
      entries: (n) => `（引用 ${n} 個詞條）`,
    },
  },
  en: {
    packId: 'en-US',
    switchLabel: 'English',
    title: 'Which Uncle? 叫人',
    compare: 'Compare with',
    noCompare: 'Nothing',
    packNames: { 'zh-TW': 'Taiwanese Mandarin', 'en-US': 'American English' },
    explain: 'The dark box is me. Tap any box to see what I call them and what they call me.',
    tryShort: 'Try “uncle”',
    tryUncle: ['One English word, five in Mandarin: ', 'search “uncle”', '.'],
    close: 'Close',
    sides: { paternal: 'Father’s side', maternal: 'Mother’s side', spouse: 'Spouse’s side', self: 'My own family' },
    map: { zoomIn: 'Zoom in', zoomOut: 'Zoom out', fit: 'Fit all', findMe: 'Back to me', hint: 'Drag to pan, scroll or pinch to zoom', foldAll: 'Fold all', unfoldAll: 'Unfold all', fold: 'Fold this branch', unfold: 'Unfold this branch', foldUp: 'Fold this person’s elders and their side of the family', unfoldUp: 'Unfold this person’s elders and their side of the family' },
    iAm: 'I am',
    sexes: { M: 'a man', F: 'a woman' },
    me: 'me',
    thisIsMe: 'This is me. Tap any other box to see what we call each other.',
    iCall: 'I call them',
    theyCall: 'They call me',
    iAmTheir: 'To them I am their ',
    none: 'No established term in the sources, so the relationship is spelled out instead of guessed.',
    ambiguous: 'Depends on who is older.',
    follow: 'No term of its own: by convention you use the word your spouse uses.',
    toFace: 'To their face',
    byName: 'Usually just the name',
    formal: 'Formal',
    also: 'Also',
    confidence: { high: 'High confidence', medium: 'Medium confidence', low: 'Low confidence' },
    unchecked: 'Not yet source-checked',
    sourceCount: (n) => `, ${n} source${n === 1 ? '' : 's'}`,
    footerShort: 'Terms compiled by AI from public sources; not reviewed by a linguist.',
    settings: 'Settings',
    search: { placeholder: 'Search a term: uncle, 舅媽, grandmother', short: 'Search a term', label: 'Search a term', none: 'No one on the chart goes by that.', clear: 'Clear' },
    about: {
      open: 'About and sources',
      title: 'About Which Uncle? 叫人',
      sections: [
        {
          h: 'What this is',
          p: [
            'A kinship chart centred on me: four generations up, four down, plus my spouse’s family. Each box is a position in a family and shows what I call the person in it.',
            'English has one word, uncle, where Taiwanese Mandarin needs five: 伯父, 叔叔, 舅舅, 姑丈, 姨丈. Switch language or turn on “Compare with” to see how the two systems carve up the same family.',
          ],
        },
        {
          h: 'How to use it',
          list: [
            'Drag to pan; scroll or pinch to zoom. The dark box is me.',
            'Tap any box to see what I call them and what they call me, with spoken and written forms and the sources.',
            '“I am a man / a woman” changes what others call me; my spouse switches too.',
            'Search takes a term (uncle, 舅媽) or a relationship (mother’s younger brother).',
            'The small round buttons fold the chart: below a box hides descendants, above it hides that person’s elders and their side.',
          ],
        },
        {
          h: 'Where the terms come from',
          p: [
            'The terms were compiled by AI, checked entry by entry against public sources: Taiwan Ministry of Education dictionaries and their kinship tables for Mandarin, the American Heritage Dictionary and genealogical references for English, cross-checked with Wikipedia and Wiktionary. No linguist has reviewed them, and there may be mistakes.',
            'Where sources disagree, the term is marked as contested and the alternatives are listed. Where no established term was found, the relationship is spelled out rather than given an invented word.',
          ],
        },
        {
          h: 'Coverage and limits',
          list: [
            'Relatives up to the third degree are complete; the fourth degree is partly covered.',
            'Only Taiwanese Mandarin and American English so far. Taiwanese Hokkien, Hakka and Indigenous languages have systems of their own and are not included yet.',
            'Mandarin forms that dictionaries label as northern or mainland usage are left out.',
            'Real families vary, and Mandarin speakers often add birth order (大伯, 二舅). The chart shows common usage, not the only correct one.',
            'Step-, adoptive and half relations are not covered yet.',
          ],
        },
      ],
      confTitle: 'What the confidence levels mean',
      confMeaning: {
        high: 'Two or more independent sources agree, including a dictionary.',
        medium: 'One good source, or usage varies.',
        low: 'Weak or conflicting sources; treat with care.',
      },
      count: (pack, total, high, medium, low) => `${pack}: ${total} rules — ${high} high, ${medium} medium, ${low} low confidence.`,
      sourcesTitle: 'Sources cited',
      sourcesIntro: 'Each term lists its own sources when you open a box. All the material cited:',
      entries: (n) => `(${n} entries cited)`,
    },
  },
};
