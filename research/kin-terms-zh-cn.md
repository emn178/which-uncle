# Kinship terms research: Mainland China Standard Mandarin (普通话, simplified characters)

Compiled 2026-12-10 for `kinship/src/packs/zh-CN.ts`. Every term in the pack is backed by a source that was opened during this research; where sources disagree the disagreement is recorded here and in the rule's `note`. No term was made up: where no source gives an established word, the pack has no rule and the engine spells the path out.

No linguist or native speaker has reviewed this. Section 9 lists what is least certain, and section 2 (D1) is a judgement call that decides the most visible words on the chart.

## 0. How to read this file

Notation as in `kin-terms-research.md`: F father, M mother, B brother, Z sister, S son, D daughter, H husband, W wife; P parent, G sibling, C child, E spouse; `e`/`y` elder/younger.

Coverage: 160 rules: 105 high, 29 medium, 26 low. On the standard chart (158 positions) a male ego gets 135 `exact`, 18 `follow`, 1 `self`, 4 deliberately spelled out; a female ego gets 131 `exact`, 22 `follow`, 1 `self`, 4 spelled out (section 7).

The pack follows the layout of `zh-TW.ts` rule for rule, so the two can be read side by side. Section 4 lists every place where they differ.

## 1. Sources

| key | source | how it was opened |
|---|---|---|
| ZD:词 | 汉典 (zdic.net), the 词语解释 section of the simplified-character entry. `https://www.zdic.net/hans/词` | One page per headword, fetched and read (about 300 headwords tried; 210 have a 词语解释 section, the rest are "no entry" or show only the Taiwanese 国语辞典 section). This is the mainland-style dictionary text 汉典 carries, with 〈方〉 (dialect) and 口 (colloquial) labels. It is **not** 《现代汉语词典》, though its labels agree with what is reported of that dictionary (see CN2). Only the entries with a 词语解释 section resolve as `ZD:` keys. |
| ZW:词 | English Wiktionary, Chinese entry. `https://en.wiktionary.org/wiki/词` | Wikitext through the MediaWiki API (262 headwords tried, 219 exist). A simplified page that only points to the traditional headword was followed to that headword. Entries carry usage labels such as "chiefly northern China", "Mainland China", "regional". |
| ZS:詞 | English Wiktionary, Chinese dialectal synonyms tables. `https://en.wiktionary.org/wiki/Module:dialect_synonyms/zh/詞` | One data module per concept (91 kinship concepts read), each listing the word used in Beijing, Harbin, Shenyang, Tianjin, Jinan, Zhengzhou, Xi'an, Taiyuan, Lanzhou, Chengdu, Chongqing, Wuhan, Kunming, Guiyang, Nanjing, Yangzhou, Hefei, Xuzhou, Taiwan and many non-Mandarin points, compiled from the published dialect dictionaries. This is the evidence behind every "北方…/南方…" note. Keys use the table's own (traditional) title. |
| CN1 | 《中华人民共和国民法典》, full text on the Supreme People's Court site. https://www.court.gov.cn/zixun/xiangqing/233181.html | Page text. Articles 1045 (配偶、父母、子女、兄弟姐妹、祖父母、外祖父母、孙子女、外孙子女), 1072 (继父母、继子女), 1074, 1075 (兄、姐、弟、妹), 1127, 1129 (儿媳、公婆、女婿、岳父母). Used for the written forms. |
| CN2 | BBC News 中文, 2018-06-22, 「出版社改教材引发“外婆”与“姥姥”的南北之争」. https://www.bbc.com/zhongwen/simp/chinese-news-44573959 | Article text. Reports the Shanghai education commission's reply that 姥姥 is 普通话 and 外婆 is dialect, the public objection, and Peking University professor 项梦冰's view that both are 普通话, 姥姥 with a Beijing colour and 外婆 with a southern one. |
| CN3 | zh.wikipedia 「汉语亲属系统」 | Wikitext through the API. Weakly referenced. |
| CN4 | zh.wikipedia 「祖父母」 | Wikitext. Has a table of what each region calls the grandparents. |
| CN5 | zh.wikipedia 「长辈」 | Wikitext. Flagged unreferenced/original research on the page itself; some of its "spoken" column is Cantonese. |
| CN6 | zh.wikipedia 「平辈」 | Wikitext. Same caveat. |
| CN7 | en.wikipedia "Chinese kinship" | Wikitext. Tables of formal terms. |
| CN8 | relationship.js (mumuy/relationship, MIT), `src/module/data/main.js` and `src/locale/north.js` | Source files read from GitHub. A mainland-written calculator with a separate 北方 table. Cross-check only: it lists every form it has heard of, with no labels. |

**Independence.** ZW and ZS are the same project, so they count as one source; the test requires every `high` rule to have 汉典-or-Wiktionary plus something outside that family. CN3–CN7 are Wikipedia and never carry a `high` rule by themselves. CN8 is never the only source of a `medium` or `high` rule.

