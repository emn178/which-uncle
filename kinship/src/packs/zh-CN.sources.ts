// Where each 普通话 (Mainland China) term comes from. The rules in zh-CN.ts cite these
// keys; see research/kin-terms-zh-cn.md for what each source says, where they disagree,
// and how each was opened. Same shapes as sources.ts so the three tables below can be
// merged into SOURCES, DICTIONARIES and PREFIXES there. Keys collide with nothing in
// sources.ts, ja-JP.sources.ts or ko-KR.sources.ts: CN1–CN8 are whole sources, and
// ZD: / ZW: / ZS: are dictionaries cited entry by entry ("ZD:姥姥").

export interface ZhCnSource {
  title: string;
  url: string;
}

const zhwiki = (page: string): ZhCnSource => ({
  title: `维基百科：${page}`,
  url: `https://zh.wikipedia.org/wiki/${encodeURIComponent(page)}`,
});

/** Whole sources, cited by a plain key. */
export const ZH_CN_SOURCES: Record<string, ZhCnSource> = {
  // 第1045条（近亲属）、第1072条（继父母、继子女）、第1074条、第1127条、第1129条（公婆、岳父母）
  CN1: { title: '《中华人民共和国民法典》（最高人民法院网站全文）', url: 'https://www.court.gov.cn/zixun/xiangqing/233181.html' },
  CN2: { title: 'BBC News 中文 2018-06-22：出版社改教材引发“外婆”与“姥姥”的南北之争', url: 'https://www.bbc.com/zhongwen/simp/chinese-news-44573959' },
  CN3: zhwiki('汉语亲属系统'),
  CN4: zhwiki('祖父母'),
  CN5: zhwiki('长辈'),
  CN6: zhwiki('平辈'),
  CN7: { title: 'Wikipedia: Chinese kinship', url: 'https://en.wikipedia.org/wiki/Chinese_kinship' },
  CN8: { title: 'relationship.js（MIT，含“北方”称呼表），仅作交叉核对', url: 'https://github.com/mumuy/relationship' },
};

/** Dictionaries cited entry by entry ("ZD:姥姥"), for listing them as a whole. */
export const ZH_CN_DICTIONARIES: Record<string, ZhCnSource> = {
  ZD: { title: '汉典（zdic.net）词语解释', url: 'https://www.zdic.net/' },
  ZW: { title: 'Wiktionary', url: 'https://en.wiktionary.org/' },
  ZS: { title: 'Wiktionary: Chinese dialectal synonyms tables', url: 'https://en.wiktionary.org/wiki/Module:dialect_synonyms' },
};

/** How a per-entry key such as "ZD:姥姥" becomes a title and a URL. */
export const ZH_CN_PREFIXES: Record<string, (word: string) => ZhCnSource> = {
  // 汉典: the simplified-character entry page; the 词语解释 section is the one cited.
  ZD: (w) => ({ title: `汉典：${w}`, url: `https://www.zdic.net/hans/${encodeURIComponent(w)}` }),
  // en.wiktionary.org: the simplified page, which points to the traditional headword where the two differ.
  ZW: (w) => ({ title: `Wiktionary: ${w}`, url: `https://en.wiktionary.org/wiki/${encodeURIComponent(w)}` }),
  // en.wiktionary.org dialectal synonyms table, one per concept, with what each city says. Keyed by the table's own (traditional) title.
  ZS: (w) => ({ title: `Wiktionary dialectal synonyms: ${w}`, url: `https://en.wiktionary.org/wiki/Module:dialect_synonyms/zh/${encodeURIComponent(w)}` }),
};

