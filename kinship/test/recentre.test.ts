import { test } from 'node:test';
import assert from 'node:assert/strict';
import { labelFor, relate } from '../src/engine.ts';
import type { Sex } from '../src/engine.ts';
import { cleanEdits, familyOf, noEdits, reach, recentre } from '../src/my-family.ts';
import type { AddRel, Edits } from '../src/my-family.ts';
import { zhTW } from '../src/packs/zh-TW.ts';
import { koKR } from '../src/packs/ko-KR.ts';

/** Builds a family by walking out from me, the way the page does. */
function build(paths: Array<[AddRel[], ('e' | 'y')?, string?]>): { edits: Edits; at: Record<string, string> } {
  let edits = noEdits();
  const at: Record<string, string> = {};
  for (const [links, age, name] of paths) {
    const r = reach(edits, links, age)!;
    assert.ok(r, links.join('.'));
    edits = r.edits;
    at[links.join('.')] = r.id;
    if (name) edits = { ...edits, names: { ...edits.names, [r.id]: name } };
  }
  return { edits, at };
}

// Me (a man) with a wife and a son, an older sister with her husband, his parents and their daughter,
// a younger sister, both parents, father's older brother with a son older than me and a daughter
// younger, mother's younger brother, father's father, and my wife's father and older brother.
const big = build([
  [['f'], undefined, '老爸'], [['m']], [['ez'], undefined, '大姊'], [['yz'], undefined, '小妹'], [['sp']], [['s']],
  [['ez', 'sp']], [['ez', 'd']], [['ez', 'sp', 'f']], [['ez', 'sp', 'm']],
  [['f', 'eb']], [['f', 'eb', 's'], 'e', '阿明'], [['f', 'eb', 'd'], 'y'], [['f', 'f']],
  [['m', 'yb'], undefined, '小舅'], [['sp', 'f']], [['sp', 'eb']],
]);

/** Every pair of people carried over stands in the same relationship as before. */
function sameFamily(edits: Edits, sex: Sex, who: string, keep?: Parameters<typeof recentre>[3]) {
  const before = familyOf(edits, sex);
  const r = recentre(edits, sex, who, keep)!;
  assert.ok(r);
  const after = familyOf(r.edits, r.sex);
  const kept = Object.keys(r.ids);
  assert.equal(after.people.length, kept.length, 'everyone carried over is there, and no one else');
  const say = (steps: ReturnType<typeof relate>) => steps?.map((s) => (s.age ?? '') + s.rel).join('.');
  for (const a of kept) {
    assert.equal(after.people.find((p) => p.id === r.ids[a])!.sex, before.people.find((p) => p.id === a)!.sex, `sex of ${a}`);
    for (const b of kept) {
      assert.equal(say(relate(after, r.ids[a], r.ids[b])), say(relate(before, a, b)), `${a} → ${b}`);
      assert.equal(labelFor(after, r.ids[a], r.ids[b], zhTW).term, labelFor(before, a, b, zhTW).term, `${a} calls ${b}`);
    }
  }
  return { r, before, after };
}

test('the family copied around my younger sister is the same family', () => {
  const { r, after } = sameFamily(big.edits, 'M', big.at.yz);
  assert.equal(r.sex, 'F');
  assert.equal(r.dropped.length, 0);
  const call = (old: string) => labelFor(after, 'me', r.ids[old], zhTW).term;
  assert.equal(call('me'), '哥哥');
  assert.equal(call(big.at.ez), '姊姊');
  assert.equal(call(big.at.sp), '嫂嫂');
  assert.equal(call(big.at['ez.sp']), '姊夫');
  assert.equal(call(big.at.s), '姪子');
  assert.equal(call(big.at['ez.d']), '外甥女');
  assert.equal(call(big.at['f.eb']), '伯父');
  assert.equal(call(big.at['m.yb']), '舅舅');
  assert.equal(call(big.at['f.eb.s']), '堂哥');
  assert.equal(call(big.at['f.f']), '爺爺');
});

test('nicknames come along, on the right people', () => {
  const r = recentre(big.edits, 'M', big.at.yz)!;
  assert.equal(r.edits.names[r.ids[big.at.f]], '老爸');
  assert.equal(r.edits.names[r.ids[big.at.ez]], '大姊');
  assert.equal(r.edits.names[r.ids[big.at['m.yb']]], '小舅');
  assert.equal(r.edits.names.me, '小妹');
  assert.equal(Object.keys(r.edits.names).length, Object.keys(big.edits.names).length);
});

test('it holds whoever becomes the centre, and for a woman\'s family too', () => {
  for (const sex of ['M', 'F'] as Sex[]) {
    for (const p of familyOf(big.edits, sex).people) sameFamily(big.edits, sex, p.id);
  }
});

