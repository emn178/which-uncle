# Kinship terms research: Korean (한국어, standard South Korean)

Compiled 2026-12-10 for `kinship/src/packs/ko-KR.ts`. Every term in the pack is backed by a source that was opened during this research; where sources disagree the disagreement is recorded here and in the rule's `note`. No term was made up: where no source gives a word, the pack has no rule and the engine spells the path out.

No linguist or native speaker has reviewed this. Section 8 lists what is least certain.

## 0. How to read this file

Notation as in `kin-terms-research.md`: F father, M mother, B brother, Z sister, S son, D daughter, H husband, W wife; P parent, G sibling, C child, E spouse; `e`/`y` elder/younger. "(M)" / "(F)" after a kin code means the rule applies to a male / female speaker (`ego`).

Coverage: 149 rules: 114 high, 28 medium, 7 low. On the standard chart (158 positions) a male ego gets 115 `exact`, 14 `follow`, 1 `self`, 28 deliberately spelled out; a female ego gets 112 `exact`, 14 `follow`, 1 `self`, 31 spelled out (section 6).

## 1. Sources

| key | source | how it was opened |
|---|---|---|
| K1 | 국립국어원 『표준 언어 예절』 (2011), part I 「가정에서의 호칭, 지칭」. https://www.korean.go.kr/front/reportData/reportDataView.do?mn_id=207&report_seq=772 | The PDF is too large for the fetch tool, so the pages were read as images through the site's own preview viewer. Read: the summary of changes from 1992, and the tables and prose for parents, children, parents-in-law, spouses, siblings and their spouses, the husband's and the wife's siblings and their spouses, 숙질 (uncles, aunts, nephews, nieces), cousins, grandparents and grandchildren, 사돈. Not every page of every chapter was read (see section 8). |
| K2 | 국립국어원 『우리, 뭐라고 부를까요?』 (2020). https://www.korean.go.kr/front/etcData/etcDataView.do?mn_id=208&etc_seq=648 | PDF text extracted and read in full (chapters 1 to 8). |
| KS:단어 | 국립국어원 《표준국어대사전》, one entry. | Search-result page per headword. That page shows the headword's **first sense only**; the full entry view returned nothing to the client used. So a `KS:` citation vouches for sense 1 only. |
| KU:단어 | 국립국어원 《우리말샘》, one entry. | Search-result page per headword, which lists all senses. Used where the needed meaning is a later sense (올케 = 남동생의 아내, 큰아버지 = any elder brother of father, 형님 = 손위 시누이 …) or the word is not a 표준국어대사전 headword. 우리말샘 is an open dictionary: part expert-reviewed, part user-contributed. |
| K3 | ko.wikipedia 「계촌법」 (rev 42253900) | Article text. Used only as an outside cross-check for degrees and Sino-Korean terms. |
| K4 | ko.wikipedia 「사촌」 (rev 42857031) | Article text. |
| K5 | ko.wikipedia 「한국의 근친간 호칭법」 (rev 41458097) | Article text. Traditional and formal forms; weakly sourced, so it never carries a rule by itself. |

**Independence caveat.** K1, K2, KS and KU are all published by the same body (국립국어원). "high" in this pack therefore mostly means "the NIKL guide and an NIKL dictionary agree", which is agreement between the prescriptive standard and the standard dictionary, not between independent observers. Wikipedia is the only outside source. Usage surveys (for example the survey behind K2) were not read separately.

Tried and not used: 한국어기초사전 (krdict URL returned 404), 온라인가나다 (search does not filter), a 2018 새국어생활 article (scanned images, not readable), the full 표준국어대사전 entry view (empty response).

## 2. Decisions

**D1. `term` is the 지칭어, `address` is the 호칭어.** Korean separates what you call a relative to others (지칭) from what you say to their face (호칭) more sharply than Chinese or English. `term` is the word from the "그 밖의 사람에게" (to outsiders) row of the K1 tables, i.e. the word that identifies the relation: 시아버지, 처남, 사촌 형, 며느리. `address` is the 호칭 where it differs: 아버님, 형님, 형, 아가. This matches the zh-TW pack (公公 / 爸爸). Consequence: the chart, which shows `address[0]` as the everyday word, shows 형님 for a wife's elder brother and 형 for every elder male cousin.

**D2. Placeholder forms are not `address`.** "○ 서방" (surname + 서방), "○○ 아빠", "○○ 씨" contain a name, so they are in `variants` or `note`, never in `address`.

**D3. `byName`** is set for younger siblings, children, grandchildren, nephews and nieces, younger cousins, as K1 and K2 both say these are called by name.

