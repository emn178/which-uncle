import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import { SEO, SITE } from './src/seo.ts';
import { LANGS, STRINGS } from './src/strings.ts';
import type { Lang } from './src/strings.ts';
import { labelFor, relate, spellOut } from '../kinship/src/engine.ts';
import type { Pack } from '../kinship/src/engine.ts';
import { CHART_ME, chartFamily } from '../kinship/src/chart-family.ts';
import { enUS } from '../kinship/src/packs/en-US.ts';
import { zhTW } from '../kinship/src/packs/zh-TW.ts';
import { zhCN } from '../kinship/src/packs/zh-CN.ts';
import { jaJP } from '../kinship/src/packs/ja-JP.ts';
import { koKR } from '../kinship/src/packs/ko-KR.ts';

const TAGS = { 'zh-tw': 'zh-Hant-TW', 'zh-cn': 'zh-Hans-CN', en: 'en', ja: 'ja', ko: 'ko' } as const;
const HREFLANG = { 'zh-tw': 'zh-Hant', 'zh-cn': 'zh-Hans', en: 'en', ja: 'ja', ko: 'ko' } as const;
const LOCALES = { 'zh-tw': 'zh_TW', 'zh-cn': 'zh_CN', en: 'en_US', ja: 'ja_JP', ko: 'ko_KR' } as const;
const PACKS: Record<string, Pack> = { 'zh-TW': zhTW, 'zh-CN': zhCN, 'en-US': enUS, 'ja-JP': jaJP, 'ko-KR': koKR };
/** Each language under its own name, for the links between the language pages. */
const NAMES: Record<Lang, string> = { 'zh-tw': '台灣華語', 'zh-cn': '普通话', en: 'English', ja: '日本語', ko: '한국어' };
const text = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * What the page says before any script runs: what this is, every term on the standard chart with
 * the relationship it names, and links to the other languages. The app replaces it when it starts;
 * a search engine or a reader without scripts gets the words themselves.
 */
export function staticContent(lang: Lang): string {
  const t = STRINGS[lang];
  const pack = PACKS[t.packId];
  const seen = new Set<string>();
  const terms: string[] = [];
  for (const person of chartFamily.people) {
    if (person.id === CHART_ME) continue;
    const label = labelFor(chartFamily, CHART_ME, person.id, pack);
    if (label.status !== 'exact' && label.status !== 'follow') continue;
    const path = spellOut(pack, relate(chartFamily, CHART_ME, person.id)!, 'M');
    const key = `${label.term}|${path}`;
    if (path === label.term || seen.has(key)) continue;
    seen.add(key);
    terms.push(`<li><b>${text(label.term)}</b>: ${text(path)}</li>`);
  }
  const intro = (t.about.sections[0].p ?? []).map((p) => `<p>${text(p)}</p>`).join('');
  const links = LANGS.map((l) => (l === lang ? `<b>${NAMES[l]}</b>` : `<a href="/${l}/" hreflang="${TAGS[l]}" lang="${TAGS[l]}">${NAMES[l]}</a>`)).join(' · ');
  return (
    `<main style="max-width:44em;margin:0 auto;padding:24px;font:16px/1.7 system-ui,sans-serif;color:#2a241c">` +
    `<h1>${text(SEO[lang].title)}</h1>${intro}<nav>${links}</nav><h2>${text(t.modes.chart)}</h2><ul>${terms.join('')}</ul></main>`
  );
}

/** What kind of thing this page is, for search engines that read structured data. */
const structured = (lang: Lang) =>
  JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Which Uncle? 叫人',
    url: `${SITE}/${lang}/`,
    description: SEO[lang].description,
    inLanguage: TAGS[lang],
    applicationCategory: 'ReferenceApplication',
    operatingSystem: 'Any',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    image: `${SITE}/og.png`,
  }).replace(/</g, '\\u003c');

/** The addresses a search engine should know, each with its versions in the other languages. */
export function sitemap(): string {
  const alternates = LANGS.map((l) => `<xhtml:link rel="alternate" hreflang="${HREFLANG[l]}" href="${SITE}/${l}/"/>`).join('') + `<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/en/"/>`;
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    LANGS.map((l) => `<url><loc>${SITE}/${l}/</loc>${alternates}</url>\n`).join('') +
    `</urlset>\n`
  );
}

const attr = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** The built page with its head rewritten for one language. */
export function pageFor(html: string, lang: keyof typeof TAGS): string {
  const { title, description } = SEO[lang];
  const swap = (pattern: RegExp, value: string) => {
    if (!pattern.test(html)) throw new Error(`index.html has no ${pattern}`);
    html = html.replace(pattern, (_, before, after) => before + value + after);
  };
  swap(/(<html lang=")[^"]*(")/, TAGS[lang]);
  swap(/(<title>)[^<]*(<\/title>)/, attr(title));
  swap(/(<meta name="description" content=")[^"]*(")/, attr(description));
  swap(/(<link rel="canonical" href=")[^"]*(")/, `${SITE}/${lang}/`);
  swap(/(<meta property="og:title" content=")[^"]*(")/, attr(title));
  swap(/(<meta property="og:description" content=")[^"]*(")/, attr(description));
  swap(/(<meta property="og:url" content=")[^"]*(")/, `${SITE}/${lang}/`);
  swap(/(<meta property="og:type" content="website" \/>)()/, `\n    <meta property="og:locale" content="${LOCALES[lang]}" />`);
  html = html.replace('</head>', `  <script type="application/ld+json">${structured(lang)}</script>\n  </head>`);
  swap(/(<div id="root">)[^<]*(<\/div>)/, staticContent(lang));
  return html;
}

/**
 * One page per language, /zh/ /en/ /ja/ /ko/: the same app, with the title, description and
 * preview a search engine or a chat app reads already in that language, before any script runs.
 */
const languagePages = (): Plugin => {
  let out = '';
  return {
    name: 'language-pages',
    apply: 'build',
    configResolved(config) {
      out = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const html = readFileSync(resolve(out, 'index.html'), 'utf8');
      writeFileSync(resolve(out, 'sitemap.xml'), sitemap());
      // The bare address sends each visitor to their own language; what it shows a search engine is the English page.
      writeFileSync(resolve(out, 'index.html'), pageFor(html, 'en'));
      for (const lang of Object.keys(TAGS) as (keyof typeof TAGS)[]) {
        mkdirSync(resolve(out, lang), { recursive: true });
        writeFileSync(resolve(out, lang, 'index.html'), pageFor(html, lang));
      }
      // /zh/ was the address before there were two kinds of Chinese: it still opens, and the app moves it to /zh-tw/.
      mkdirSync(resolve(out, 'zh'), { recursive: true });
      writeFileSync(resolve(out, 'zh', 'index.html'), pageFor(html, 'zh-tw'));
    },
  };
};

// Amplify sets these two for the dev server and for every build. Both are
// safe in browser code; they are inlined here because Vite only exposes
// VITE_-prefixed variables on its own.
const env = (name: string) => JSON.stringify(process.env[name] ?? '');

export default defineConfig({
  plugins: [react(), languagePages()],
  // `aws amplifygen3 local run` passes the port it trusts as PORT.
  server: {
    fs: { allow: ['..'] },
    ...(process.env.PORT ? { port: Number(process.env.PORT), strictPort: true } : {}),
  },
  define: {
    'import.meta.env.AMPLIFY_BACKEND_URL': env('AMPLIFY_BACKEND_URL'),
    'import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY': env('AMPLIFY_BACKEND_PUBLISHABLE_KEY'),
  },
});
