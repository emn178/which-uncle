# Kinship terms research: Japanese (日本語, standard Japanese)

Compiled 2026-12-10 for `kinship/src/packs/ja-JP.ts`. Every term below is backed by a source that was opened during this research; where sources disagree the disagreement is recorded, not resolved. Nothing is from memory alone. Where a statement rests on general knowledge rather than an opened source, it says so and is listed again in section 10.

No linguist has reviewed this. Section 10 lists what is least certain.

## 0. How to read this file

### Notation
Same as `kin-terms-research.md`: F father, M mother, B brother, Z sister, S son, D daughter, H husband, W wife; P parent, G sibling, C child, E spouse. `e`/`y` before B or Z = elder/younger than the preceding person (FeB = father's elder brother). `e`/`y` before S or D = older/younger than ego.

### Columns
- **term**: the pack's `term`. See decision D1 for what kind of word this is.
- **address**: what you say to the person's face. "name" = `byName: true`.
- **variants / formal**: other forms recorded in the rule.
- **conf**: `high` = two or more independent sources agree, including a dictionary (デジタル大辞泉 or 日本国語大辞典); `medium` = one good source, or sources agree on the relationship but differ on the word or its spelling; `low` = weak. No rule ended up `low`: anything that weak was left out instead (section 9).

### Coverage
74 rules: 60 high, 14 medium, 0 low. On the standard chart (158 positions) 127 are `exact`, 18 `follow`, 1 `self`, and 12 are deliberately left without a term (section 9).

### Source keys

| key | source | how it was opened |
|---|---|---|
| J1 | 文化審議会答申「敬語の指針」(2007), 第3章 第2「ウチ・ソト」【22】(p.43) — https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/pdf/keigo_tosin.pdf | PDF downloaded, text extracted with `pdftotext`, passage read in full |
| J2 | ja.wikipedia「続柄」 — https://ja.wikipedia.org/wiki/続柄 | wikitext (`action=raw`) read in full. No maintenance tags |
| J3 | ja.wikipedia「おじ」 | wikitext. **Tagged 出典の明記 / 独自研究 (2020-10)** |
| J4 | ja.wikipedia「おば」 | wikitext |
| J5 | ja.wikipedia「いとこ」 | wikitext |
| J6 | ja.wikipedia「はとこ」 | wikitext |
| J7 | ja.wikipedia「義兄弟姉妹」 | wikitext. **Tagged 出典の明記 (2013-06)** |
| J8 | ja.wikipedia「義親」 | wikitext (the pages 舅, 姑, 継親 redirect here) |
| J9 | ja.wikipedia「配偶者」, section 呼称 | wikitext |
| J10 | ja.wikipedia「甥」 | wikitext |
| J11 | ja.wikipedia「姪」 | wikitext |
| J12 | ja.wikipedia「兄弟姉妹」, section 義兄弟姉妹 | wikitext. **Tagged 出典の明記** |
| J13 | ja.wikipedia「兄」 | wikitext |
| JD:語 | 小学館『デジタル大辞泉』, entry 語, as shown on Weblio 辞書 — `https://www.weblio.jp/content/語` | page fetched directly; the デジタル大辞泉 block read as text |
| JN:語 | 小学館『精選版 日本国語大辞典』, entry 語, as shown on コトバンク — `https://kotobank.jp/word/語` | **read through a fetch tool that returns a model's transcription of the page, not the raw page** (kotobank refuses plain HTTP clients). Each was asked for verbatim quotes; I could not byte-check them. Where JN and JD were both on the page, the JD quote matched what Weblio shows, which is some evidence the transcription is faithful |
| JW:語 | ja.wiktionary entry 語 — `https://ja.wiktionary.org/wiki/語` | wikitext fetched directly for every cited entry; several also read in Weblio's mirror |
| JJ:語 | 『実用日本語表現辞典』 entry on Weblio 辞書 (a web-only dictionary; weak) | fetched directly |

The four J-wikipedia articles J3, J7, J12 are tagged as under-referenced. They are never the only support for a `high` rule.

Independence: JD and JN are two different dictionaries from the same publisher (小学館). JW and J2–J13 are both Wikimedia projects, and J2 cites デジタル大辞泉 itself in places. So "JD + JW + J2" is weaker than it looks; the really independent pairs are JD or JN on one side and J1 (a government report) or the wiki projects on the other.

Sources tried and not usable:
- NHK放送文化研究所: a web search for NHK guidance on 伯父/叔父 found nothing citable. No NHK source is cited.
- kotobank by plain HTTP: returns an empty 202 (bot check). goo辞書: no response.

---

## 1. Decisions

**D1. What `term` is.** Japanese has two parallel sets: the plain set used when talking *about* one's own relative to an outsider (父, 母, 祖父, 伯父, 兄 — the 「ウチ」 form), and the respectful set used *to* the relative and *about other people's* relatives (お父さん, おじいさん, おじさん, お兄さん). J1 states the rule exactly:

> ふだんは「お父さん・お母さん・おじいさん・おばあさん・伯父（叔父）さん・伯母（叔母）さん・お兄さん・お姉さん」などと話し掛けている相手を、「ウチ扱いの人物」とする場合には、「父・母・祖父・祖母・伯父（叔父）・伯母（叔母）・兄・姉」と言うことになる。

JD:お父さん 補説 says the same (「第三者に対して自分の父親をいう場合、公の場や手紙文などでは…通常「父」を用いる」). So `term` = the plain set, written as it is written on a family chart (kanji), and `address` = the respectful set. J1 adds that among friends 父・母・祖父・祖母 can sound stiff and 父親・母親・おやじ・おふくろ・おじいちゃん・おばあちゃん are used instead; those are in `variants` / `address`.

Consequence to know about: the engine's `everyday()` shows `address[0]`, so the chart's everyday view shows お父さん, おじいちゃん, おじさん … and the kanji distinctions (伯父 vs 叔父) are only visible in the formal/relationship view.

**D2. Kanji vs kana for おじ, おば, いとこ.** These are one word each in speech; the kanji encode elder/younger (and sex, for いとこ). The pack uses the kanji as `term` (伯父/叔父, 伯母/叔母, 従兄/従弟/従姉/従妹), because that distinction is the distinctive thing about Japanese and the engine has the ages. The kana form is always the first `variant`, and the notes say it is what one writes when the age is unknown (JJ:おじ: 「年上・年下に関係なく表したいときには、ひらがなで「おじ」と書けばよい」; J2: 「年齢が不明だったり複数人を総称する場合などは、「伯叔」を使うこともある」). When a birth year is missing the engine returns `伯父 / 叔父` (status `ambiguous`), which is the honest answer. A caller who prefers the kana as the main label can swap `term` and `variants[0]` on these 20 rules without touching anything else.

**D3. 曽 not 曾.** The brief wrote 曾祖父 / 曾孫. JD heads the entries 曽祖父, 曽孫; J2 says 「曽」 replaced 「曾」 as the standard form in the 2010 常用漢字 revision. I did not open the 常用漢字表 itself. `term` uses 曽; 曾 forms are in `variants`.

**D4. No father's-side / mother's-side split.** JW:おじいさん: 「祖父。父方、母方を区別しない。」 All sources define 祖父母, おじ, おば, いとこ, 甥, 姪 for both sides. 外祖父 / 外祖母 (JD: 「母方の祖父。母の父。」) exist as formal words for the mother's parents only; they are recorded as `variants` on MF / MM, not shown. 内孫 / 外孫 likewise are in a note only (JD: they depend on who inherits the house, not simply on son vs daughter, so they cannot be derived from the path).

**D5. In-laws: 義〜 as `term`, the older words as `variants`.** 義父, 義母, 義兄, 義弟, 義姉, 義妹 are in both dictionaries. 舅 / 姑 / 小舅 / 小姑 / 兄嫁 / 姉婿 … are recorded as variants. Reasons: 義〜 is symmetrical for husband's and wife's side; JD's 補説 says 舅・姑 are never used in address; J12 notes 姑・婿・嫁 are felt to be 「家」-system words and are falling out of use among the young.

**D6. No ordinals.** `ordinals` / `ranked` are not set. J2 describes 長兄・次兄・三兄, 長男・次男 as reference words, but they replace the term rather than prefix it (次兄, not 二兄), and nothing like 大伯・二伯 exists for uncles. Left out.

**D7. `byName`.** Set on descendants, younger siblings, younger cousins, nephews and nieces, spouses, and the younger in-laws. See section 10, item 3: this rests on thinner evidence than the terms themselves.

---

## 2. Lineal kin

| kin | term | address | variants / formal | sources | conf | note |
|---|---|---|---|---|---|---|
| F | 父 | お父さん | 父親, おやじ | J1; J2; JD:父; JD:お父さん; JW:父 | high | JD:父 「両親のうちの男親のほう」. JD:お父さん sense 1 「子供が自分の父親を呼ぶ語」 |
| M | 母 | お母さん | 母親, おふくろ | J1; J2; JD:母; JD:お母さん; JW:母 | high | |
| PF | 祖父 | おじいちゃん; おじいさん | (MF) 外祖父 | J1; J2; JD:祖父; JD:おじいさん; JW:祖父; JW:おじいさん; JD:外祖父 | high | JD:おじいさん 【御祖父さん】 「祖父を親しみ敬っていう語」. おじいちゃん is from J1's list of everyday words; it has no JD entry of its own |
| PM | 祖母 | おばあちゃん; おばあさん | (MM) 外祖母 | J1; J2; JD:祖母; JD:おばあさん; JW:祖母; JW:おばあさん; JD:外祖母 | high | |
| PPF | 曽祖父 | ひいおじいさん; ひいじいさん | 曾祖父, ひいじじ | J2; JD:曽祖父; JN:曽祖父; JW:曽祖父; JD:ひいじいさん | high | JD 「祖父母の父にあたる人」: all four great-grandfathers. Reading そうそふ. JD:ひいじいさん 「父または母の祖父を親しんでいう語…ひいおじいさん」. J2 also gives 大祖父 and 「大きいおじいさん」; not recorded |
| PPM | 曽祖母 | ひいおばあさん; ひいばあさん | 曾祖母, ひいばば | J2; JD:曽祖母; JW:曽祖母; JD:ひいばあさん | high | |
| PPPF | 高祖父 | — | ひいひいおじいさん | J2; JD:高祖父 | high | JD 「祖父母の祖父」. The ひいひい form is J2 only |
| PPPM | 高祖母 | — | ひいひいおばあさん | J2; JD:高祖母 | high | |
| S | 息子 | name | | J2; JD:息子; JW:息子 | high | |
| D | 娘 | name | | J2; JD:娘; JW:娘 | high | |
| CS | 孫 | name | 孫息子 | J2; JD:孫; JW:孫 | high | JW lists 孫息子 / 孫娘; J2 「男女それぞれの孫は孫・孫娘」 |
| CD | 孫 | name | 孫娘 | J2; JD:孫; JD:孫娘; JW:孫 | high | |
| CCS, CCD | 曽孫 | name | ひ孫, ひまご, 曾孫 | J2; JD:曽孫; JW:曽孫 | high | Readings ひまご / そうそん (JD has both, plus ひいまご, ひこ) |
| CCCS, CCCD | 玄孫 | name | やしゃご | J2; JD:玄孫; JN:玄孫; JW:玄孫 | high | Readings やしゃご / げんそん. JD 「曽孫の子。孫の孫。」 |

Beyond the chart, J2 and JW:孫 continue 来孫, 昆孫, 仍孫, 雲孫; J2 says nothing above 高祖父母 has a fixed Japanese name. Not in the pack.

## 3. Siblings, their spouses and descendants

| kin | term | address | variants | sources | conf | note |
|---|---|---|---|---|---|---|
| eB | 兄 | お兄ちゃん; お兄さん | | J1; J2; J13; JD:兄; JD:お兄さん; JD:お兄ちゃん; JW:兄 | high | |
| yB | 弟 | name | | J2; JD:弟; JW:弟 | high | |
| eZ | 姉 | お姉ちゃん; お姉さん | | J1; J2; JD:姉; JD:お姉さん; JD:お姉ちゃん; JW:姉 | high | |
| yZ | 妹 | name | | J2; JD:妹; JW:妹 | high | |
| eBW | 義姉 | お姉さん | 兄嫁, 義理の姉 | J2; J12; JD:義姉; JD:姉; JD:兄嫁; JW:義姉 | high (term); medium (address) | JD:義姉 「義理の姉。妻または夫の姉、兄の妻など。」 JD:姉 sense 2 「《「義姉」とも書く》妻や夫の姉。また、兄の妻。」 |
| yBW | 義妹 | name | 弟嫁, 義理の妹 | J2; J12; JD:義妹; JD:妹; JN:弟嫁; JW:義妹 | high | 弟嫁 is in JN (おとうとよめ 「弟の妻」) but not in JD; JJ:弟嫁 reads it おとよめ |
| eZH | 義兄 | お兄さん | 姉婿, 義理の兄 | J2; J12; JD:義兄; JD:兄; JN:義兄; JD:姉婿; JW:義兄 | high (term); medium (address) | JN:義兄 「夫あるいは妻の兄。または、姉の夫。」 |
| yZH | 義弟 | name | 妹婿, 義理の弟 | J2; J12; JD:義弟; JD:弟; JD:妹婿; JW:義弟 | high | |
| GS | 甥 | name | 甥っ子, おい | J2; J10; JD:甥; JN:甥; JW:甥; JD:甥っ子 | high | JD 「自分の兄弟姉妹の息子」. No brother's-child / sister's-child split |
| GD | 姪 | name | 姪っ子, めい | J2; J11; JD:姪; JW:姪; JD:姪っ子 | high | |
| GCS | 大甥 | name | 又甥, 姪孫 | J2; J10; JW:甥; JW:おおおじ; JD:又甥; JN:又甥; JN:姪孫 | medium | **Sources use different words** — contested case 1 |
| GCD | 大姪 | name | 又姪, 姪孫 | J2; J11; JW:姪; JW:おおおじ; JN:姪孫 | medium | same |

義兄 / 義姉 vs 義弟 / 義妹 is decided by the linking sibling, not by my own age: my elder brother's wife is 義姉 even if she is younger than I am (J2, J7, J12: 「義兄と義姉は対象者より年上、義弟と義妹は対象者より年下であるとは限らない」). The engine's `eBW` / `yBW` patterns express exactly this.

## 4. Parents' and grandparents' siblings

| kin | term | address | variants | sources | conf | note |
|---|---|---|---|---|---|---|
| PeB | 伯父 | おじさん | おじ | J1; J2; J3; JD:伯父; JD:叔父; JN:伯父; JN:叔父; JW:伯父; JW:叔父; JD:おじさん | high | JD お‐じ【伯父／叔父】 「父母の兄や弟。また、父母の姉妹の夫。父母の兄には「伯父」、弟には「叔父」の字を用いる。」 |
| PyB | 叔父 | おじさん | おじ | same | high | |
| PeZ | 伯母 | おばさん | おば | J1; J2; J4; JD:伯母; JD:叔母; JN:伯母; JW:伯母; JW:叔母; JD:おばさん | high | JD お‐ば 「父母の姉や妹。また、父母の兄弟の妻。父母の姉には「伯母」、妹には「叔母」の字を用いる。」 |
| PyZ | 叔母 | おばさん | おば | same | high | |
| PeZH / PyZH | 伯父 / 叔父 | おじさん | おじ | J2; J3; JJ:おじ; JW:おじ; JD:伯父 | medium | contested case 2 |
| PeBW / PyBW | 伯母 / 叔母 | おばさん | おば | J2; J4; JW:おば; JD:伯母; JN:伯母 | medium | contested case 2 |
| PPeB / PPyB | 大伯父 / 大叔父 | — | 大おじ, おおおじ, 伯祖父 / 叔祖父 | J2; J3; JD:大伯父; JD:大叔父; JW:おおおじ | high | JD おお‐おじ【大伯父／大叔父／従祖父】 「祖父母の兄弟。両親のおじ。」 JW:おおおじ gives the elder/younger split and the alternative spellings 伯祖父 / 叔祖父, which J2 uses as its main form |
| PPeZ / PPyZ | 大伯母 / 大叔母 | — | 大おば, おおおば, 伯祖母 / 叔祖母 | J2; J4; JD:大伯母; JD:大叔母; JW:おおおば | high | |
| PPeZH / PPyZH, PPeBW / PPyBW | 大伯父 / 大叔父, 大伯母 / 大叔母 | — | as above | J2; JD:大伯父 or 大伯母; JD:伯父 or 伯母 | medium | Only J2 says outright that the spouse is included (「またはその配偶者」). JD's 「両親のおじ／おば」 covers them indirectly, since JD's おじ / おば include spouses |

Address for 大おじ / 大おば: J2 says the word itself is rarely used as an address and that 「おじいさん」「おばあさん」 or 「おじさん」「おばさん」 are used, depending on age. Since it depends on the person, no `address` is set; the note says it.

Elder/younger is measured against the parent (or grandparent), never against ego. The engine's `e`/`y` on B/Z is relative to the previous person on the path, so this is expressed exactly.

## 5. Cousins and their descendants

| kin | term | address | variants / formal | sources | conf | note |
|---|---|---|---|---|---|---|
| PGeS | 従兄 | — | いとこ, 従兄弟 | J2; J5; JD:いとこ; JD:従兄; JN:従兄弟; JW:いとこ | high | JD いとこ 補説 「自分との年齢の上下関係や性別によって「従兄」「従弟」「従姉」「従妹」などとも書く。」 JD じゅうけい【従兄】 「年上の、男のいとこ。」 |
| PGyS | 従弟 | name | いとこ, 従兄弟 | …JD:従弟 | high | |
| PGeD | 従姉 | — | いとこ, 従姉妹 | …JD:従姉 | high | |
| PGyD | 従妹 | name | いとこ, 従姉妹 | …JD:従妹 | high | |
| PGCS | いとこ甥 | name | formal 従甥; いとこ違い, 従兄弟甥 | J2; J5; JD:いとこおい; JD:いとこ違い | medium | contested case 3 |
| PGCD | いとこ姪 | name | formal 従姪; いとこ違い, 従兄弟姪 | J2; J5; JD:いとこめい; JD:いとこ違い | medium | contested case 3 |
| PPGS | いとこおじ | — | 従伯父, 従叔父, いとこ違い | J2; J5; JD:いとこおじ; JN:従兄弟伯父; JW:いとこおじ; JD:いとこ違い | high | not on the standard chart. Kanji depends on age against the parent, which the engine cannot see (section 8) |
| PPGD | いとこおば | — | 従伯母, 従叔母, いとこ違い | J2; J5; JD:いとこおば; JN:従兄弟伯父 (its 関連語 従兄弟伯母); JW:いとこおば; JD:いとこ違い | high | not on the chart |
| PPGCS, PPGCD | はとこ | name | またいとこ, ふたいとこ, 再従兄弟 / 再従姉妹 | J2; J6; JD:はとこ; JD:またいとこ; JN:又従兄弟; JW:はとこ; JW:またいとこ | high | not on the chart. JD またいとこ 「父母のいとこの子。はとこ。ふたいとこ。」 JD heads the main entry at またいとこ and defines はとこ as 「「またいとこ」に同じ」; J2 / J6 lead with はとこ. Both are standard |

The cousin kanji compare the cousin with **ego** (JD), which is what the engine's `e`/`y` on S/D means. Address for an elder cousin: J5 says お兄さん / お姉さん when close, name + さん otherwise, and name (or ちゃん / 君) for a younger one. So the younger cousins are `byName`; the elder ones have neither `address` nor `byName`, and the note explains.

J2 and J5 also give Chinese-style 堂兄弟 (father's side) and 表兄弟 (mother's side) as ways of *writing* いとこ. No dictionary entry opened supports these as Japanese usage; not recorded.

## 6. Spouse and in-laws

| kin | term | address | variants / formal | sources | conf | note |
|---|---|---|---|---|---|---|
| H | 夫 | name | 主人, 旦那, 亭主 | J9; JD:夫; JD:主人 | high | JD:主人 sense 3 「妻が他人に対して夫をさしていう語」 |
| W | 妻 | name | 家内, 女房, 嫁 | J9; JD:妻; JD:家内; JD:嫁 | high | JD:家内 sense 3 「妻。ふつう、他人に対して自分の妻をいうときに用いる」 |
| HF | 義父 | お義父さん | 舅, しゅうと, 義理の父 | J8; J9; JD:義父; JN:義父; JD:舅; JN:舅; JD:お父さん | high | JD:お父さん sense 6 「（特に「お義父さん」と書く場合）配偶者や婚約者の父親のこと」 |
| HM | 義母 | お義母さん | 姑, しゅうとめ, 義理の母 | J8; J9; JD:義母; JD:姑; JN:舅; JD:お母さん | high | |
| WF | 義父 | お義父さん | formal 岳父; 舅, しゅうと, 義理の父 | + JD:岳父; JW:岳父 | high | JD:岳父 「妻の父。しゅうと。」 |
| WM | 義母 | お義母さん | formal 岳母; 姑, しゅうとめ, 義理の母 | + JD:岳母; JW:岳母 | high | |
| EeB | 義兄 | お兄さん | 小舅, 義理の兄 | J2; J7; J12; JD:義兄; JN:義兄; JW:義兄; JD:小舅; JN:小舅 | high (term); medium (address) | |
| EyB | 義弟 | name | 小舅, 義理の弟 | J2; J7; J12; JD:義弟; JW:義弟; JD:小舅; JN:小舅 | high | |
| EeZ | 義姉 | お姉さん | 小姑, 義理の姉 | J2; J7; J12; JD:義姉; JW:義姉; JD:小姑; JN:小舅 | high (term); medium (address) | JD こじゅうと 「夫や妻の兄弟姉妹。姉妹をさす場合、正しくは「小姑（こじゅうとめ）」という。」 |
| EyZ | 義妹 | name | 小姑, 義理の妹 | same | high | |
| EGS | 甥 | name | 義理の甥, 義甥 | J2; J10 | medium | The dictionaries define 甥 only as 「自分の兄弟姉妹の息子」. J2 (「兄弟姉妹の子…またはその配偶者（自分の小舅・小姑の子）」) and J10 (配偶者の甥 = 「義理の甥」「義甥」) extend it to the spouse's side |
| EGD | 姪 | name | 義理の姪 | J2; J11 | medium | |
| SW | 嫁 | name | 息子の妻 | JD:嫁; JN:嫁; JW:嫁 | high | JD sense 1 「息子の妻」, sense 2 「妻。また、他人の妻」. See section 10 item 6 |
| DH | 婿 | name | 娘婿, 女婿 | JD:婿; JN:婿; JD:娘婿; JD:女婿; JW:女婿 | high | JD sense 2 「娘の夫。娘むこ。女婿」 |
| FW | 継母 | — | ままはは, 義母 | J8; JD:継母 | high | JD 「父の妻で、自分と血のつながっていない母」 |
| MH | 継父 | — | ままちち, 義父 | J8; JD:継父 | high | |
| ES, ED | 継子 | name | 連れ子, ままこ, (ED) 継娘 | J8; JD:継子; JD:連れ子; JD:継娘 | high | JD けいし 「配偶者の子で、自分の実子でないもの」 |

**舅 / 姑: whose parents?** JD and JN both define しゅうと as 「夫または妻の父」 (JN: 「配偶者の父。夫の父、または妻の父」). The 世界大百科事典 extract shown on the same kotobank page says 「一般的には嫁からみて夫の父母を指すことが多い」. So the dictionaries make it symmetrical and the encyclopedia says usage leans to the husband's parents. The pack lists 舅 / 姑 as variants on both sides and puts the caveat in the WF / WM notes. JN also gives sense 3 「配偶者の兄弟姉妹。こじゅうと」 for しゅうと, not recorded.

**Spouse's other relatives** (grandparents, uncles, aunts, and the husbands and wives of the spouse's siblings) have no rule; the engine's `follow` gives the spouse's own word (祖父, 伯父, 義姉 …). That matches J2 (「義理の関係…続柄としては同じ呼称を使うことができる」). J2 / J9 also give 大舅 (おおじゅうと) / 大姑 for a spouse's grandparents; only JJ has an entry for 大舅, so it is not recorded.