**Tried and not used.**
- 《现代汉语词典》 and 《现代汉语规范词典》: no legitimate full text online. Baidu 汉语 and Baidu 百科 answered with a bot-verification page, which was not bypassed, so neither was read. Three other dictionary sites did not answer or refused. **Consequence: no claim in this pack rests on 现汉 directly.** Its treatment of 外婆 is known here only through CN2 and through 汉典's matching 〈方〉 labels.
- gov.cn and npc.gov.cn pages for the Civil Code (404 / no text); the court.gov.cn copy was used.
- zh.wiktionary: entries exist but are empty stubs.
- The 国语辞典 section that 汉典 shows under each entry is Taiwan's dictionary, already the basis of the zh-TW pack. It was read (it often says "北方方言", which helped) but is not cited as a mainland source.

## 2. Decisions

**Later decision (project owner, 2026-12-10):** the mother's parents lead with 外公 / 外婆, with 姥爷 / 姥姥 as variants, and the words built on them follow (MFZ 姑婆, MFZH 姑公, MMZ 姨婆). The rest of D1 below describes the original choice and still holds for the other pairs.

**D1. Which regional form is the headline.** Where north and south say different things, `term` is the form the mainland dictionary leaves **unmarked**, the other is in `variants`, and the `note` says who uses which. In practice that gives the northern, Beijing-based word, which is what 普通话 is defined on: 姥爷/姥姥 (汉典: 外公, 外婆 〈方〉), 婶子 (婶婶 〈方〉; 婶子 口), 姑奶奶 (姑婆 〈方〉), 姨妈 (阿姨 〈方〉 in the kin sense). Where both forms are unmarked the less regional one leads: 伯父 over 大爷, 伯母 over 大娘/大妈, 舅公 over 舅爷.
This is the most debatable choice in the pack. The case for the opposite choice on the grandparents: CN4's table gives 外公/外婆 as the 标准官话 forms and 姥爷/姥姥 as 冀鲁官话/东北官话; CN7 lists 外公/外婆 first; the professor quoted in CN2 calls 外婆 "很通用" and 姥姥 Beijing-coloured; ZS shows 外公/外婆 across the whole southwest and in Harbin beside 姥姥. Swapping `term` and `variants[0]` on MF and MM (and renaming 姑姥姥, 姨姥姥, 姑姥爷, which are built on 姥) is the only change needed if the product prefers the southern form.

**D2. Other Chinese languages are left out.** 阿公, 阿嬷, 嫲嫲, 娭毑, 家家, 孃孃 and the like are in the sources but belong to Min, Cantonese, Xiang, Southwestern dialect and so on. They are not variants. Regional words that are plain Mandarin and widely understood (大爷, 大娘, 妗子, 姥娘, 闺女, 老丈人, 丈母娘) are variants with a note.

**D3. `address` / `formal` / `byName`** as in zh-TW: `address` only where a face-to-face form differs from `term` (伯伯, 太爷爷, 爸爸 for a parent-in-law, 姐夫 for a 连襟); `byName` for juniors. No mainland source read here lists who is called by name, so `byName` simply mirrors the zh-TW pack (weakest part of the copy; see section 9).

**D4. `ranked` and `ordinals`** are the same as zh-TW: 大伯, 二伯, 大姑, 大舅, 大姨, 大哥, 大姐, 大嫂 (ZD:大伯, ZD:大姑, ZD:大姨, ZD:大舅, ZD:大嫂 all exist). Not set on the grandparents' siblings: the north counts them (大爷爷, 二爷爷), but that is not a dictionary form and the south does not.

**D5. Spouse's relatives.** Rules exist only where 普通话 has a word of its own (公公, 大伯子, 内侄, 连襟 …). A husband's nephews and nieces and a wife's sisters' children have none, so the pack has no rule and the engine's `follow` gives the spouse's word. (The zh-TW pack has explicit "跟着先生叫" rules for HBS/HBD/HZS/HZD, sourced from a Taiwanese table; no mainland source says it, so here it is left to `follow`, which shows the same word.)

**D6. Step relations are sourced** (汉典, Wiktionary, 民法典), unlike in the zh-TW pack where they are still unchecked.

## 3. What the sources say, and what the pack does

