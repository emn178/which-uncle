# 叫人 Which Uncle?

見到親戚不知道怎麼叫？這是一張以「我」為中心的親屬稱謂圖：往上四代、往下四代，加上另一半的家人。每一格是一個親屬位置，寫的是我該怎麼稱呼那個位置的人。

A kinship chart centred on *me*: four generations up, four down, plus my spouse's family. Every box shows what I call the person in that position. English has one word, *uncle*, where Taiwanese Mandarin needs five (伯父, 叔叔, 舅舅, 姑丈, 姨丈) — switch language or turn on the comparison to see how the two systems carve up the same family.

## What it does

- A full-screen chart you can pan and zoom, 143 positions, coloured by side of the family.
- Tap a box to see both directions: what I call them and what they call me, with spoken and written forms, notes and sources.
- Switch "me" between a man and a woman; the terms others use for me change with it.
- Search by any term (舅媽, 阿公, uncle) or by relationship (媽媽的弟弟).
- Fold branches down (descendants) or up (a person's elders and their side).
- Taiwanese Mandarin and American English, side by side if you like.

## How the terms were compiled

The terms were compiled by AI and checked entry by entry against public sources: Taiwan Ministry of Education dictionaries and their kinship tables, the American Heritage Dictionary, genealogical references, Wikipedia and Wiktionary. **No linguist has reviewed them.** Every rule carries its sources and a confidence level; where sources disagree the term is marked as contested, and where no established term was found the relationship is spelled out instead of given an invented word. The notes behind the data are in [`research/kin-terms-research.md`](research/kin-terms-research.md).

Not covered yet: Taiwanese Hokkien, Hakka and Indigenous languages; step-, adoptive and half relations; most fourth-degree relatives.

## Layout

| Folder | What is in it |
|---|---|
| `kinship/` | The engine (paths between relatives, rule matching), the two term packs, the standard chart, folding and search. No dependencies; tests use `node:test`. |
| `web/` | The page: React + Vite, the map, layout of the chart, the info panel. |
| `research/` | Source notes for the term data. |

## Running it

Needs Node 22.18 or newer (TypeScript files run directly).

```bash
cd kinship && npm test
```

```bash
cd web && pnpm install && pnpm dev
```

## Credits

Built with the help of Claude (Anthropic) as an AI coding assistant, including the research and compilation of the term data.
