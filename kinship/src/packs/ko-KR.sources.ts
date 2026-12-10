// Where each Korean term comes from. The rules in ko-KR.ts cite these keys; see
// research/kin-terms-ko.md for what each source says, where they disagree, and how
// each was opened. Same shapes as sources.ts so the three tables below can be
// merged into SOURCES, DICTIONARIES and PREFIXES there.

export interface KoSource {
  title: string;
  url: string;
}

/** Whole sources, cited by a plain key. */
export const KO_SOURCES: Record<string, KoSource> = {
  K1: { title: '국립국어원 『표준 언어 예절』(2011): 가정에서의 호칭, 지칭', url: 'https://www.korean.go.kr/front/reportData/reportDataView.do?mn_id=207&report_seq=772' },
  K2: { title: '국립국어원 『우리, 뭐라고 부를까요?』(2020)', url: 'https://www.korean.go.kr/front/etcData/etcDataView.do?mn_id=208&etc_seq=648' },
  K3: { title: '위키백과: 계촌법', url: 'https://ko.wikipedia.org/wiki/계촌법' },
  K4: { title: '위키백과: 사촌', url: 'https://ko.wikipedia.org/wiki/사촌' },
  K5: { title: '위키백과: 한국의 근친간 호칭법', url: 'https://ko.wikipedia.org/wiki/한국의_근친간_호칭법' },
};

/** Dictionaries cited entry by entry ("KS:큰아버지"), for listing them as a whole. */
export const KO_DICTIONARIES: Record<string, KoSource> = {
  KS: { title: '국립국어원 《표준국어대사전》', url: 'https://stdict.korean.go.kr/' },
  KU: { title: '국립국어원 《우리말샘》', url: 'https://opendict.korean.go.kr/' },
};

/** How a per-entry key such as "KS:큰아버지" becomes a title and a URL. */
export const KO_PREFIXES: Record<string, (word: string) => KoSource> = {
  // 표준국어대사전: the search page lists the headword with its first sense.
  KS: (w) => ({ title: `《표준국어대사전》: ${w}`, url: `https://stdict.korean.go.kr/search/searchResult.do?pageSize=10&searchKeyword=${encodeURIComponent(w)}` }),
  // 우리말샘: the search page lists every sense of the headword.
  KU: (w) => ({ title: `《우리말샘》: ${w}`, url: `https://opendict.korean.go.kr/search/searchResult?query=${encodeURIComponent(w)}` }),
};

/** Resolves a key such as "K1" or "KS:큰아버지"; undefined when the key is unknown. */
export function resolveKoSource(key: string): KoSource | undefined {
  if (KO_SOURCES[key]) return KO_SOURCES[key];
  const at = key.indexOf(':');
  if (at < 0) return undefined;
  const prefix = key.slice(0, at);
  const make = Object.hasOwn(KO_PREFIXES, prefix) ? KO_PREFIXES[prefix] : undefined;
  const word = key.slice(at + 1);
  return make && word ? make(word) : undefined;
}
