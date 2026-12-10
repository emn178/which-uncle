// Where each 日本語 term comes from. The rules in ja-JP.ts cite these keys; see
// research/kin-terms-ja.md for what each source says, where they disagree, and how
// each was opened. Same shape as SOURCES in ../sources.ts, with keys that do not
// collide with it: J1–J13 are whole sources, and JD: / JN: / JW: / JJ: are
// dictionaries cited entry by entry ("JD:伯父").

interface Source {
  title: string;
  url: string;
}

const wikipedia = (page: string): Source => ({
  title: `ウィキペディア：${page}`,
  url: `https://ja.wikipedia.org/wiki/${encodeURIComponent(page)}`,
});

/** Whole sources. */
const WHOLE: Record<string, Source> = {
  J1: {
    title: '文化審議会答申「敬語の指針」（2007年）第3章【22】自分の家族の呼び方',
    url: 'https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/pdf/keigo_tosin.pdf',
  },
  J2: wikipedia('続柄'),
  J3: wikipedia('おじ'),
  J4: wikipedia('おば'),
  J5: wikipedia('いとこ'),
  J6: wikipedia('はとこ'),
  J7: wikipedia('義兄弟姉妹'),
  J8: wikipedia('義親'),
  J9: wikipedia('配偶者'),
  J10: wikipedia('甥'),
  J11: wikipedia('姪'),
  J12: wikipedia('兄弟姉妹'),
  J13: wikipedia('兄'),
};

/** Dictionaries cited entry by entry, for listing them as a whole (same role as DICTIONARIES in ../sources.ts). */
export const JA_DICTIONARIES: Record<string, Source> = {
  JD: { title: 'デジタル大辞泉（Weblio 辞書）', url: 'https://www.weblio.jp/' },
  JN: { title: '精選版 日本国語大辞典（コトバンク）', url: 'https://kotobank.jp/' },
  JW: { title: 'ウィクショナリー日本語版', url: 'https://ja.wiktionary.org/' },
  JJ: { title: '実用日本語表現辞典（Weblio 辞書）', url: 'https://www.weblio.jp/' },
};

/** How an entry key resolves, per dictionary prefix (same role as PREFIXES in ../sources.ts). */
export const JA_PREFIXES: Record<string, (word: string) => Source> = {
  // 小学館 デジタル大辞泉, read on Weblio 辞書
  JD: (w) => ({ title: `デジタル大辞泉：${w}`, url: `https://www.weblio.jp/content/${encodeURIComponent(w)}` }),
  // 小学館 精選版 日本国語大辞典, read on コトバンク
  JN: (w) => ({ title: `精選版 日本国語大辞典：${w}`, url: `https://kotobank.jp/word/${encodeURIComponent(w)}` }),
  // ja.wiktionary.org
  JW: (w) => ({ title: `ウィクショナリー日本語版：${w}`, url: `https://ja.wiktionary.org/wiki/${encodeURIComponent(w)}` }),
  // 実用日本語表現辞典, read on Weblio 辞書
  JJ: (w) => ({ title: `実用日本語表現辞典：${w}`, url: `https://www.weblio.jp/content/${encodeURIComponent(w)}` }),
};

// Every entry that was actually opened, per dictionary. A key outside these lists
// does not resolve, so a rule cannot cite an entry nobody read.
const ENTRIES: Record<string, string> = {
  JD:
    '父 母 お父さん お母さん 祖父 祖母 おじいさん おばあさん 外祖父 外祖母 曽祖父 曽祖母 ひいじいさん ひいばあさん 高祖父 高祖母 ' +
    '息子 娘 孫 孫娘 曽孫 玄孫 嫁 婿 娘婿 女婿 兄 弟 姉 妹 お兄さん お姉さん お兄ちゃん お姉ちゃん 兄嫁 姉婿 妹婿 ' +
    '義兄 義弟 義姉 義妹 甥 姪 甥っ子 姪っ子 又甥 伯父 叔父 伯母 叔母 おじさん おばさん 大伯父 大叔父 大伯母 大叔母 ' +
    'いとこ 従兄 従弟 従姉 従妹 いとこ違い いとこおじ いとこおば いとこおい いとこめい はとこ またいとこ ' +
    '夫 妻 主人 家内 義父 義母 舅 姑 岳父 岳母 小舅 小姑 相婿 相嫁 継父 継母 継子 継娘 連れ子',
  JN: '伯父 叔父 伯母 従兄弟 又従兄弟 又甥 姪孫 従兄弟伯父 義兄 舅 小舅 弟嫁 曽祖父 甥 嫁 婿 玄孫 義父',
  JW:
    '父 母 祖父 祖母 おじいさん おばあさん 曽祖父 曽祖母 息子 娘 孫 曽孫 玄孫 嫁 兄 弟 姉 妹 義兄 義弟 義姉 義妹 ' +
    '甥 姪 伯父 叔父 伯母 叔母 おじ おば おおおじ おおおば いとこ いとこおじ いとこおば はとこ またいとこ 岳父 岳母 女婿',
  JJ: 'おじ 弟嫁',
};

function entries(): Record<string, Source> {
  const out: Record<string, Source> = {};
  for (const [prefix, words] of Object.entries(ENTRIES)) {
    for (const word of words.split(' ')) out[`${prefix}:${word}`] = JA_PREFIXES[prefix](word);
  }
  return out;
}

/** Every key the ja-JP rules may cite: J1 …, and one key per dictionary entry opened (JD:伯父 …). */
export const JA_SOURCES: Record<string, Source> = { ...WHOLE, ...entries() };