### Lineal
- F 爸爸 / M 妈妈 (ZD, ZW, ZS); written 父亲 / 母亲 (CN1 父母). 爹: 汉典 "广泛流行于口语，尤其是在广大的农村"; 娘: ZS lists it for Beijing, Tianjin, Jinan, Zhengzhou, Wuhan, Nanjing. Both variants.
- FF 爷爷 / FM 奶奶 (ZD, ZW, ZS all Mandarin points except 爹爹 in Wuhan, Yangzhou, Hefei and 婆婆 in Chengdu, Chongqing); written 祖父 / 祖母 (CN1).
- MF / MM: see D1 and section 5. 汉典: 姥爷 "外祖父"; 姥姥 "北方俗称外祖母"; 外公 "外祖父 〈方〉"; 外婆 "外祖母 〈方〉"; 姥娘 "〈方〉外祖母". ZW: 姥姥 "colloquial, chiefly northern China", 外婆 "colloquial, chiefly southern China". ZS: 姥爷/姥姥 in Beijing, Harbin, Shenyang, Tianjin, Jinan (姥娘), Zhengzhou, Taiyuan; 外公/外婆 in Chengdu, Chongqing, Wuhan, Kunming, Guiyang, Taiwan; other forms in Xi'an (外爷), Nanjing (公公/婆婆), Hefei.
- FFF 曾祖父 / FFM 曾祖母 (ZD, ZW). Spoken: ZW 太爷爷 "regional"; 汉典 老爷爷 = 曾祖父, 太爷 and 太公 "〈方〉曾祖父", 太婆 "〈方〉曾祖母"; ZS 太爷 (Harbin, Tianjin, Xi'an, Lanzhou, Nanjing), 老爷爷/老奶奶 (Jinan, Wuhan), 太奶奶 (Nanjing); CN3 "曾祖父母（太爷爷、太奶奶）". `address` 太爷爷 / 太奶奶; the others are variants.
- FFFF 高祖父 / FFFM 高祖母 (ZD, ZW, ZS).
- MFF 外曾祖父 / MFM 外曾祖母: no dictionary entry. CN3 "外曾祖父母（太姥爷、太姥姥；太外公、太外婆）", CN5, CN7 "(外)曾祖父母", CN8. Medium.
- FMF, FMM, MMF, MMM: **conflict**, as in the Taiwanese research. CN5 calls father's mother's father 外曾祖父; CN8 calls him 曾外祖父 and reserves 外曾祖父 for MFF, with 外曾外祖父 for MMF. Low, both listed.
- S 儿子, D 女儿 (闺女: 汉典 sense "女儿"; ZS Beijing, Harbin, Tianjin, Jinan, Zhengzhou, Taiyuan, Xuzhou), SS 孙子, SD 孙女, DS 外孙 (外孙子 口), DD 外孙女; CN1 孙子女、外孙子女.
- SSS 曾孙 (汉典 "孙子的儿子"), spoken 重孙 / 重孙子 (汉典 重孙 "儿子的孙子"; ZS: 重孙 or 重孙子 at Beijing, Harbin, Jinan, Xi'an, Taiyuan, Wuhan, Yangzhou). SSD 曾孙女 (汉典 has the entry, so high here; medium in zh-TW), 重孙女.
- SSSS 玄孙: 汉典 "曾孙的儿子", sons only. So SSSD cannot reuse 玄孙 the way the Taiwanese dictionary's wording allows; 玄孙女 is only in CN8 (and CN7's "玄孙儿女"). Low.
- Great-grandchildren through a daughter (DSS, DSD, SDS, SDD, DDS, DDD): no dictionary entry; CN7 and CN8 only, and they differ on DDS (重外孙 / 外曾外孙). Low, as in zh-TW.
- SSW 孙媳妇, SDH 孙女婿 (ZD, ZW, ZS). DSW 外孙媳妇, DDH 外孙女婿: CN7 only. Low.

### Siblings, their spouses and children
- eB 哥哥, yB 弟弟, eZ 姐姐, yZ 妹妹 (ZD, ZW, ZS; CN1 writes 兄弟姐妹 and 兄、姐、弟、妹).
- eBW 嫂子: 汉典 has both 嫂子 and 嫂嫂 "哥哥的妻子"; ZW marks 嫂嫂 "regional"; ZS has 嫂子 at every Mandarin point but two (Taiyuan both, Guiyang 嫂嫂).
- yBW 弟媳 (ZD, ZW). 弟妹: 汉典 sense 2 "弟弟的妻子"; ZW "colloquial"; ZS: the usual word in Beijing, Harbin, Shenyang, Tianjin, Jinan, Zhengzhou, Xi'an, Lanzhou, Kunming, beside 兄弟媳妇; 弟媳妇 in Wuhan, Nanjing, Yangzhou, Hefei. 弟媳 stays the headline because 弟妹 also means "younger brothers and sisters".
- eZH 姐夫, yZH 妹夫 (ZD, ZW, ZS).
- BS 侄子 (侄儿), BD 侄女, ZS 外甥, ZD 外甥女 (ZD, ZW, ZS). 汉典 外甥 sense 2: "外孙 〈方〉" (ZS: Jinan), recorded in the note.
- BSW 侄媳妇 (汉典 "侄子的妻子"; 侄妇), BDH 侄女婿 (侄婿), BSS 侄孙, BSD 侄孙女: all in 汉典 and ZW, so high (three of them only medium in zh-TW).
- ZSW 外甥媳妇, ZDH 外甥女婿: ZW only. Low.
- Sister's grandchildren: **conflict** (汉典 侄外孙 "姐妹的孙子"; CN7 外甥孙; ZW 外甥孙 is a southern word for a daughter's son). No rule, as in zh-TW.

