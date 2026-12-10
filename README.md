# 叫人 Which Uncle?

**Live: https://which-uncle.emn178.com/en/** · [繁體中文](https://which-uncle.emn178.com/zh-tw/) · [简体中文](https://which-uncle.emn178.com/zh-cn/) · [日本語](https://which-uncle.emn178.com/ja/) · [한국어](https://which-uncle.emn178.com/ko/)

Hosted on AWS Amplify; the same site also answers at its Amplify address, https://which-uncle.amplify.app/en/.

You are told "say hello to your 舅舅", and you do. But who is he to you? In languages that split relatives finely, people often know the word for someone long before they know the relationship behind it. English has one word, *uncle*; Taiwanese Mandarin needs five: 伯父, 叔叔, 舅舅, 姑丈, 姨丈, depending on whose brother he is, whether he is older or younger than your parent, and whether he married in.

Which Uncle? puts every kinship term back on the family chart, so you can see which relationship each word stands for, and compare it with another language on the same chart. It covers Taiwanese Mandarin, Mainland Mandarin, American English, Japanese and Korean.

It is for two kinds of people:

- **Those inside a fine-grained system** who use the terms without being sure what they mean. Look up 舅舅 and the chart shows where he stands: mother's brother.
- **Those crossing between systems**: a partner marrying into a family that speaks another language, or anyone learning one. The same chart shows both sets of terms side by side.

長輩說「叫舅舅」，你叫了，但舅舅到底是你的誰？這張家族圖把每個稱呼放回它的位置，讓你看見稱呼背後是哪一條關係，還能和另一種語言的叫法並排對照。可以直接看圖、用稱呼或關係去查，也可以建立自己的家族圖分享給家人。

## What it does

**The standard chart.** 158 positions: four generations up, four down, both sides of the family and my spouse's. Pan and zoom, fold any branch, or keep only first- or second-degree relatives. Tap a box to see both directions (what I call them, what they call me), the spoken and written forms, notes and sources. Switch "me" between a man and a woman and the terms others use for me change with it.

**Two languages side by side.** Turn on the comparison and each box shows both languages' terms: 姑丈 beside *uncle*, 외삼촌 beside 舅舅. This is where you see how differently two cultures cut up the same family, and it is what a foreign spouse or a language learner needs: the word they must say, next to the word they already know. Mandarin in Taiwan and in mainland China can be compared the same way.

**Ask in words.** Type a term (舅媽, uncle) or a relationship (媽媽的弟弟, mother's brother), or press the buttons under the search box to build one a link at a time: father → father → older sister → daughter. The term is worked out from the path itself, so relatives the chart has no room for still get an answer, along with what they call me back. As the chain grows, the people it passes light up on the chart and the view follows.

**My family.** Start from just me and add the people I actually have: parents, siblings, partners, children, with nicknames and birth order (大伯, 二舅). The chart then shows what I call each of them. The standard chart tells you what a 舅舅 is; this one tells you who *my* 大舅 is. A relationship worked out in the search box can be added in one step, with everyone on the way.

**Share it.** Sign in with a code sent by email to keep the family in the cloud, then send the family one link. They open it without an account and can stand in anyone's place: my mother opens the same chart and sees what *she* calls each person. Whoever opens the link can also copy the family as their own, re-centred on themselves: nicknames come along, relatives they have no term for (a sister's in-laws, say) are left out unless they ask for them, and the copy is theirs to edit.

## How it differs from what exists

Kinship calculators are common, and good ones exist. Before writing this section I looked at about twenty tools in Chinese, English, Japanese and Korean (web pages and app-store listings; the apps were not installed). What I can say from that:

- The best-known Chinese calculator answers one relationship at a time, in text. Here the whole chart is on screen and the path to the person lights up.
- I found none that puts two languages' terms side by side on the same chart.
- I found none that shows a source or a confidence level for each term.

Looking a term up to get the relationship, regional variants and sharing by link all exist elsewhere, and the established Chinese calculators go much deeper into Chinese terms than this does.

Family-tree apps with kinship terms exist too, and from what I saw they are built to record a family: many fields to fill in for each person, and room for step-parents, remarriage and other complicated ties. "My family" here deliberately keeps only what a term depends on (where someone stands, a nickname, who is older), so that a family has a chart of who is who and what to call them within a few minutes, with no account needed to start.

That simplicity has a cost. **Step-relatives, remarriage, half-siblings and adoption are not supported**: each person has one spouse and one pair of parents.

## How the terms were compiled

The terms were compiled by AI and checked entry by entry against public sources: Taiwan Ministry of Education dictionaries and their kinship tables, the American Heritage Dictionary, genealogical references, Wikipedia and Wiktionary. **No linguist has reviewed them, and there may be mistakes.**

- 162 rules for Taiwanese Mandarin, 160 for Mainland Mandarin, 52 for American English, 74 for Japanese and 149 for Korean. Every rule carries its sources and a confidence level, and both are shown in the page.
- Where sources disagree the term is marked as contested and the other readings are listed.
- Where no established term was found, the relationship is spelled out instead of given an invented word.

The notes behind the data are in [`research/kin-terms-research.md`](research/kin-terms-research.md).

Not covered: Taiwanese Hokkien, Hakka and Indigenous languages (each has its own system); step-, adoptive and half relations; most fourth-degree relatives on the drawn chart.

## How it is built

| Folder | What is in it |
|---|---|
| `kinship/` | The engine, in plain TypeScript with no dependencies: paths between relatives, rule matching, the five term packs, the standard chart, folding, search, and the chain calculator. 144 tests on `node:test`. |
| `web/` | The page: React and Vite. The map, the layout of the chart, the panels, sign-in and cloud save. |
| `migrations/` | The database: one table and one function. |
| `amplify.jsonc` | The whole AWS setup: how to build, and which sign-in methods are on. |
| `research/` | Source notes for the term data. |

It runs on **AWS Amplify** (Gen 3), on the free Basic plan:

- **Hosting** serves the built page from the CDN.
- **Sign-in** is Amplify's, with a one-time code by email, so nobody keeps a password.
- **Postgres** holds one row per family. Row level security lets only the owner read or write it.
- **The share link** goes through one `security definer` function that returns exactly the family whose secret id you hold, and never the owner's id. The table itself stays owner-only, so nobody can list other people's families.

No real names are asked for. A family is relationships and nicknames.

## Running it

Needs Node 22.18 or newer (the TypeScript files run directly).

Install:

```bash
npm ci && npm --prefix web ci
```

Run the tests:

```bash
npm test
```

Start the page. Without a backend it works from the browser alone: everything except sign-in and sharing.

```bash
npm run dev
```

To run it with sign-in and the database on your machine, use Amplify's local stack (needs Docker and the AWS CLI). It starts Postgres, sign-in and a mailbox that catches the sign-in emails, applies the migration, and starts the page against them:

```bash
aws amplifygen3 local run
```

To put it on your own AWS account:

```bash
aws amplifygen3 create
```

```bash
aws amplifygen3 deploy
```

## Credits

Built with Claude (Anthropic) as an AI coding assistant, using the Amplify skill from the AWS Agent Toolkit. The AI also researched and compiled the term data, as described above.

[relationship.js](https://github.com/mumuy/relationship) (MIT) was used as a cross-check for some Mandarin terms; none of its code or data is included.

## Licence

[MIT](LICENSE)