For the spouse's siblings' spouses specifically the sources differ: J7 says they are not legally 義兄弟姉妹; JD / JN define 義兄 as 「妻または夫の兄、姉の夫**など**」 (open-ended). `follow` shows 義姉 / 義兄 for them with status `follow`, which seems the fair reading; no rule claims it outright.

## 7. Contested cases

**1. A sibling's grandchild: 大甥・大姪 / 又甥・又姪 / 姪孫.**
- JD has 又甥 (またおい) 「甥の子」 and no entry for 大甥, 又姪, 大姪 or 姪孫.
- JN has 又甥 「甥の子。姪孫（てっそん）」 and 姪孫 「甥の子。兄弟姉妹の孫。又甥」. kotobank has no page at all for 又姪 or 大甥.
- JW:甥 / JW:姪 / JW:おおおじ list 大甥 (おおおい) 「甥姪の息子。兄弟姉妹の孫息子」 and 大姪 (おおめい) 「甥姪の娘。兄弟姉妹の孫娘」.
- J2 heads its section 「大甥・大姪」 and adds 「又甥・又姪（またおい・まためい）、姪孫（てっそん）ともいう」.

So the dictionaries know 又甥 / 姪孫, and the wiki projects lead with 大甥 / 大姪. The dictionary definition 「甥の子」 is also narrower than "any sibling's grandchild". The pack shows 大甥 / 大姪 because that pair is attested for both sexes and is the transparent parallel of 大おじ / 大おば; 又甥 / 又姪 / 姪孫 are variants; both rules are `medium` and the note states the split. **This is the choice I am least sure of.** Flipping to 又甥 / 又姪 is defensible; then 又姪 would rest on J2 alone.