### Parents' siblings
- FeB 伯父, address 伯伯. 汉典 大爷 "父亲的哥哥。亦称伯父" (unmarked); ZW "chiefly Northern China, colloquial"; ZS: 大爷 in Beijing, Harbin, Shenyang, Jinan, Zhengzhou, Taiyuan, Xuzhou; 伯伯 in Beijing, Chengdu, Wuhan, Guiyang, Nanjing, Hefei.
- FyB 叔叔 (叔父).
- FeBW 伯母. 汉典 大娘 "大伯的妻子", 大妈 "伯父的妻子"; ZS: 大娘 in Harbin, Shenyang, Jinan, Taiyuan, Xuzhou; 大妈 in Beijing, Nanjing.
- FyBW 婶子. 汉典: 婶婶 "〈方〉叔父的妻子", 婶子 "婶母 口", 婶母 "父亲弟弟的妻子". ZS: 婶子/婶儿 in Beijing, Harbin, Jinan, Zhengzhou, Xuzhou; 婶婶 in Taiyuan, Lanzhou, Chengdu, Kunming, Guiyang, Nanjing, Yangzhou and Taiwan.
- FZ 姑姑 (姑母; 姑妈 "指父亲的已婚姐妹").
- FZH 姑父. 汉典 姑父 "称父亲姊妹的丈夫。也称姑夫"; 姑丈 "也称姑父、姑夫". ZS: 姑父 in Beijing, Harbin, Jinan, Xi'an, Taiyuan, Yangzhou, Xuzhou; 姑爹 in Lanzhou, Chengdu, Wuhan, Guiyang, Nanjing; 姑丈 only for Taiwan among the Mandarin points.
- MB 舅舅 (舅父). MBW 舅妈 (舅母); 妗子: 汉典 "口 舅母", ZS Jinan, Zhengzhou, Xi'an, Xuzhou.
- MZ 姨妈. 汉典: 姨妈 and 姨母 "母亲的姐妹（指已婚的）"; 阿姨 "〈方〉母亲的姊妹 … 晚辈对任何女性长辈的亲切称呼". ZS: 姨 in Harbin, Shenyang, Jinan, Zhengzhou, Taiyuan, Xuzhou; 姨妈 in Beijing (married), Xi'an, Chengdu, Wuhan, Kunming, Guiyang, Nanjing, Hefei; 阿姨 only for Taiwan.
- MZH 姨父. 汉典 姨父, 姨夫, 姨丈 all defined; ZW 姨父 "chiefly Northern Chinese"; ZS: 姨夫/姨父 at every northern point, 姨爹 in Chengdu and Wuhan, 姨丈 for Taiwan.