**D4. `pack.words` for siblings.** One fixed word per relation cannot follow the speaker's sex (형/오빠, 누나/언니), and inside a spelled-out path the "speaker" is the previous person, whose sex the engine does not pass to `words`. The pack uses the dictionary's own neutral wording: B 남자 형제, Z 여자 형제, eB 손위 남자 형제, yB 남동생, eZ 손위 여자 형제, yZ 여동생. Result: "외할머니의 손위 남자 형제". Correct but stiff; a Korean speaker would say "외할머니의 오빠". In practice most spelled-out paths start from a rule (사촌 누나의 남편), so the stiff words appear rarely.

**D5. `ordinals` / `ranked`.** K1 and K2 give 첫째/둘째 큰아버지 and 첫째/둘째 … 고모, 이모. `ranked` is set only on FeB, FeBW, FZ, MZ. It is **not** set on 작은아버지: Korean counts father's younger brothers from father downward ("아버지 바로 아래 동생 = 첫째 작은아버지", K2), while the engine ranks among all brothers. 막내 (the youngest) cannot be expressed either.

**D6. 2020 guide versus tradition.** K2 does not replace the traditional terms; it adds permitted alternatives. The pack keeps the traditional term as `term`/`address` and records the 2020 alternative in `note` (and in `variants` where it is a single word).

**D7. Spouse's grandparents, uncles and aunts have no rules.** K1's principle: call them what the spouse calls them; prefix 시- / 처- only when identifying them to others (시할아버지, 시삼촌, 처삼촌, 시고모, 처고모 … exist in 우리말샘). The engine's `follow` does exactly the first half, so those 14 chart positions are left to it. Limitation: `follow` shows the spouse's plain word (할아버지), not the -님 form a spouse-in-law is expected to use (할아버님, K2), and never the 시-/처- reference word.

## 3. What the sources say, and what the pack does