**2. Kanji for an uncle's wife and an aunt's husband.** Everyone agrees they are おじ / おば (JD, JN). Which kanji:
- J2: 「傍系尊属の配偶者の場合は、血族であるその配偶者が年上か年下かで判断する」; 「親の兄姉やその配偶者…を伯父・伯母、親の弟妹やその配偶者…を叔父・叔母と書く」.
- J3: 伯父 = 父母の兄、ないし姉の夫. J4: 伯母 = 父母の姉ないし兄の妻. JJ:おじ: 「伯父は父母の兄、もしくは姉の夫」. JW:おじ / JW:おば list (伯母婿) 「父または母の姉の夫」, (伯父嫁) 「父または母の兄の妻」.
- JD and JN: do not say.

All sources that address the point agree (kanji follows the blood relative), but none of them is a standard dictionary and two are the same wiki family. Hence `medium`, with the note saying what the dictionaries leave open.

**3. A cousin's child: spelling.** JD has いとこおい 【従兄弟甥】 「自分のいとこの息子。いとこ違い。」 and いとこめい 【従兄弟姪】. J2 / J5 write 従甥・従姪 (read いとこおい・いとこめい, or じゅうせい・じゅうてつ) and 「いとこ甥・いとこ姪」. The word is agreed; the kanji spelling is not, and 従甥 has no dictionary entry. The pack uses the mixed spelling いとこ甥 / いとこ姪 (unambiguous to read, used by J2), `formal` 従甥 / 従姪, variant 従兄弟甥 / 従兄弟姪, `medium`.