### Cousins
- 堂哥, 堂弟, 堂姐, 堂妹: ZW entries, ZS, CN7; 汉典 has 堂兄弟 "同祖父的兄弟" but no 词语解释 for the four words themselves. ZS shows the spoken northern and southwestern form is 叔伯哥哥 / 叔伯弟弟 / 叔伯姐姐 / 叔伯妹妹 (Harbin, Jinan, Xi'an, Taiyuan, Chengdu, Wuhan), backed by 汉典 叔伯 "同祖父的…兄弟姐妹". Variants.
- 表哥, 表弟, 表姐, 表妹 (ZD, ZW, ZS).
- Spouses: 堂嫂, 堂姐夫, 堂妹夫, 表嫂, 表姐夫 have ZW entries (medium); 堂弟媳 (CN8), 表弟媳 and 表妹夫 (CN6) have one weak source each (low).
- Children: 表侄 "表弟兄的儿子", 表侄女, 表甥 "表姊妹的儿子" are in 汉典, which like the Taiwanese dictionary divides by the cousin's sex. 堂侄 and 堂侄女 are not in 汉典 or ZW (CN7, CN8: medium; high in zh-TW, whose dictionary has 堂姪). 堂外甥 / 堂外甥女: CN8 only, low.

### Grandparents' siblings
- FFeB 伯祖父, FFyB 叔祖父, FFeBW 伯祖母, FFyBW 叔祖母: 汉典 伯祖 "父亲的伯父", 叔祖, 伯祖母, 叔祖母; ZW has 伯祖父, 叔祖父. 汉典 marks 伯公 and 伯婆 〈方〉; 叔公 and 叔婆 are unmarked. Spoken northern forms 大爷爷, 小爷爷, 大奶奶, 小奶奶 are only in CN8 (CN5 has 伯爷爷, 叔爷爷). The headline is the written form; nobody addresses a relative as 伯祖父, so there is no single everyday word to show (section 9).
- MFeB, MFyB and their wives: nothing in 汉典 (its 伯祖 is "父亲的伯父" only) or ZW. CN7 "(外)伯祖父"; CN8 伯外公, 外伯祖, 大外公, north 大姥爷. No established word: **no rule** (section 7).
- FFZ 姑奶奶: 汉典 "父亲或母亲的姑母", unmarked; 姑婆 "〈方〉"; ZS: 姑奶奶 in Beijing, Harbin, Tianjin, Jinan, Xi'an, Taiyuan, Lanzhou, Chengdu, Guiyang, Nanjing, Yangzhou, Xuzhou; 姑婆 in Chongqing and Taiwan.
- MFZ 姑姥姥: 汉典 "母亲的姑母", ZW. 姑奶奶 (汉典's definition covers the mother's side too) and 姑婆 are variants.
- FFZH 姑爷爷: 汉典 "父亲的姑夫", ZW, ZS. MFZH 姑姥爷: CN8's 北方 table only. Low.
- FMB / MMB 舅公: 汉典 "对父母亲舅父的尊称", ZW "brother of one's grandmother". Northern 舅爷 (ZW; 汉典's own gloss of 舅爷 is "母亲的兄弟", which disagrees), 舅爷爷 and 舅姥爷 (CN8) are variants.
- FMBW / MMBW 舅婆: ZW, CN7; not in 汉典. 舅奶奶 (CN3, CN5, CN8), 舅姥姥 (CN8) variants. Medium.
- FMZ 姨奶奶: 汉典 "祖母的姐妹". MMZ 姨姥姥: 汉典 "外祖母的姐妹". 姨婆: 汉典 "一般称父母的姨母", the variant for both.
- FMZH 姨公: ZW "husband of father's mother's sister", CN7. Medium. MMZH 姨公: CN7 "(外)姨公" and CN8 only. Low. 姨爷爷, 姨姥爷 (CN8) variants.

### Parents' cousins
堂伯 / 堂叔 (ZW), 表伯 "称呼父亲的表哥" and 表叔 (汉典, ZW), 堂舅 "母亲的叔伯兄弟", 堂姨, 表舅 "母亲的表兄弟" (汉典) are well attested; 堂姑 (ZW), 表姑 (CN7, CN3) less so; 表姨 is only in CN7 (low).

### Husband, wife
- 汉典: 丈夫 "已婚女子的配偶"; 妻子 "男子的正式配偶"; 老公 "丈夫的俗称"; 老婆 "丈夫称妻子"; 爱人 "丈夫或妻子——在跟第三者说话时,夫妻一方对另一方的称呼"; 先生 "称别人的丈夫或对人称自己的丈夫"; 太太 "指别人的妻子或自称自己的妻子"; 媳妇 "〈方〉妻子". ZW: 爱人 "Mainland China", 媳妇 "Mandarin: wife". ZS: Taiwan 老公、先生 / 太太、老婆; mainland points 丈夫, 男人, 当家的 … / 老婆, 媳妇(儿), 女人 ….
- Pack: 丈夫 / 妻子, with 老公, 爱人, 先生 and 老婆, 爱人, 媳妇, 太太 as variants.

### In-laws
- HF 公公, HM 婆婆, WF 岳父, WM 岳母 (ZD, ZW, ZS; CN1 公婆、岳父母). 老丈人, 丈母娘: 汉典 entries, and ZS shows them as the spoken words almost everywhere. Parents-in-law are addressed 爸爸 / 妈妈 (CN3).
- HeB 大伯子, HyB 小叔子, HeZ 大姑子, HyZ 小姑子, WeB 大舅子 (内兄), WyB 小舅子 (内弟), WeZ 大姨子, WyZ 小姨子: 汉典, ZW, and the same word at nearly every ZS point. The forms without 子 (大伯, 小叔, 大姑, 小姑) are in 汉典 too and are variants. 大伯哥, 大姑姐, 大舅哥, 大姨姐: ZS for Harbin, Shenyang, Jinan, Xuzhou.
- HeBW 嫂子, HyBW 弟媳: no word of their own; the relationship is 妯娌 (汉典 "兄弟的妻子的合称"). HeZH 姐夫: 汉典 姐夫 "姐姐的丈夫;也指配偶姐姐的丈夫". HyZH 妹夫 (CN6).
- WeBW / WyBW 舅嫂: 汉典 "妻子的弟兄的妻子 口", ZW. 妗子: 汉典 "妻兄或妻弟的妻子", with 大妗子, 小妗子 as examples.
- WBS 内侄 "妻子的弟兄的儿子", WBD 内侄女 (汉典).
- WeZH / WyZH 连襟: 汉典 "姊妹之夫的互称或合称", ZW; ZS has 连襟 at most points, with 一担挑 (Beijing, Harbin), 连桥 (Harbin), 挑担 (Xi'an, Lanzhou, Chengdu). 襟兄 is in 汉典, 襟弟 only in ZW; they are the `formal` forms. Addressed 姐夫 / 妹夫.
- SW 儿媳妇. 汉典 媳妇: "儿子的妻子，也叫儿媳妇" but also "〈方〉妻子"; ZS: 儿媳妇 at Beijing, Tianjin, Zhengzhou, Lanzhou, Nanjing, Xuzhou and more, and 媳妇 as "wife" all over the north. CN1 writes 儿媳.
- DH 女婿; 姑爷: 汉典 "岳父母或岳父母家的人称女婿", ZS nearly everywhere.
- CEF 亲家公, CEM 亲家母 (ZD, ZW); ZS: the spoken word is plain 亲家.

### Step relations
FW 继母 (后妈, 后娘), MH 继父 (后爸, 后爹), ES 继子: 汉典, ZW, ZS, CN1. ED 继女: ZW and CN1's 继子女 (medium).

## 4. Every difference from the Taiwanese pack

Script differences alone (媽/妈, 姊/姐, 姪/侄, 嬸/婶 …) are not listed, except where the character itself is a different word.

### 4a. A different headline term

| kin | zh-TW | zh-CN | evidence | what happens to the Taiwanese word |
|---|---|---|---|---|
| MF | 外公 | 姥爷 | 汉典 labels 外公 〈方〉; ZW, ZS, CN2 | variant, note says 南方 |
| MM | 外婆 | 姥姥 | same | variant (also 姥娘) |
| FyBW | 嬸嬸 | 婶子 | 汉典 labels 婶婶 〈方〉, 婶子 口; ZS | variant; formal 婶母 (zh-TW: 叔母) |
| FZH | 姑丈 | 姑父 | 汉典 defines 姑父 and glosses 姑丈 by it; ZS | variant (also 姑夫) |
| MZ | 阿姨 | 姨妈 | 汉典 labels kin-sense 阿姨 〈方〉; ZS has 阿姨 only for Taiwan | variant, with a note that 阿姨 is mainly for non-relatives |
| MZH | 姨丈 | 姨父 | ZW, ZS | variant (also 姨夫) |
| eBW, HeBW | 嫂嫂 | 嫂子 | ZW marks 嫂嫂 regional; ZS | variant |
| FFeB | 伯公 | 伯祖父 | 汉典 labels 伯公 〈方〉 | variant (also 伯祖, 大爷爷) |
| FFyB | 叔公 | 叔祖父 | kept parallel to 伯祖父; 叔公 is unmarked in 汉典 | variant |
| FFeBW | 伯婆 | 伯祖母 | 汉典 labels 伯婆 〈方〉 | variant |
| FFyBW | 嬸婆 | 叔祖母 | 汉典 婶婆 is only "丈夫的婶母" | variant (also 叔婆) |
| FFZ | 姑婆 | 姑奶奶 | 汉典 labels 姑婆 〈方〉; ZS | variant |
| MFZ | 姑婆 | 姑姥姥 | 汉典, ZW | variant |
| FFZH | 姑公 | 姑爷爷 | 汉典, ZW, ZS (汉典's 姑公 means a husband's parents) | variant |
| MFZH | 姑公 | 姑姥爷 (low) | CN8 only | variant |
| FMZ | 姨婆 | 姨奶奶 | 汉典 "祖母的姐妹" | variant |
| MMZ | 姨婆 | 姨姥姥 | 汉典 "外祖母的姐妹" | variant |
| H | 先生 | 丈夫 | 汉典; ZS | variant, with 老公 and 爱人 |
| W | 太太 | 妻子 | 汉典; ZS | variant, with 老婆, 爱人, 媳妇 |
| HeB | 大伯 | 大伯子 | 汉典, ZW, ZS | variant |
| HyB | 小叔 | 小叔子 | same | variant |
| HeZ | 大姑 | 大姑子 | same | variant |
| HyZ | 小姑 | 小姑子 | same | variant |
| WeZH | 襟兄 | 连襟 | 汉典, ZW, ZS | `formal` |
| WyZH | 襟弟 | 连襟 | 襟弟 is not in 汉典 | `formal` |
| SW | 媳婦 | 儿媳妇 | 汉典 媳妇 also "〈方〉妻子"; ZS | variant; formal 儿媳 |
| SSSD | 玄孫 (high) | 玄孙女 (low) | 汉典's 玄孙 is "曾孙的儿子" only | — |
| eZ, eZH, FBeD … | 姊姊, 姊夫, 堂姊 | 姐姐, 姐夫, 堂姐 | the mainland writes 姐 (CN1 兄弟姐妹) | zh-TW has 姐 as a variant |

### 4b. The same headline, different variants or address

| kin | term | zh-TW only | zh-CN only |
|---|---|---|---|
| F, M | 爸爸, 妈妈 | — | 爹, 娘 |
| FF, FM | 爷爷, 奶奶 | 阿公, 阿嬷; note that the terms now cover both sides | — (regional 爹爹, 婆婆 in the note only) |
| FFF, FFM | 曾祖父, 曾祖母 | address 阿祖 | address 太爷爷, 太奶奶; 老爷爷, 太爷, 太公, 老奶奶, 太婆 |
| MFF, MFM, MMF, MMM | 外曾祖父, 外曾祖母 | — | 太姥爷, 太姥姥, 外太公, 外太婆 |
| D | 女儿 | — | 闺女 |
| DS, DD | 外孙, 外孙女 | 孙子, 孙女 (MOE: 今亦称) | 外孙子 |
| SSS, SSD | 曾孙, 曾孙女 | — | 重孙, 重孙子, 重孙女 |
| SSSS | 玄孙 | 元孙 | — |
| yBW | 弟媳 | — | 弟媳妇; note that the north says 弟妹 |
| eZH, yZH | 姐夫, 妹夫 | 姊丈, 妹丈 | — |
| FeB | 伯父 | address 阿伯 | 大爷, 大伯 |
| FyB, FZ, MB | 叔叔, 姑姑, 舅舅 | address 阿叔, 阿姑, 阿舅 | — |
| FeBW | 伯母 | address 阿姆 | 大娘, 大妈 |
| MBW | 舅妈 | — | 舅母, 妗子 |
| 堂 cousins | 堂哥 … | — | 叔伯哥哥, 叔伯弟弟, 叔伯姐姐, 叔伯妹妹 |
| FBDS, FBDD | 堂外甥(女) | 表侄(女) | — |
| 表 DS | 表甥 | — | 表外甥 |
| FMB, MMB | 舅公 | — | 舅爷, 舅爷爷, 舅祖 / 舅姥爷 |
| FMBW, MMBW | 舅婆 | 妗婆 | 舅奶奶 / 舅姥姥 |
| FMZH, MMZH | 姨公 | address 姨丈公, 丈公 | 姨爷爷 / 姨姥爷 |
| WF | 岳父 | — | 老丈人 |
| HyBW | 弟媳 | 小婶 | — |
| WeB, WeZ | 大舅子, 大姨子 | — | 大舅哥, 大姨姐 |
| WeBW, WyBW | 舅嫂 | 内嫂; address 大嫂 | 大妗子, 小妗子 |
| DH | 女婿 | — | 姑爷 |
| CEF | 亲家公 | 亲家翁 | — |
| FW, MH | 继母, 继父 | — | 后妈, 后娘, 后爸, 后爹 |

### 4c. Structure

| | zh-TW | zh-CN |
|---|---|---|
| Grandparents' sisters and grandmothers' siblings | one rule per relation for both sides (PFZ 姑婆, PMB 舅公, PMZ 姨婆 …) | split by side, because the northern words are built on 奶奶 / 姥姥 (姑奶奶 / 姑姥姥, 姨奶奶 / 姨姥姥) |
| MFeB, MFyB and wives | 伯公, 叔公, 伯婆, 嬸婆 (medium / low) | no rule, spelled out |
| HBS, HBD, HZS, HZD | explicit rules "跟着先生叫" | no rule, `follow` shows the same word |
| Step relations | unchecked | sourced |

### 4d. Confidence only
Higher here because 汉典 has the entry: SSD, SSW, BSW, BSD, FFeBW, WBS, WBD, 表伯／表叔, 堂舅, 堂姨, 表舅. Lower here because no mainland dictionary read has it: FBSS 堂侄 (high → medium), 表姨 (medium → low), SSSD.

### 4e. Commonly claimed differences that the sources do not support
- **舅妈**: the same word on both sides (汉典 舅妈; ZS Beijing 舅妈, Taiwan 舅妈). Only the variants differ.
- **岳父 / 岳母, 公公 / 婆婆**: identical. 老丈人 and 丈母娘 are colloquial on both sides (the Taiwanese dictionary has 丈母娘 too); they are not a mainland replacement for 岳父, 岳母.
- **伯父, 伯母**: identical headline; 大爷, 大娘, 大妈 are northern, not "mainland".
- **弟媳 / 弟妹**: both words exist on both sides. The north of the mainland prefers 弟妹; the pack keeps 弟媳 as headline on both.
- **爱人**: real, but an additional mainland word used when speaking to a third person, not a replacement for 丈夫 / 妻子. 汉典 and ZW ("Mainland China") agree.
- **老公 / 老婆**: colloquial on both sides (ZS lists them for Taiwan too).
- **大舅子, 小舅子, 大姨子, 小姨子, 妯娌, 亲家公, 亲家母, 堂 / 表, 侄子 / 外甥, 孙子 / 外孙, 曾祖父, 高祖父**: the same.
- **姑丈, 姨丈, 婶婶, 外婆, 姑婆, 姨婆** are not Taiwan-only words: they are what much of southern China says. The mainland–Taiwan difference on these is really a north–south one, with Taiwan on the southern side.

## 5. Conflicts found
1. **外婆 or 姥姥 as the standard word.** 汉典 (〈方〉 on 外公, 外婆) and the Shanghai education commission (CN2) against CN4 (外公, 外婆 listed as 标准官话), CN7, and the linguist quoted in CN2. See D1.
2. **婶婶.** 汉典 labels it 〈方〉; ZW calls both 婶婶 and 婶子 simply "colloquial"; ZS shows 婶婶 at more Mandarin points than 婶子.
3. **阿姨.** 汉典 labels the kin sense 〈方〉; ZW gives "maternal aunt" as sense 1 with no regional label.
4. **Great-grandparents through a grandmother** (外曾祖父 / 曾外祖父 / 外曾外祖父): CN5 against CN8.
5. **Great-grandchildren through a daughter** (重外孙 / 外曾外孙): CN7 against CN8.
6. **舅爷.** 汉典's 词语解释 says "母亲的兄弟"; ZW and the 国语辞典 say the father's maternal uncle. Kept as a variant of 舅公 on ZW's reading.
7. **姑公.** CN7 gives it for a grandfather's sister's husband; 汉典 defines it as a husband's parents. Variant only.
8. **姨姐.** 汉典's 词语解释 says "妻子妹妹的称谓"; ZW and the 国语辞典 say the wife's elder sister. Not used.
9. **A sister's grandchild**: 侄外孙 (汉典) against 外甥孙 (CN7). No rule.
10. **玄孙**: sons only (汉典) or both sexes (the Taiwanese dictionary). The mainland reading is followed, which leaves SSSD with a low rule.

## 6. Engine limitations met (engine not changed)
1. **A rule has one headline.** North/south pairs cannot both be shown; one has to be `term` and the other a variant (D1). A pack-level region switch does not exist.
2. **Derived terms do not follow the choice.** 姑姥姥, 姨姥姥, 太姥爷 and the spelled-out "姥爷的哥哥" are tied to 姥; a reader who says 外婆 would say 姑婆, 姨婆 and "外公的哥哥".
3. **`ranked` counts all same-sex siblings and prefixes 大, 二 …** It cannot count grandparents' brothers the northern way (大爷爷, 二爷爷, where the grandfather himself has no number word), nor say 老姨 / 老叔 (Beijing, north-east, for the youngest; ZS:小姨, ZS:小姑), so the last one is 小 only by the note.
4. **No age comparison between a parent and the parent's cousin**, so 堂伯／堂叔 and 表伯／表叔 are shown as a pair, as in zh-TW.
5. **`address` is unconditional.** 弟妹 as address for a younger brother's wife is northern; it is in the note instead.
6. **A `low` rule still labels its position `exact`**; the doubt shows only through the confidence mark.
7. **`follow` shows the spouse's word unchanged**, which is right for 普通话 (no 시-/처- style prefixes needed).
8. **Source tables**: `citedSources` in `sources.ts` groups dictionaries by title; `ZW` has the same title ("Wiktionary") as the existing `K` and `E10`, so after merging, its entries are counted together with theirs.

## 7. Deliberately left without a term
- `mf_eb`, `mf_yb`, `mf_eb_w`, `mf_yb_w` (姥爷's brothers and their wives). Candidates seen: 外伯祖父 / 外叔祖父 (CN7, as "(外)伯祖父"), 伯外公, 大外公 (CN8), 大姥爷, 小姥爷, 大姥姥 (CN8's 北方 table). None is in 汉典 or Wiktionary, and they do not agree. The chart shows 姥爷的哥哥, 姥爷的嫂子, 姥爷的弟弟, 姥爷的弟媳.
- Off the chart: a sister's grandchildren (conflict 9).
- Not rules, but covered by `follow`: a spouse's grandparents, uncles and aunts; a husband's nephews and nieces; a wife's sisters' children.

## 8. Not covered
Dialects and other Chinese languages (D2); 儿化 spellings (婶儿 is listed once, 媳妇儿, 姨儿 are not); honorific reference to other people's relatives (令尊, 家父 …); terms for the deceased; half- and step-siblings; relatives beyond the chart (族兄, 再从 …); 干亲; regional slang for 连襟 beyond the note.

## 9. Least certain
- **D1**: 姥爷 / 姥姥, 婶子 and 姨妈 as headlines. Defensible from the dictionary labels, but a large part of the mainland would pick 外公 / 外婆, 婶婶 and (in the north) plain 姨.
- **伯祖父, 叔祖父, 伯祖母, 叔祖母** as headlines: dictionary-correct but bookish. Whether to show 伯公 / 叔公 (southern, 〈方〉 for 伯公) or a ranked 大爷爷 (northern, not in a dictionary) is a product decision.
- **舅公 / 舅婆 / 姨公** beside **姑奶奶 / 姨奶奶**: the set is not uniform (公/婆 against 爷爷/奶奶) because each word was taken from what the dictionaries have, not regularised. A northerner would say 舅爷, 舅奶奶, 姨爷爷; those are variants.
- **All 26 low rules**: FMF, FMM, MMF, MMM, SSSD, the six great-grandchildren through a daughter, DSW, DDH, ZSW, ZDH, 堂弟媳, 堂外甥, 堂外甥女, 表弟媳 (×2), 表妹夫 (×2), 姑姥爷, MMZH 姨公, 表姨 (×2).
- **`byName` and the 爸爸 / 妈妈 address for parents-in-law** mirror the zh-TW pack; CN3 supports the second, nothing read here states the first.
- **Regional notes** name the cities ZS lists; a city in a table is evidence that the word is used there, not that nothing else is.
- **汉典 is not 现汉.** If 《现代汉语词典》 can be consulted, the 〈方〉 labels on 外公, 外婆, 婶婶, 阿姨, 姑婆, 伯公, 伯婆 are the first thing to confirm.
- A few 汉典 glosses are visibly careless (舅爷, 姨姐, and 婶子 sense 1 "弟弟的妻子"); they were not relied on.
