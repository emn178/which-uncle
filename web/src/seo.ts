import type { Lang } from './strings.ts';

/** Where the site lives; every address a search engine should keep points here. */
export const SITE = 'https://which-uncle.amplify.app';

/** The tab title and the line a search result shows, in each language. */
export const SEO: Record<Lang, { title: string; description: string }> = {
  'zh-tw': {
    title: '叫人 Which Uncle?｜親戚稱謂家族圖',
    description: '一張家族圖，每個人身上直接標著你該怎麼叫他。可以查稱呼、用關係一步步算，還能對照中國大陸、英文、日文、韓文的叫法。',
  },
  'zh-cn': {
    title: '叫人 Which Uncle?｜亲戚称呼家族图',
    description: '一张家族图，每个人身上直接标着你该怎么称呼他。可以查称呼、按关系一步步算，还能对照台湾、英语、日语、韩语的叫法。',
  },
  en: {
    title: 'Which Uncle? 叫人 · a family chart that tells you what to call everyone',
    description: 'One family tree, relabelled in each language’s kinship system: Mandarin as spoken in Taiwan and in mainland China, English, Japanese and Korean. See what everyone calls everyone.',
  },
  ja: {
    title: 'Which Uncle? 叫人｜親戚の呼び方がわかる家系図',
    description: '家系図の一人ひとりに、その人をどう呼ぶかを表示します。呼び方や関係から検索でき、中国語（台湾・中国大陸）、英語、韓国語の呼び方とも比べられます。',
  },
  ko: {
    title: 'Which Uncle? 叫人 | 친척 호칭을 알려 주는 가계도',
    description: '가계도의 칸마다 그 사람을 뭐라고 부르는지 보여 줘요. 호칭이나 관계로 검색하고, 중국어(대만·중국 본토), 영어, 일본어 호칭과 비교할 수 있어요.',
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