**4. いとこ違い** (JD: sense 1 「父母のいとこ」, sense 2 「自分のいとこの子」) covers both directions with one word. It is a variant on all four rules (PGCS, PGCD, PPGS, PPGD), not the main term, because it does not say which direction.

## 8. Engine limitations met (the engine was not changed)

1. **No field for a reading.** 伯父 and 叔父 are both おじ; 曽孫 is ひまご; 玄孫 is やしゃご; 舅 is しゅうと. Readings are in `note` text and, where they are also a spelling, in `variants`. A `reading` (furigana) field on `Rule` would be the single most useful addition for Japanese.
2. **Age of a child step is always relative to ego.** A parent's cousin is 従伯父 or 従叔父 by age against the *parent*. The path is `PPGS` and the S step only knows older/younger than ego, so the pack shows いとこおじ with both kanji as variants (the same workaround as zh-TW's 堂伯／堂叔).
3. **`follow` cannot carry a note or its own variants.** A spouse's grandfather shows 祖父 with the spouse's rule; there is nowhere to add 「義理の祖父」「大舅」.
4. **Names of a mutual relationship have no slot.** 相婿 (JD: 「姉妹の夫どうし」), 相嫁 (「兄弟の妻どうし」), 相舅 (あいやけ, 「婿の親と嫁の親との間柄」) name the relationship between two people rather than a word for the other person; zh-TW handles 連襟 / 妯娌 the same way, in notes. They are mentioned only in code comments here because the positions have no rule to hang a note on.
5. **`everyday()` shows `address[0]`**, so 伯父 and 叔父 both display as おじさん in the everyday view. Correct for Japanese, but it hides the pack's most distinctive feature there. Not a bug; worth knowing when the pack is wired into the UI.
6. **Condition-dependent address.** "お兄さん if close, name + さん otherwise" (elder cousins) and "おじさん or おじいさん depending on age" (great-uncles) cannot be expressed; they are in notes.

