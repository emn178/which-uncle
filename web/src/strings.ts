import type { Link } from '../../kinship/src/chain.ts';
import { ja } from './strings-ja.ts';
import { ko } from './strings-ko.ts';
import { zhCN } from './strings-zh-cn.ts';

/** A language of the interface, written as it appears in the address: /zh-tw/, /zh-cn/. */
export type Lang = 'zh-tw' | 'zh-cn' | 'en' | 'ja' | 'ko';
/** In the order the language picker lists them. */
export const LANGS: Lang[] = ['zh-tw', 'zh-cn', 'en', 'ja', 'ko'];
/** The language tag of each interface language, and of each kinship system's own words. */
export const TAGS: Record<Lang, string> = { 'zh-tw': 'zh-Hant-TW', 'zh-cn': 'zh-Hans-CN', en: 'en', ja: 'ja', ko: 'ko' };

export interface Strings {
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
  /** What that example searches for. */
  tryWord: string;
  sides: { paternal: string; maternal: string; spouse: string; self: string; other: string };
  /** Looking at the family as someone else. */
  viewAs: string;
  viewing: [string, string];
  viewBack: string;
  modes: { chart: string; mine: string };
  account: {
    why: string;
    checking: string;
    signIn: string;
    signOut: string;
    share: string;
    copied: string;
    sync: { saving: string; saved: string; error: string };
    signInTitle: string;
    createTitle: string;
    lead: string;
    email: string;
    password: string;
    passwordHint: string;
    signInSubmit: string;
    createSubmit: string;
    busy: string;
    haveAccount: string;
    noAccount: string;
    codeLead: string;
    sendCode: string;
    codeSent: (email: string) => string;
    code: string;
    codeSubmit: string;
    resend: string;
    otherEmail: string;
    usePassword: string;
    useCode: string;
    problems: Record<'wrongCode' | 'tooMany' | 'wrongPassword' | 'exists' | 'shortPassword' | 'badEmail' | 'offline' | 'other', string>;
    useCloud: string;
    sharedBanner: string;
    sharedMine: string;
    sharedChart: string;
    sharedMissing: string;
    sharedLoading: string;
    sharedIntro: string;
    /** Copying a shared family into my own, seen from the person I am on it. */
    copy: {
      button: string;
      title: string;
      body: (kept: number) => string;
      /** The tick box that brings along the people I have no word for. */
      all: (dropped: number) => string;
      replaces: string;
      go: string;
      cancel: string;
    };
  };
  edit: {
    intro: string;
    orderHint: string;
    age: (who: string) => string;
    ages: { e: string; y: string };
    nicknameMine: string;
    nicknameTheirs: string;
    nicknameHint: string;
    addMine: string;
    addTheirs: string;
    rels: Record<'f' | 'm' | 'eb' | 'yb' | 'ez' | 'yz' | 's' | 'd' | 'sp', string>;
    remove: string;
    removed: [string, string];
    undo: string;
    reset: string;
    resetConfirm: string;
  };
  close: string;
  map: { zoomIn: string; zoomOut: string; fit: string; findMe: string; hint: string; foldAll: string; unfoldAll: string; fold: string; unfold: string; foldUp: string; unfoldUp: string; within: string[]; withinHint: string };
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
  ranked: (plain: string) => string;
  confidence: Record<'high' | 'medium' | 'low', string>;
  unchecked: string;
  sourceCount: (n: number) => string;
  footerShort: string;
  settings: string;
  calc: { links: [Link, string][]; undo: string; notDrawn: string; add: string; onChart: string; age: (age: 'e' | 'y', spouse: boolean) => string };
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
  'zh-tw': {
    packId: 'zh-TW',
    switchLabel: '繁體中文',
    title: '叫人 Which Uncle?',
    compare: '對照',
    noCompare: '不對照',
    packNames: { 'zh-TW': '台灣華語', 'zh-CN': '大陸普通話', 'en-US': '美式英語', 'ja-JP': '日語', 'ko-KR': '韓語' },
    explain: '深色那格是「我」。點任何一格，看我怎麼叫對方、對方怎麼叫我。',
    tryWord: 'uncle',
    tryShort: '試試 uncle',
    tryUncle: ['英文一個 uncle，華語有五種叫法：', '搜尋 uncle', ' 看看。'],
    close: '關閉',
    sides: { paternal: '爸爸那邊', maternal: '媽媽那邊', spouse: '另一半那邊', self: '我這一家', other: '其他姻親' },
    viewAs: '換成這個人的角度看',
    viewing: ['現在是「', '」的角度'],
    viewBack: '換回來',
    modes: { chart: '標準圖', mine: '我的家族' },
    account: {
      why: '登入後可以存到雲端、分享給家人',
      checking: '正在確認登入狀態…',
      signIn: '登入',
      signOut: '登出',
      share: '複製分享連結',
      copied: '已複製連結',
      sync: { saving: '儲存中…', saved: '已儲存', error: '沒存成功' },
      signInTitle: '登入',
      createTitle: '建立帳號',
      lead: '用電子郵件和密碼登入，家族圖會存在雲端，換裝置也看得到。',
      email: '電子郵件',
      password: '密碼',
      passwordHint: '至少 8 個字元。',
      signInSubmit: '登入',
      createSubmit: '建立帳號',
      busy: '請稍候…',
      haveAccount: '已經有帳號？',
      noAccount: '還沒有帳號？',
      codeLead: '輸入電子郵件，我們會寄一組驗證碼給你，不用設密碼。第一次使用會自動建立帳號。家族圖會存在雲端，換裝置也看得到。',
      sendCode: '寄驗證碼給我',
      codeSent: (email) => `驗證碼已經寄到 ${email}，請看信箱（也看一下垃圾信匣）。`,
      code: '驗證碼',
      codeSubmit: '登入',
      resend: '重新寄送',
      otherEmail: '換一個電子郵件',
      usePassword: '改用密碼登入',
      useCode: '改用驗證碼登入（不用密碼）',
      problems: {
        wrongCode: '驗證碼不對或已經過期，請再試一次或重新寄送。',
        tooMany: '試太多次了，請等一分鐘再試。',
        wrongPassword: '電子郵件或密碼不對。',
        exists: '這個電子郵件已經有帳號了，請改用登入。',
        shortPassword: '密碼太短，至少要 8 個字元。',
        badEmail: '電子郵件格式不對。',
        offline: '連不上伺服器，請稍後再試。',
        other: '沒有成功，請再試一次。',
      },
      useCloud: '這個帳號在雲端已經有一份家族圖。\n\n按「確定」：改用雲端那一份（這台裝置上目前的會被取代）。\n按「取消」：保留這台裝置上的，並覆蓋雲端那一份。',
      sharedBanner: '這是家人分享的家族圖，只能看不能改。',
      sharedMine: '建立我自己的',
      sharedChart: '看標準圖',
      sharedLoading: '正在打開家人分享的家族圖…',
      sharedMissing: '這個分享連結已經失效，或是網址不完整。',
      sharedIntro: '點圖上的你自己，再按「換成這個人的角度看」，就能看到你該怎麼叫每個人。',
      copy: {
        button: '複製成我的家族',
        title: '複製成我的家族',
        body: (kept) => `會以你現在選的這個人當作「我」，另外帶過去 ${kept} 個人，暱稱也一起帶著。複製之後是你自己的一份，可以改暱稱、加人或拿掉人；原本分享給你的那份不會被動到，之後也不會互相同步。`,
        all: (dropped) => `也帶上另外 ${dropped} 位和我沒有稱呼關係的人（例如姊夫的爸媽）`,
        replaces: '這台裝置上已經有一份「我的家族」，複製後會被取代。',
        go: '複製',
        cancel: '取消',
      },
    },
    edit: {
      age: (who) => `和${who}比`,
      ages: { e: '比較大', y: '比較小' },
      orderHint: '哥哥、姊姊會排在這個人的前一個，弟弟、妹妹排在後一個。有兩個以上時會依排行叫大伯、二伯。',
      intro: '這是你自己的家族圖，從「我」開始。點任何一格，加上他的爸媽、兄弟姊妹、另一半或小孩，稱謂會自動算好。',
      nicknameMine: '我的暱稱',
      nicknameTheirs: '這個人的暱稱',
      nicknameHint: '例如 大舅、阿明叔',
      addMine: '加上我的家人：',
      addTheirs: '加上這個人的家人：',
      rels: { f: '爸爸', m: '媽媽', eb: '哥哥', yb: '弟弟', ez: '姊姊', yz: '妹妹', s: '兒子', d: '女兒', sp: '另一半' },
      remove: '拿掉這個人',
      removed: ['已拿掉「', '」'],
      undo: '放回來',
      reset: '清空重來',
      resetConfirm: '加上的人和暱稱都會清掉，只留下「我」。確定嗎？',
    },
    map: { zoomIn: '放大', zoomOut: '縮小', fit: '全覽', findMe: '回到我', hint: '拖曳可平移，滾輪或雙指可縮放', foldAll: '全部收合', unfoldAll: '全部展開', fold: '收合這一家的子孫', unfold: '展開這一家的子孫', foldUp: '收合這個人的長輩和那一邊的親戚', unfoldUp: '展開這個人的長輩和那一邊的親戚', within: ['一等親', '二等親'], withinHint: '只留下這個親等以內的親戚，其他分支收合起來' },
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
    ranked: (plain) => `依排行稱呼，關係是「${plain}」。排行是同性別的兄弟或姊妹一起排，各家習慣可能不同。`,
    confidence: { high: '可信度高', medium: '可信度中', low: '可信度低' },
    unchecked: '尚未查證',
    sourceCount: (n) => `，${n} 個來源`,
    footerShort: '稱謂由 AI 依公開來源整理，未經語言學者審閱。',
    settings: '設定',
    calc: { links: [['f', '爸爸'], ['m', '媽媽'], ['sp', '另一半'], ['eb', '哥哥'], ['yb', '弟弟'], ['ez', '姊姊'], ['yz', '妹妹'], ['s', '兒子'], ['d', '女兒']], undo: '上一步', notDrawn: '圖上沒有畫這個人，稱呼是算出來的。', add: '加進我的家族', onChart: '圖上的這個人', age: (age, spouse) => `${spouse ? '比另一半' : '比我'}${age === 'e' ? '大' : '小'}` },
    search: { placeholder: '搜尋稱呼，或 爸爸的哥哥的兒子', short: '搜尋，或 老婆的爸爸', label: '搜尋稱呼', none: '找不到這個稱呼。可以用下面的按鈕把關係一段一段接起來。', clear: '清除' },
    about: {
      open: '關於與資料來源',
      title: '關於「叫人 Which Uncle?」',
      sections: [
        {
          h: '這是什麼',
          p: [
            '長輩說「叫舅舅」，你叫了，但舅舅到底是你的誰？這張圖把每個稱呼放回家族裡的位置：以「我」為中心，往上四代、往下四代，加上另一半的家人。每一格是一個親屬位置，寫著我怎麼稱呼站在那裡的人，點下去就看得到是哪一條關係。',
            '英文的 uncle 一個字，台灣華語要分成伯父、叔叔、舅舅、姑丈、姨丈五種。切換語言或打開「對照」，同一張圖上就會並排兩種叫法，看得出兩套稱謂系統怎麼切分同一個家。另一半來自別的文化，或是正在學另一種語言的時候，特別用得上。',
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
            '稱謂由 AI 依公開來源逐條查對後整理：華語以教育部的辭典和附錄的親屬稱呼表為主，日語和韓語以各自的辭典和官方用語指引為主，再用維基百科、Wiktionary 等交叉比對。沒有經過語言學者審閱，可能有錯。',
            '來源之間說法不一的稱呼會標為「可信度低」，並在備註說明、列出其他說法；查不到確立稱呼的關係不會硬湊一個詞，而是直接寫出關係。',
          ],
        },
        {
          h: '收錄範圍與限制',
          list: [
            '三等親以內完整收錄；四等親只收常見的一部分。',
            '目前收錄台灣華語、大陸普通話、美式英語、日語和韓語。台語、客語、原住民族語的稱謂各有系統，尚未收錄；華語口語中常見、源自台語的叫法（阿公、阿嬤、阿祖、丈公）列在「當面叫」或「也可以叫」。',
            '辭典標為北方或中國大陸用法的詞（姥姥、大爺、嬸子等）沒有收。',
            '實際叫法因家庭和地區而異，常常還會加上排行（大伯、二舅、小阿姨）。圖上是通行的說法，不是唯一正確的說法。',
            '繼親、收養、同父異母等關係尚未收錄。',
          ],
        },
        {
          h: '造訪統計',
          p: ['本站使用 Google Analytics 統計造訪人次和瀏覽的頁面，用來了解網站怎麼被使用。家人分享的家族圖頁面不納入統計。'],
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
    packNames: { 'zh-TW': 'Taiwanese Mandarin', 'zh-CN': 'Mainland Mandarin', 'en-US': 'American English', 'ja-JP': 'Japanese', 'ko-KR': 'Korean' },
    explain: 'The dark box is me. Tap any box to see what I call them and what they call me.',
    tryWord: 'uncle',
    tryShort: 'Try “uncle”',
    tryUncle: ['One English word, five in Mandarin: ', 'search “uncle”', '.'],
    close: 'Close',
    sides: { paternal: 'Father’s side', maternal: 'Mother’s side', spouse: 'Spouse’s side', self: 'My own family', other: 'Other in-laws' },
    viewAs: 'See the family as this person',
    viewing: ['Seeing it as the ', ''],
    viewBack: 'Switch back',
    modes: { chart: 'Standard chart', mine: 'My family' },
    account: {
      why: 'Sign in to save it online and share it with family',
      checking: 'Checking whether you are signed in…',
      signIn: 'Sign in',
      signOut: 'Sign out',
      share: 'Copy share link',
      copied: 'Link copied',
      sync: { saving: 'Saving…', saved: 'Saved', error: 'Not saved' },
      signInTitle: 'Sign in',
      createTitle: 'Create an account',
      lead: 'Sign in with an email address and a password. Your family chart is kept online, so you can open it on another device.',
      email: 'Email',
      password: 'Password',
      passwordHint: 'At least 8 characters.',
      signInSubmit: 'Sign in',
      createSubmit: 'Create account',
      busy: 'One moment…',
      haveAccount: 'Already have an account?',
      noAccount: 'No account yet?',
      codeLead: 'Enter your email and we will send you a code: no password to set. The first time, this makes your account. Your family chart is kept online, so you can open it on another device.',
      sendCode: 'Email me a code',
      codeSent: (email) => `A code is on its way to ${email}. Check your inbox, and the spam folder.`,
      code: 'Code',
      codeSubmit: 'Sign in',
      resend: 'Send again',
      otherEmail: 'Use another email',
      usePassword: 'Use a password instead',
      useCode: 'Use an emailed code instead (no password)',
      problems: {
        wrongCode: 'That code is not right or has expired. Try again or send a new one.',
        tooMany: 'Too many tries. Wait a minute and try again.',
        wrongPassword: 'The email or password is not right.',
        exists: 'That email already has an account. Sign in instead.',
        shortPassword: 'The password is too short: at least 8 characters.',
        badEmail: 'That does not look like an email address.',
        offline: 'Cannot reach the server. Try again in a moment.',
        other: 'That did not work. Please try again.',
      },
      useCloud: 'This account already has a family chart online.\n\nOK: use the online one (it replaces what is on this device).\nCancel: keep what is on this device and overwrite the online one.',
      sharedBanner: 'A family chart shared with you. You can look, not change it.',
      sharedMine: 'Make my own',
      sharedChart: 'Standard chart',
      sharedLoading: 'Opening the family chart shared with you…',
      sharedMissing: 'This share link no longer works, or the address is incomplete.',
      sharedIntro: 'Tap yourself on the chart, then “See the family as this person”, to see what you call everyone.',
      copy: {
        button: 'Copy as my family',
        title: 'Copy as my family',
        body: (kept) => `The person you are looking as becomes “me”, and ${kept} ${kept === 1 ? 'other person comes' : 'others come'} along with their nicknames. The copy is yours: rename, add or remove people as you like. The family shared with you is not changed, and the two will not stay in step afterwards.`,
        all: (dropped) => `Also bring the ${dropped} ${dropped === 1 ? 'person' : 'people'} I have no term for (a sister’s husband’s parents, say)`,
        replaces: 'This device already has a family of your own. Copying replaces it.',
        go: 'Copy',
        cancel: 'Cancel',
      },
    },
    edit: {
      age: (who) => `Than ${who === 'me' ? 'me' : `my ${who}`}`,
      ages: { e: 'Older', y: 'Younger' },
      orderHint: 'An older brother or sister is placed just before this person, a younger one just after.',
      intro: 'This is your own family chart, starting from me. Tap any box to add that person’s parents, brothers and sisters, spouse or children; the terms work themselves out.',
      nicknameMine: 'My nickname',
      nicknameTheirs: 'This person’s nickname',
      nicknameHint: 'e.g. Uncle Bob',
      addMine: 'Add my family:',
      addTheirs: 'Add this person’s family:',
      rels: { f: 'father', m: 'mother', eb: 'older brother', yb: 'younger brother', ez: 'older sister', yz: 'younger sister', s: 'son', d: 'daughter', sp: 'spouse' },
      remove: 'Remove this person',
      removed: ['Removed “', '”'],
      undo: 'Put back',
      reset: 'Start over',
      resetConfirm: 'Everyone you added and all nicknames will be cleared, leaving just me. Start over?',
    },
    map: { zoomIn: 'Zoom in', zoomOut: 'Zoom out', fit: 'Fit all', findMe: 'Back to me', hint: 'Drag to pan, scroll or pinch to zoom', foldAll: 'Fold all', unfoldAll: 'Unfold all', fold: 'Fold this branch', unfold: 'Unfold this branch', foldUp: 'Fold this person’s elders and their side of the family', unfoldUp: 'Unfold this person’s elders and their side of the family', within: ['1st degree', '2nd degree'], withinHint: 'Keep relatives within this many steps (parent or child is one, brother or sister two) and fold the rest' },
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
    ranked: (plain) => `Named by birth order; the relationship is ${plain}. Brothers are counted with brothers and sisters with sisters; families differ.`,
    confidence: { high: 'High confidence', medium: 'Medium confidence', low: 'Low confidence' },
    unchecked: 'Not yet source-checked',
    sourceCount: (n) => `, ${n} source${n === 1 ? '' : 's'}`,
    footerShort: 'Terms compiled by AI from public sources; not reviewed by a linguist.',
    settings: 'Settings',
    calc: { links: [['f', 'father'], ['m', 'mother'], ['sp', 'spouse'], ['b', 'brother'], ['z', 'sister'], ['s', 'son'], ['d', 'daughter']], undo: 'Back one', notDrawn: 'Not drawn on the chart: the term is worked out. ', add: 'Add to my family', onChart: 'On the chart', age: (age, spouse) => `${age === 'e' ? 'older' : 'younger'} than ${spouse ? 'my spouse' : 'me'}` },
    search: { placeholder: 'Search a term, or wife’s father', short: 'Search, or wife’s father', label: 'Search a term', none: 'Nothing by that name. Use the buttons to say the relationship a step at a time.', clear: 'Clear' },
    about: {
      open: 'About and sources',
      title: 'About Which Uncle? 叫人',
      sections: [
        {
          h: 'What this is',
          p: [
            'You are told “say hello to your uncle”, and you do. But which uncle is he: your mother’s brother, or the man your father’s sister married? This chart puts every term back where it belongs in the family. It is centred on me: four generations up, four down, plus my spouse’s family. Each box is a position in a family and shows what I call the person in it; tap it to see the relationship behind the word.',
            'English has one word, uncle, where Taiwanese Mandarin needs five: 伯父, 叔叔, 舅舅, 姑丈, 姨丈. Switch language or turn on “Compare with” and each box shows both languages’ terms on the same chart, so you can see how the two systems carve up the same family. It helps most when your partner’s family speaks another language, or when you are learning one.',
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
            'The terms were compiled by AI, checked entry by entry against public sources: Taiwan Ministry of Education dictionaries and their kinship tables for Mandarin, the American Heritage Dictionary and genealogical references for English, dictionaries and official usage guides for Japanese and Korean, cross-checked with Wikipedia and Wiktionary. No linguist has reviewed them, and there may be mistakes.',
            'Where sources disagree, the term is marked low confidence, the note says so, and the alternatives are listed. Where no established term was found, the relationship is spelled out rather than given an invented word.',
          ],
        },
        {
          h: 'Coverage and limits',
          list: [
            'Relatives up to the third degree are complete; the fourth degree is partly covered.',
            'Taiwanese Mandarin, Mainland Mandarin, American English, Japanese and Korean so far. Taiwanese Hokkien, Hakka and Indigenous languages have systems of their own and are not included yet.',
            'Mandarin forms that dictionaries label as northern or mainland usage are left out.',
            'Real families vary, and Mandarin speakers often add birth order (大伯, 二舅). The chart shows common usage, not the only correct one.',
            'Step-, adoptive and half relations are not covered yet.',
          ],
        },
        {
          h: 'Visit statistics',
          p: ['This site uses Google Analytics to count visits and the pages viewed, to see how the site is used. Pages opened from a family’s share link are not counted.'],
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
  'zh-cn': zhCN,
  ja,
  ko,
};