### Lineal
- F 아버지 / M 어머니; address 아버지·아빠 / 어머니·엄마. K1 (2011) newly allowed 아빠/엄마 for adults in informal settings; K2 agrees.
- FF 할아버지, FM 할머니 (친- only when contrasting). MF 외할아버지, MM 외할머니; K1: addressed as 할아버지/할머니, usually without 외-. K2: many families drop 외- or say "place name + 할머니".
- FFF/FFM 증조할아버지/증조할머니 (KS, K1), FFFF/FFFM 고조할아버지/고조할머니 (KS).
- FMF 진외조부, FMM 진외조모 (KS: 아버지의 외조부/외조모; K1: 진외할아버지/진외조부). Medium: Sino-Korean, rarely spoken; 진외할아버지 also covers father's mother's brother in K1.
- MFF 외증조할아버지 (K1; KU; KS has 외증조부 "어머니의 할아버지"). High.
- MFM 외증조할머니. **Conflict:** KS 외증조모 = 어머니의 할머니, K1 agrees, but KU defines 외증조할머니 as 어머니의 **외**할머니. Medium.
- MMF 외외증조할아버지, MMM 외외증조할머니: K1 only; no dictionary entry; KU's 외증조할머니 sense conflicts. Low.
- S 아들, D 딸, SS 손자, SD 손녀, DS 외손자, DD 외손녀 (K2: 손자/손녀 also fine for a daughter's children).
- SSS 증손자, SSD 증손녀, SSSS 고손자, SSSD 고손녀. **Conflict:** KS treats 고손자 and 현손 as synonyms (son of 증손자); K3 lists 고손 as the 4th and 현손 as the 5th generation. The pack follows the dictionary.
- DSS 외증손 (KU only). Low.
- SSW 손자며느리 (손부), SDH 손녀사위 (손서): KS. No word found for a daughter's child's spouse.

### Siblings and their spouses (speaker's sex matters)
- eB 형 (M) / 오빠 (F); eZ 누나 (M) / 언니 (F); yB 남동생, yZ 여동생 (by name; 동생; 아우 is old-fashioned per K2).
- eBW: 형수, address 형수님·아주머니 (M); 새언니, address 새언니·언니, also 올케언니, 올케 (F).
- yBW: 제수, address 제수씨 (M); 올케 (F).
- eZH: 매형, also 자형, 매부 (M; K1: 매형 central, 자형 southern, both standard); 형부 (F).
- yZH: 매제, also 매부, ○ 서방 (M; 매제 added in 2011); 제부, ○ 서방 (F; 제부 added in 2011).

### Nephews, nieces
- GS/GD 조카, by name. Sino-Korean reference words depend on the speaker: 생질/생질녀 for a man's sister's children, 이질/이질녀 for a woman's sister's children (K1, KS). Recorded as `formal`.
- GSW 조카며느리 (질부), address 아가·새아가; GDH 조카사위 (질서), ○ 서방.
- BCS 종손자, BCD 종손녀 (KS: 형이나 아우의 손자/손녀). Medium: dictionary only; not in either guide. 조카손자/조카손녀 are not 표준국어대사전 headwords and were not used. No word found for a sister's grandchildren.

### Parents' siblings
- FeB 큰아버지 (K1: every elder brother of father; 백부 only the eldest), FyB 작은아버지 (삼촌 if unmarried; 숙부), FeBW 큰어머니, FyBW 작은어머니 (숙모), FZ 고모, FZH 고모부 (고숙), MB 외삼촌 (외숙), MBW 외숙모, MZ 이모, MZH 이모부 (이숙).
- **Difference:** K2 calls father's elder sister 큰고모 and younger sister 작은고모; KS defines 큰고모 as the eldest of the 고모들. Both noted; the pack shows plain 고모.
- K2: some families drop 외- (삼촌, 숙모).

### Cousins
- K1 tables: addressed exactly like siblings (형, 오빠, 누나, 언니, or by name); identified to others as 사촌 형 … (father's brothers' children), 고종사촌 형 / 고종형 … (father's sisters'), 외사촌 형 … (mother's brothers'), 이종사촌 형 / 이종형 … (mother's sisters'). KS/KU define 사촌, 고종사촌, 외사촌, 이종사촌 the same way.
- **Conflict:** K4 (Wikipedia) and older usage swap 내종/외종; KU says the modern sense is 내종 = 고종, 외종 = 외사촌. The pack avoids 내종/외종 as terms.
- Cousin's spouse: KS 형수 says "친형수가 아닐 때는 육촌 형수, 사촌 형수, 이종 형수, 고종 형수 등과 같이 촌수를 따져 이른다", so only FBeSW (M) 사촌 형수, FZeSW (M) 고종 형수, MZeSW (M) 이종 형수 have rules (medium). 외사촌 형수 is not in that list and was not added.
- Cousin's children: FBSS 당질 (종질), FBSD 당질녀 (KS: 사촌 형제의 아들/딸), MBCS 외종질 (KS: 외사촌의 아들). Medium, Sino-Korean; everyday speech uses the name or "오촌 조카". 내종질, 고종질, 이종질, 외종질녀 are not headwords, so those positions have no rule.

### Grandparents' siblings
- FFeB 큰할아버지, FFyB 작은할아버지 (종조부), wives 큰할머니/작은할머니 (종조모); FFZ 고모할머니 (대고모, 왕고모), FFZH 고모할아버지 (대고모부); FMZ 이모할머니, FMZH 이모할아버지: K1, K2 and KS agree. High.
- FMB 진외종조부 (KS: 아버지의 외삼촌; K1 also 진외할아버지), FMBW 진외종조모 (K1 only). Medium.
- MFeB 큰외할아버지, MFyB 작은외할아버지 and wives 큰외할머니, 작은외할머니: K1 only; not in either dictionary. Medium.
- MFZ, MFZH, MMZ, MMZH: **Conflict.** K1 says there is no special term on the mother's side ("특별한 지칭이 없는 실정"); K2 gives 고모할머니 / 이모할머니 and their husbands for "할아버지의/할머니의 여자 형제" without separating sides; KS defines 고모할머니 as 아버지의 고모 only. Pack: K2's words, low.
- MMB, MMBW: nothing in any source. No rule.

### Parents' cousins (not on the standard chart)
FFBS 당숙 (종숙), FFBSW 당숙모, FFBD 당고모 (종고모), FFBDH 당고모부: K2 and KS. MFBS 외당숙 (외종숙), MFBSW 외당숙모: KS only (medium).

### Husband's family (female speaker)
HF 시아버지 / 아버님; HM 시어머니 / 어머님 (K1 also accepts 어머니); HeB 시아주버니 / 아주버님 (시숙); HyB 시동생 / 도련님 (unmarried), 서방님 (married); HeZ 시누이 / 형님; HyZ 시누이 / 아가씨, 아기씨; HeBW 큰동서 / 형님 (맏동서 = wife of the eldest only); HyBW 동서; HeZH 아주버님; HyZH 서방님; husband's nephews and nieces: 조카, as the husband says (시조카 in KU).
- 2011 change: for HeZH, 1992 allowed 아주버님 and 서방님; 2011 allows only 아주버님.
- K2 alternatives: ○○ 씨, child's name + 삼촌/고모, 언니 for 형님, 매형님/매부님/매제님 for sisters-in-law's husbands.

### Wife's family (male speaker)
WF 장인 / 장인어른, 아버님; WM 장모 / 장모님, 어머님; WeB 처남 / 형님 (traditional address was 처남; KS itself defines 처남 sense 1 as a wife's elder brother who is younger than the speaker); WyB 처남; WeZ 처형; WyZ 처제; WeBW 처남댁 / 아주머니; WyBW 처남댁; WeZH 동서 / 형님 (동서 if younger than me); WyZH 동서, ○ 서방; WGC 처조카.
- K2: both sets of parents may simply be called 아버지/어머니; 처남님/처제님 for older juniors.

### Children's spouses and their parents
SW 며느리 / 아가, 새아가; DH 사위, ○ 서방 (K2: names are now common); CEF 바깥사돈 (밭사돈) / 사돈어른, 사돈; CEM 안사돈 / 사부인 (사돈 between mothers).

### Step relations
FW 새어머니 (계모), MH 새아버지 (계부), ES 의붓아들, ED 의붓딸: dictionary only (medium). The guides do not cover them.

## 4. Changes between the guides
- 1992 → 2011 (K1 p.5): 아빠/엄마 for adults allowed; 매제, 제부, 시숙, 처남댁 added; 남편 누나의 남편 → 아주버님 only; 고모할머니 accepted (formerly children's speech).
- 2011 → 2020 (K2): descriptive rather than prescriptive. Allows 아버지/어머니 for parents-in-law, names or ○○ 씨 for younger in-laws, dropping 외-, 손자/손녀 for 외손주, -님 on junior-rank terms for older people, 사돈/사돈어른 regardless of sex.

## 5. Engine limitations met (engine not changed)
1. `words` has one word per relation, so 형/오빠 and 누나/언니 cannot follow the speaker inside a spelled-out path (D4).
2. `ranked` counts among all same-sex siblings; 작은아버지 is counted from father downward, and 막내 does not exist (D5).
3. `address` cannot hold a pattern with a name in it (○ 서방, ○○ 아빠), nor a condition: 도련님 (unmarried) versus 서방님 (married) are both listed and the chart shows the first.
4. Rules cannot depend on the age of ego against a non-sibling: "처남 instead of 형님 if he is younger than me", "올케 instead of 새언니 if she is younger" stay in notes.
5. `follow` gives the spouse's own word, not the -님 form or the 시-/처- reference word (D7).
6. One `formal` per rule: for a man's sister's child the rule had to be split by `ego` to carry 생질 versus 이질.
7. A `low` rule still labels its position `exact`; the reader only sees the doubt through the confidence mark.

## 6. Deliberately left without a term
Standard-chart positions with no rule (spelled out):
- `mm_b`, `mm_b_w`: mother's mother's brother and his wife. No source.
- Cousins' spouses: `tang_e_d_h`, `tang_y_s_w`, `tang_y_d_h`, `biao_g_d_h`, `biao_j_d_h`, `biao_j_s_w`, `biao_y_d_h`; for a female ego also `tang_e_s_w`, `biao_g_s_w`, `biao_y_s_w`. Dictionaries have 종수, 종매부 (Sino-Korean, male-speaker), but neither guide covers cousins' spouses and the natural spoken form is the description itself.
- Cousins' children other than 당질/당질녀/외종질: `tang_*_d_s/d`, `biao_g_*`, `biao_j_d_d`, `biao_j_s_d`, `biao_y_*`. Not dictionary headwords.
- `sd_s`, `sd_d`, `ds_d`, `dd_s`, `dd_d`: great-grandchildren through a daughter or granddaughter. Not dictionary headwords (외증손 exists in KU only, for DSS).

## 7. Not covered
Regional and dialect forms (other than 매형/자형), North Korean usage, 촌수 beyond 5촌 (육촌, 재종 …), honorific reference to other people's relatives (춘부장, 자당 …), terms for the deceased (선친 …), half-siblings and step-siblings, 사돈 beyond the children's parents-in-law (사장어른, 사돈총각 …), 시-/처- reference words for a spouse's elders.

## 8. Least certain
- All "low" rules: MMF, MMM, DSS, MFZ, MFZH, MMZ, MMZH.
- 큰외할아버지 and the other 외- great-uncles: one source (K1), no dictionary.
- 종손자/종손녀, 당질, 외종질, 외당숙: real dictionary words, but bookish; whether they should be shown at all rather than "조카의 아들" is a product decision.
- The choice of 매형 over 자형, and 새언니 over 올케언니, as the headline term is a judgement; both are standard.
- `KS:` citations cover first senses only; later senses were confirmed through 우리말샘 and cited as `KU:`.
- K1 was read page by page from images; the parent/child/spouse chapters were sampled rather than read in full, so finer points there (for example every listed 지칭 by listener) are not captured.