## 9. Not covered, on purpose

Chart positions left without a rule (status `none`; the engine spells them out from the words that exist):

| positions | spelled out as | why |
|---|---|---|
| the 10 husbands and wives of cousins (`tang_*_w/h`, `biao_*_w/h`) | 従兄の妻, 従姉の夫, 従弟の妻, 従妹の夫 | No dictionary gives a word. J2 alone folds them into 従兄 / 従姉 … (「伯叔父母の子、または伯叔父母の子の配偶者」; a male cousin's wife = 従姉 if he is older). One unreferenced wiki statement is not enough to print 従姉 on a cousin's wife |
| `ss_w`, `sd_h` (grandchildren's spouses) | 孫の妻, 孫の夫 | 孫嫁 / 孫婿: no entry in JD (Weblio) and no kotobank page. J2 says they are 「（義理の）孫」 |

Other relationships with no rule (not on the standard chart):
- a nephew's wife / niece's husband: 甥嫁 / 姪婿 appear only inside J10 / J11; no dictionary entry. Spelled out 甥の妻, 姪の夫.
- a child's parents-in-law: only the relationship name 相舅 (limitation 4). Spelled out 嫁の父, 婿の母.
- great-grandparents' siblings (J2: 曽祖伯叔父母, 「「大おじ・大おば」等に相当する和名はない」), anything beyond 高祖父母 / 玄孫, third cousins (みいとこ), a cousin's grandchild (従姪孫), a second cousin's child (はとこ甥) — all J2 only.
- half-siblings (異母兄, 異父姉 … J12), adoptive relations (養父, 養母, 養子), 婿養子.
- birth-order words (長兄, 次兄, 長男, 次女, 末っ子) — decision D6.
- honorific words for *other people's* relatives (ご主人, 奥さん, お子さん, 甥御, ご令息): outside the pack's "what I call my own relative" scope.
- regional forms, and child-directed forms (じいじ, ばあば, パパ, ママ): JW:おじいさん lists じいじ etc.; パパ / ママ were not looked up.

## 10. What I am unsure of (plainly)

1. **大甥 / 大姪 vs 又甥 / 又姪** — contested case 1. Medium; could reasonably be the other way round.
2. **Address forms for the in-law siblings (お兄さん / お姉さん on 義兄 / 義姉).** The only explicit source is J12 (under-referenced): 「呼び方は自由であり…「お兄さん」と呼ぶ場合もあり」. That is "sometimes", not "the convention". In practice name + さん is also very common. The notes say 「呼び方に決まりはなく」, but the chart's everyday view will still show お兄さん / お姉さん.
3. **`byName` on younger siblings, spouses and younger in-laws.** The terms are solid; the claim "addressed by name" is supported only indirectly: J1's list of people one addresses with a kin term contains only elders (父母, 祖父母, おじ・おば, 兄・姉); J5 says it outright for younger cousins. For younger siblings, nephews, children and grandchildren I relied on that asymmetry plus general knowledge (the well-known rule that kin terms are used upward and names downward). I did not open a source that states it for siblings. For 義弟 / 義妹 there is no source at all; `byName` there is an inference.
4. **おじいちゃん / おばあちゃん / お兄ちゃん / お姉ちゃん as `address[0]`** rather than the 〜さん forms. J1 names おじいちゃん・おばあちゃん as the casual words; JD:お兄ちゃん says it is 「「お兄さん」よりもくだけた言い方」. Which is "the" everyday form varies by family and age. Putting 〜ちゃん first is a judgment call. ひいおじいちゃん (probably the commonest spoken form) is *not* included because no opened source has it; ひいおじいさん is.
5. **The JN (日本国語大辞典) quotations were relayed by a fetch tool's model**, not read raw. I believe them — they are mutually consistent and the JD quotes on the same pages match Weblio — but they were not byte-verified. No `high` rule depends on JN alone; every one also has a JD entry read directly.
6. **嫁 for a son's wife and 婿 for a daughter's husband.** Dictionary-correct and what the brief asked for. But 嫁 is also widely used for one's own wife (JD sense 2; J9 says chiefly western Japan), and J12 says 嫁 / 婿 / 姑 are increasingly avoided as 「家」-system words. Some users would rather see 息子の妻 / 娘の夫. `variants` has 息子の妻; nothing equivalent was added for 婿 beyond 娘婿.
7. **夫 / 妻 as the neutral reference words** is my reading of J9 (which lists 夫 and 妻 first) and the dictionary definitions; I found no NHK or 文化庁 text recommending them over 主人 / 家内 / 旦那 / 嫁, though I believe such guidance exists.
8. **Medium rules for spouses of uncles, aunts, great-uncles and great-aunts** — contested case 2. I am fairly confident of the convention; the evidence is wiki-heavy.
9. **`selfTerm` 私** and **`words`** (父, 母, 兄弟, 姉妹, 息子, 娘, 夫, 妻, 兄, 弟, 姉, 妹) are unsourced choices of plain words, as in the other packs.
10. **高祖父 / 高祖母** are `high` on J2 + JD only (JW has no entry of its own). Fine by the rule, but thinner than the other lineal terms.

## 11. Wiring the sources in (not done; no existing file was changed)

`kinship/src/packs/ja-JP.sources.ts` exports:
- `JA_SOURCES` — every key the rules cite, already resolved: `J1`…`J13`, and one key per dictionary entry that was opened (`JD:伯父`, `JN:伯父`, `JW:伯父`, `JJ:おじ` …). A key for an entry nobody opened is simply absent, so a typo or an unread entry fails the test.
- `JA_DICTIONARIES` — `JD`, `JN`, `JW`, `JJ`, in the shape of `DICTIONARIES`.
- `JA_PREFIXES` — the same four prefixes as URL builders, in the shape of `PREFIXES` (only needed if you would rather resolve entries by prefix than by the closed list).

Minimal merge in `kinship/src/sources.ts`:

```ts
import { JA_DICTIONARIES, JA_SOURCES } from './packs/ja-JP.sources.ts';

export const SOURCES: Record<string, Source> = { /* existing */ ...JA_SOURCES };
export const DICTIONARIES: Record<string, Source> = { /* existing */ ...JA_DICTIONARIES };
```

`resolveSource` looks in `SOURCES` first, so every `J…` key then resolves with no further change, and `citedSources` groups the `JD:` / `JN:` / `JW:` / `JJ:` keys under their dictionary because the prefix is in `DICTIONARIES`. No key collides with an existing one (`kinship/test/ja-JP.test.ts` checks this). Then add `jaJP` to the pack lists in `packs.test.ts` / wherever packs are registered; note that `packs.test.ts` expects exactly the four step rules to be unsourced, which is not true of `jaJP` (its step rules are sourced).