// Every entry that was actually opened and had the section cited, per dictionary.
// A key outside these lists does not resolve, so a rule cannot cite an entry nobody read.
const ENTRIES: Record<string, string> = {
  ZD:
    '一担挑 丈人 丈夫 丈母 丈母娘 亲家 亲家公 亲家母 伯伯 伯公 伯婆 伯母 伯父 伯祖 伯祖母 侄 侄儿 侄外孙 侄女 侄女婿 侄妇 ' +
    '侄媳妇 侄子 侄孙 侄孙女 儿媳 儿媳妇 儿媳妇儿 儿子 先生 公公 公爹 内侄 内侄女 内兄 内弟 叔伯 叔公 叔叔 叔婆 叔母 叔父 ' +
    '叔祖 叔祖母 后妈 后娘 后爹 哥哥 堂兄弟 堂姨 堂舅 外公 外婆 外孙 外孙女 外孙子 外甥 外甥女 外祖 外祖母 外祖父 大伯 ' +
    '大伯子 大妈 大姑 大姑子 大姨 大姨子 大娘 大嫂 大爷 大舅 大舅子 太公 太太 太婆 太爷 女儿 女婿 奶奶 妈妈 妗子 妯娌 妹夫 ' +
    '妹妹 妹婿 妻子 妻弟 姐丈 姐夫 姐姐 姑丈 姑公 姑夫 姑奶奶 姑妈 姑姑 姑姥姥 姑婆 姑母 姑父 姑爷 姑爷爷 姑表 姥姥 姥娘 ' +
    '姥爷 姨 姨丈 姨夫 姨奶奶 姨妈 姨妹 姨姐 姨姥姥 姨娘 姨婆 姨母 姨父 姨表 娘 婆婆 婆母 婶婆 婶婶 婶子 婶母 媳妇 媳妇儿 ' +
    '嫂嫂 嫂子 孙女 孙女婿 孙媳妇 孙子 家公 小叔 小叔子 小姑 小姑子 小姨 小姨子 小舅子 岳丈 岳母 岳父 弟妇 弟妹 弟媳 弟媳妇 ' +
    '弟弟 挑担 曾孙 曾孙女 曾祖 曾祖母 曾祖父 母亲 爱人 父亲 爷爷 爸爸 爹 玄孙 甥 甥女 祖姑 祖母 祖父 继子 继母 继父 ' +
    '老丈人 老伴 老公 老公公 老奶奶 老婆 老爷 老爷爷 舅公 舅妈 舅嫂 舅母 舅父 舅爷 舅祖 舅舅 表伯 表侄 表侄女 表兄 表兄弟 ' +
    '表叔 表哥 表妹 表姐 表弟 表甥 表舅 襟兄 连桥 连襟 重孙 重孙女 闺女 阿姨 高祖 高祖母 高祖父',
  ZW:
    '爸爸 妈妈 父亲 母亲 爷爷 奶奶 祖父 祖母 姥姥 姥爷 外公 外婆 外祖父 外祖母 老爷 曾祖父 曾祖母 曾祖 太爷爷 老爷爷 老奶奶 ' +
    '太爷 太公 太婆 高祖 高祖父 高祖母 儿子 女儿 孙子 孙女 外孙 外孙女 外孙子 曾孙 曾孙女 重孙 重孙子 重孙女 玄孙 孙媳妇 ' +
    '孙女婿 哥哥 弟弟 姐姐 妹妹 嫂子 嫂嫂 大嫂 弟妹 弟媳 弟媳妇 弟妇 姐夫 妹夫 姐丈 妹婿 侄子 侄儿 侄女 外甥 外甥女 侄媳妇 ' +
    '侄女婿 侄婿 外甥媳妇 外甥女婿 侄孙 侄孙女 伯父 伯伯 大伯 大爷 叔叔 叔父 伯母 大娘 大妈 婶婶 婶子 婶母 婶儿 叔母 姑姑 ' +
    '姑妈 姑母 姑父 姑夫 姑丈 舅舅 舅父 舅妈 舅母 妗子 阿姨 姨 姨妈 姨母 姨父 姨夫 姨丈 堂哥 堂兄 堂弟 堂姐 堂妹 堂嫂 ' +
    '堂兄弟 堂姐妹 叔伯 表哥 表兄 表弟 表姐 表妹 表嫂 表兄弟 姑表 姨表 表侄 表侄女 伯公 叔公 伯祖 叔祖 伯祖父 叔祖父 伯祖母 ' +
    '叔祖母 伯婆 叔婆 婶婆 姑婆 姑奶奶 姑爷爷 舅公 舅爷 舅奶奶 舅婆 姨婆 姨奶奶 姨姥姥 姨公 姑姥姥 堂伯 堂叔 堂姑 表叔 堂舅 ' +
    '堂姨 丈夫 妻子 爱人 老公 老婆 先生 太太 公公 婆婆 岳父 岳母 丈人 老丈人 丈母娘 丈母 大伯子 小叔子 大姑子 小姑子 大舅子 ' +
    '小舅子 大姨子 小姨子 内兄 内弟 妯娌 连襟 襟兄 襟弟 舅嫂 内侄 儿媳 儿媳妇 媳妇 女婿 姑爷 亲家 亲家公 亲家母 继母 继父 ' +
    '后妈 后爸 后爹 继子 继女 小叔 小姑 大姑 大舅 表姐夫 堂姐夫 堂妹夫 妗母 姨姐 姨妹 大姨 小姨 姥姥家 老姥爷 外甥孙 甥女 ' +
    '甥 侄 儿媳妇儿 老伴 婆母 公爹 媳妇儿',
  ZS:
    '兒子 女兒 外祖母 女婿 外祖父 公公 妹妹 哥哥 妻子 外孫 外甥 外孫女 外甥女 姑姑 姑父 伯母 丈夫 伯父 姐姐 堂兄 叔父 姐夫 ' +
    '妹夫 大舅子 堂姐 堂妹 堂弟 大伯子 堂兄弟 妯娌 姑奶奶 姑婆 叔祖 伯祖 伯公 大姑子 大姨子 叔祖母 伯祖母 姑爺爺 祖母 婆婆 ' +
    '媽媽 媳婦 弟弟 祖父 爸爸 孫子 孫女 曾孫 舅母 姨母 姪子 曾祖母 曾祖父 弟婦 繼母 繼父 岳父 岳母 小舅子 嬸母 姨丈 小叔子 ' +
    '嫂子 姪女 小姨子 玄孫 姪女婿 小姨 孫媳婦 孫女婿 姪孫 姪媳婦 姪孫女 小叔 小姑 小姑子 姨婆 曾孫女 舅父 表哥 表嫂 表姐 ' +
    '表妹 表弟 親家公 親家母 連襟 高祖父 高祖母',
};

const OPENED: Record<string, Set<string>> = Object.fromEntries(
  Object.entries(ENTRIES).map(([prefix, words]) => [prefix, new Set(words.split(' '))]),
);

/** Resolves a key such as "CN1" or "ZD:姥姥"; undefined when the key is unknown or the entry was never opened. */
export function resolveZhCnSource(key: string): ZhCnSource | undefined {
  if (Object.hasOwn(ZH_CN_SOURCES, key)) return ZH_CN_SOURCES[key];
  const at = key.indexOf(':');
  if (at < 0) return undefined;
  const prefix = key.slice(0, at);
  const word = key.slice(at + 1);
  if (!Object.hasOwn(ZH_CN_PREFIXES, prefix) || !OPENED[prefix]?.has(word)) return undefined;
  return ZH_CN_PREFIXES[prefix](word);
}