test('copying back again gives the family first drawn', () => {
  const there = recentre(big.edits, 'M', big.at['f.eb.s'])!;
  const back = recentre(there.edits, there.sex, there.ids.me)!;
  const first = familyOf(big.edits, 'M');
  const again = familyOf(back.edits, back.sex);
  for (const a of first.people) {
    const to = back.ids[there.ids[a.id]];
    assert.equal(labelFor(again, 'me', to, zhTW).term, labelFor(first, 'me', a.id, zhTW).term, a.id);
  }
});

test('people the new centre has no word for can be left behind', () => {
  const named = (family: ReturnType<typeof familyOf>, id: string) => ['exact', 'ambiguous', 'follow'].includes(labelFor(family, big.at.yz, id, zhTW).status);
  const { r, after } = sameFamily(big.edits, 'M', big.at.yz, named);
  // My wife's father and brother, and my sister's husband's parents, are nobody to my younger sister.
  assert.deepEqual([...r.dropped].sort(), [big.at['ez.sp.f'], big.at['ez.sp.m'], big.at['sp.eb'], big.at['sp.f']].sort());
  assert.ok(r.ids[big.at['ez.sp']] && r.ids[big.at.sp], 'the husband and the wife themselves stay');
  for (const p of after.people) assert.notEqual(labelFor(after, 'me', p.id, zhTW).status, 'unrelated', p.id);
});

test('someone kept beyond a person with no word keeps the way to them', () => {
  // Only my sister's husband's mother is wanted: he comes along too, his father does not.
  const only = (_: unknown, id: string) => id === big.at['ez.sp.m'];
  const r = recentre(big.edits, 'M', big.at.yz, only)!;
  assert.deepEqual(Object.keys(r.ids).sort(), [big.at.yz, big.at.ez, big.at['ez.sp'], big.at['ez.sp.m']].sort());
});

test('older and younger stay as the chart had them', () => {
  const r = recentre(big.edits, 'M', big.at.yz)!;
  const after = familyOf(r.edits, r.sex);
  // The cousin older than me is older than my younger sister; in Korean she calls him 오빠, not 형.
  assert.equal(labelFor(after, 'me', r.ids[big.at['f.eb.s']], koKR).rules[0].address?.[0], '오빠');
  const c = recentre(big.edits, 'M', big.at['f.eb.d'])!;
  const hers = familyOf(c.edits, c.sex);
  assert.equal(labelFor(hers, 'me', c.ids.me, zhTW).term, '堂哥');
  assert.equal(labelFor(hers, 'me', c.ids[big.at['f.eb.s']], zhTW).term, '哥哥');
});

test('what comes out is a family the page accepts as stored', () => {
  const r = recentre(big.edits, 'M', big.at.yz)!;
  assert.deepEqual(cleanEdits(JSON.parse(JSON.stringify(r.edits))), r.edits);
  assert.equal(recentre(big.edits, 'M', 'nobody'), null);
  const alone = recentre(noEdits(), 'F', 'me')!;
  assert.deepEqual(alone.edits, noEdits());
  assert.equal(alone.sex, 'F');
});

test('a wife who copies her husband\'s family numbers his older brothers', () => {
  // Three older brothers and a wife: 大哥, 二哥, 三哥 to him; 大伯, 二伯, 三伯 to her.
  const edits: Edits = { ...noEdits(), added: [
    { id: 'x1', of: 'me', rel: 'eb' }, { id: 'x2', of: 'me', rel: 'eb' }, { id: 'x3', of: 'me', rel: 'eb' }, { id: 'x4', of: 'me', rel: 'sp' },
    { id: 'x5', of: 'x4', rel: 'eb' }, { id: 'x6', of: 'x4', rel: 'eb' },
  ] };
  const his = familyOf(edits, 'M');
  const sorted = (ids: string[]) => ids.sort((a, b) => his.people.find((p) => p.id === a)!.birth! - his.people.find((p) => p.id === b)!.birth!);
  const brothers = sorted(['x1', 'x2', 'x3']);
  assert.deepEqual(brothers.map((id) => labelFor(his, 'me', id, zhTW).term), ['大哥', '二哥', '三哥']);
  assert.deepEqual(brothers.map((id) => labelFor(his, 'x4', id, zhTW).term), ['大伯', '二伯', '三伯']);
  assert.deepEqual(sorted(['x5', 'x6']).map((id) => labelFor(his, 'me', id, zhTW).term), ['大舅子', '二舅子']);
  const r = recentre(edits, 'M', 'x4')!;
  const hers = familyOf(r.edits, r.sex);
  assert.deepEqual(brothers.map((id) => labelFor(hers, 'me', r.ids[id], zhTW).term), ['大伯', '二伯', '三伯']);
  // One older brother alone keeps the plain word.
  const one: Edits = { ...noEdits(), added: [{ id: 'x1', of: 'me', rel: 'eb' }, { id: 'x2', of: 'me', rel: 'sp' }] };
  assert.equal(labelFor(familyOf(one, 'M'), 'x2', 'x1', zhTW).term, '大伯');
});
