import type { Lang } from './strings.ts';

/** Where the site lives; every address a search engine should keep points here. */
export const SITE = 'https://which-uncle.amplify.app';

/** The tab title and the line a search result shows, in each language. */
export const SEO: Record<Lang, { title: string; description: string }> = {
  'zh-tw': {
    title: '叫人 Which Uncle?｜親戚稱謂家族圖',
    description: '長輩說「叫舅舅」，但舅舅是你的誰？一張家族圖，把每個稱呼放回它的位置，看得見背後是哪一條關係，還能並排對照中國大陸、英文、日文、韓文的叫法。',
  },
  'zh-cn': {
    title: '叫人 Which Uncle?｜亲戚称呼家族图',
    description: '长辈说“叫舅舅”，可舅舅是你的什么人？一张家族图，把每个称呼放回它的位置，看得见背后是哪一条关系，还能并排对照台湾、英语、日语、韩语的叫法。',
  },
  en: {
    title: 'Which Uncle? 叫人 · a family chart that tells you what to call everyone',
    description: 'A family chart that shows the relationship behind every kinship term, and puts two languages side by side: Mandarin as spoken in Taiwan and in mainland China, English, Japanese and Korean.',
  },
  ja: {
    title: 'Which Uncle? 叫人｜親戚の呼び方がわかる家系図',
    description: '親戚の呼び方を家系図の中の位置に戻して、その呼び方がどの関係を指すのかを見せます。中国語（台湾・中国大陸）、英語、韓国語の呼び方を、同じ図の上に並べて比べられます。',
  },
  ko: {
    title: 'Which Uncle? 叫人 | 친척 호칭을 알려 주는 가계도',
    description: '호칭을 가계도의 제자리에 놓아, 그 호칭이 어떤 관계를 가리키는지 보여 줘요. 중국어(대만·중국 본토), 영어, 일본어 호칭을 같은 가계도에서 나란히 비교할 수 있어요.',
  },
};

/** Points the page's head at one language: title, description and the address to keep. */
export function describePage(lang: Lang) {
  const { title, description } = SEO[lang];
  document.title = title;
  const set = (selector: string, attr: string, value: string) => document.head.querySelector(selector)?.setAttribute(attr, value);
  set('meta[name="description"]', 'content', description);
  // The same chart as a woman sees it, or beside another language, is still this page.
  set('link[rel="canonical"]', 'href', `${SITE}/${lang}/`);
}
