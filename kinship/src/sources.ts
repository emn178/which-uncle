// Where each term comes from. Rules cite these keys; see research/kin-terms-research.md
// for what each source says, the disagreements between them, and how each was opened.

import { JA_DICTIONARIES, JA_SOURCES } from './packs/ja-JP.sources.ts';
import { KO_DICTIONARIES, KO_PREFIXES, KO_SOURCES } from './packs/ko-KR.sources.ts';
import { ZH_CN_DICTIONARIES, ZH_CN_PREFIXES, ZH_CN_SOURCES } from './packs/zh-CN.sources.ts';

export interface Source {
  title: string;
  url: string;
}

export const SOURCES: Record<string, Source> = {
  T1: { title: '教育部《重編國語辭典修訂本》附錄：親朋稱呼表', url: 'https://dict.revised.moe.edu.tw/appendix.jsp?ver=0&ID=12' },
  T2: { title: '教育部《重編國語辭典修訂本》附錄：親屬關係簡表', url: 'https://dict.revised.moe.edu.tw/appendix.jsp?ver=5&ID=15&ID2=8222' },
  T3: { title: '教育部《重編國語辭典修訂本》附錄：親屬關係圖', url: 'https://dict.revised.moe.edu.tw/appendix.jsp?ver=5&ID=15&ID2=8223' },
  T4: { title: '教育部《臺灣台語常用詞辭典》附錄：親屬關係表', url: 'https://sutian.moe.edu.tw/zh-hant/huliok/tshinsiokkuanhe/' },
  T5: { title: '民法 第967–971條', url: 'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=B0000001&flno=967' },
  W1: { title: '維基百科：漢語親屬系統', url: 'https://zh.wikipedia.org/wiki/漢語親屬系統' },
  W2: { title: '維基百科：長輩', url: 'https://zh.wikipedia.org/wiki/長輩' },
  W3: { title: '維基百科：平輩', url: 'https://zh.wikipedia.org/wiki/平輩' },
  W4: { title: 'Wikipedia: Chinese kinship', url: 'https://en.wikipedia.org/wiki/Chinese_kinship' },
  J: { title: 'relationship.js (MIT), cross-check only', url: 'https://github.com/mumuy/relationship' },
  NT: { title: 'Newtalk 2022-02-16：教育部辭典外公外婆釋義修訂', url: 'https://newtalk.tw/news/view/2022-02-16/710775' },

  E1: { title: 'American Heritage Dictionary, 5th ed.', url: 'https://www.ahdictionary.com/' },
  E3: { title: 'National Genealogical Society: Family Relationship Chart', url: 'https://www.ngsgenealogy.org/ngs-family-relationship-chart-final' },
  E4: { title: 'FamilySearch: Cousin Chart', url: 'https://www.familysearch.org/en/blog/cousin-chart' },
  E5: { title: 'New York State Unified Court System law library FAQ (quoting Black’s Law Dictionary)', url: 'https://askalawlibrarian.nycourts.gov/legalresearch/faq/420088' },
  E6: { title: 'Family Tree Magazine: Grand, Not Great', url: 'https://familytreemagazine.com/general-genealogy/aunts-and-uncles-grand-not-great/' },
  E7: { title: 'The Legal Genealogist: Of greats and grands', url: 'https://www.legalgenealogist.com/2019/02/26/of-greats-and-grands' },
  E8: { title: 'Wikipedia: Cousin', url: 'https://en.wikipedia.org/wiki/Cousin' },
  E9: { title: 'Wikipedia: Sibling-in-law', url: 'https://en.wikipedia.org/wiki/Sibling-in-law' },
  ...JA_SOURCES,
  ...KO_SOURCES,
  ...ZH_CN_SOURCES,
};

/** Dictionaries cited entry by entry ("R:伯父"), for listing them as a whole. */
export const DICTIONARIES: Record<string, Source> = {
  R: { title: '教育部《重編國語辭典修訂本》', url: 'https://dict.revised.moe.edu.tw/' },
  C: { title: '教育部《國語辭典簡編本》', url: 'https://dict.concised.moe.edu.tw/' },
  S: { title: '教育部《臺灣台語常用詞辭典》', url: 'https://sutian.moe.edu.tw/' },
  K: { title: 'Wiktionary', url: 'https://en.wiktionary.org/' },
  E1: { title: 'American Heritage Dictionary, 5th ed.', url: 'https://www.ahdictionary.com/' },
  E10: { title: 'Wiktionary', url: 'https://en.wiktionary.org/' },
  ...JA_DICTIONARIES,
  ...KO_DICTIONARIES,
  ...ZH_CN_DICTIONARIES,
};

/** Everything a set of rules cites: whole sources, and dictionaries with how many entries. */
export function citedSources(keys: Iterable<string>): { source: Source; entries: number }[] {
  const whole = new Map<string, Source>();
  const entries = new Map<string, Set<string>>();
  for (const key of new Set(keys)) {
    const at = key.indexOf(':');
    const dict = at > 0 ? DICTIONARIES[key.slice(0, at)] : undefined;
    if (dict) {
      if (!entries.has(dict.title)) entries.set(dict.title, new Set());
      entries.get(dict.title)!.add(key.slice(at + 1));
      whole.set(dict.title, dict);
    } else if (SOURCES[key]) whole.set(SOURCES[key].title, SOURCES[key]);
  }
  return [...whole.values()].map((source) => ({ source, entries: entries.get(source.title)?.size ?? 0 }));
}

const PREFIXES: Partial<Record<string, (word: string) => Source>> = {
  // 教育部《重編國語辭典修訂本》
  R: (w) => ({ title: `教育部《重編國語辭典修訂本》：${w}`, url: `https://dict.revised.moe.edu.tw/search.jsp?md=1&word=${encodeURIComponent(w)}` }),
  // 教育部《國語辭典簡編本》
  C: (w) => ({ title: `教育部《國語辭典簡編本》：${w}`, url: `https://dict.concised.moe.edu.tw/search.jsp?md=1&word=${encodeURIComponent(w)}` }),
  // 教育部《臺灣台語常用詞辭典》
  S: (w) => ({ title: `教育部《臺灣台語常用詞辭典》：${w}`, url: `https://sutian.moe.edu.tw/zh-hant/tshiau/?lui=tai_su&tsha=${encodeURIComponent(w)}` }),
  // Wiktionary
  K: (w) => ({ title: `Wiktionary: ${w}`, url: `https://en.wiktionary.org/wiki/${encodeURIComponent(w)}` }),
  // American Heritage Dictionary entry
  E1: (w) => ({ title: `American Heritage Dictionary: ${w}`, url: `https://www.ahdictionary.com/word/search.html?q=${encodeURIComponent(w)}` }),
  // Wiktionary (English entries)
  E10: (w) => ({ title: `Wiktionary: ${w}`, url: `https://en.wiktionary.org/wiki/${encodeURIComponent(w)}` }),
  ...KO_PREFIXES,
  ...ZH_CN_PREFIXES,
};

/** Resolves a key such as "T1" or "R:伯父"; undefined when the key is unknown. */
export function resolveSource(key: string): Source | undefined {
  if (SOURCES[key]) return SOURCES[key];
  const at = key.indexOf(':');
  if (at < 0) return undefined;
  const make = PREFIXES[key.slice(0, at)];
  const word = key.slice(at + 1);
  return make && word ? make(word) : undefined;
}
