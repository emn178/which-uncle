import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import { SEO, SITE } from './src/seo.ts';

const TAGS = { 'zh-tw': 'zh-Hant-TW', 'zh-cn': 'zh-Hans-CN', en: 'en', ja: 'ja', ko: 'ko' } as const;
const LOCALES = { 'zh-tw': 'zh_TW', 'zh-cn': 'zh_CN', en: 'en_US', ja: 'ja_JP', ko: 'ko_KR' } as const;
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
