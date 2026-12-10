// Node size from the words themselves. Every node on the chart is the same size, so the
// size has to suit the longest term of whatever language is showing. The terms are set
// in a hidden copy of the nodes at a few widths; the narrowest width at which no word
// sticks out and no term needs more than two lines wins, and the height is whatever the
// tallest node then needs. A new language needs no numbers of its own.

export interface NodeText {
  main: string;
  mainClass: string;
  mainLang: string;
  sub?: string;
  subClass?: string;
  subLang?: string;
  /** A nickname under the term: one line, cut short if long, so it only adds height. */
  nick?: string;
}

const WIDTHS = [82, 94, 106, 118, 130, 142, 154, 166];
const MIN_H = 88;
const MAX_LINES = 2;

export function fitNodes(texts: NodeText[]): { w: number; h: number } {
  // The same words measure the same: keep one node per distinct pair.
  const unique = [...new Map(texts.map((t) => [`${t.mainClass}|${t.main}|${t.subClass}|${t.sub}|${t.nick ? 1 : 0}`, t])).values()];
  const host = document.createElement('div');
  host.className = 'node-measure';
  const nodes = unique.map((t) => {
    const node = document.createElement('div');
    node.className = 'node';
    const avatar = document.createElement('span');
    avatar.className = 'avatar';
    node.append(avatar);
    const spans: HTMLElement[] = [];
    for (const [text, cls, lang] of [
      [t.main, t.mainClass, t.mainLang],
      [t.sub, t.subClass, t.subLang],
    ]) {
      if (!text) continue;
      const span = document.createElement('span');
      span.className = cls!;
      span.lang = lang!;
      span.textContent = text;
      node.append(span);
      spans.push(span);
    }
    if (t.nick) {
      const nick = document.createElement('span');
      nick.className = 'nick';
      nick.textContent = t.nick;
      node.append(nick);
    }
    host.append(node);
    return { node, spans };
  });
  document.body.append(host);

  let best = { w: WIDTHS[WIDTHS.length - 1], h: MIN_H };
  for (const w of WIDTHS) {
    host.style.setProperty('--w', `${w}px`);
    let fits = true;
    let h = MIN_H;
    for (const { node, spans } of nodes) {
      for (const span of spans) {
        const style = getComputedStyle(span);
        const lines = Math.round(span.offsetHeight / parseFloat(style.lineHeight));
        if (span.scrollWidth > span.clientWidth + 1 || lines > MAX_LINES) fits = false;
      }
      h = Math.max(h, node.offsetHeight);
    }
    best = { w, h };
    if (fits) break;
  }
  host.remove();
  return best;
}
