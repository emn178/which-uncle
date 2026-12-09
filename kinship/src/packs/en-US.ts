import type { Pack, Rule } from '../engine.ts';

// American English.
// Every rule with a `confidence` was checked against the sources listed in
// research/kin-terms-research.md; source keys resolve through sources.ts.
// Relatives with no conventional American term (a cousin's spouse, a nephew's
// wife, a child's parents-in-law) have no rule and are spelled out instead.

type Conf = Rule['confidence'];
const r = (kin: string, term: string, confidence: Conf, sources: string[], extra: Partial<Rule> = {}): Rule => ({
  kin, term, confidence, sources, ...extra,
});

const GREAT_GRAND = 'Both great- and grand- forms are standard.';

export const enUS: Pack = {
  id: 'en-US',
  name: 'American English',
  selfTerm: 'me',
  joiner: "'s ",
  words: {
    F: 'father', M: 'mother', B: 'brother', Z: 'sister', S: 'son', D: 'daughter', H: 'husband', W: 'wife',
    eB: 'older brother', yB: 'younger brother', eZ: 'older sister', yZ: 'younger sister',
  },
  rules: [
    r('F', 'father', 'high', ['E1:father'], { address: ['Dad'] }),
    r('M', 'mother', 'high', ['E1:mother'], { address: ['Mom'] }),
    r('PF', 'grandfather', 'high', ['E1:grandfather'], { address: ['Grandpa'] }),
    r('PM', 'grandmother', 'high', ['E1:grandmother'], { address: ['Grandma'] }),
    r('PPF', 'great-grandfather', 'high', ['E1:great', 'E10:great-grandfather']),
    r('PPM', 'great-grandmother', 'high', ['E1:great', 'E10:great-grandfather']),
    r('PPPF', 'great-great-grandfather', 'high', ['E1:great', 'E10:great-great-grandfather', 'E4']),
    r('PPPM', 'great-great-grandmother', 'high', ['E1:great', 'E10:great-great-grandfather', 'E4']),
    r('S', 'son', 'high', ['E1:son'], { byName: true }),
    r('D', 'daughter', 'high', ['E1:daughter'], { byName: true }),
    r('CS', 'grandson', 'high', ['E1:grandson'], { byName: true }),
    r('CD', 'granddaughter', 'high', ['E1:granddaughter'], { byName: true }),
    r('CCS', 'great-grandson', 'high', ['E1:great', 'E3', 'E10:great-grandson'], { byName: true }),
    r('CCD', 'great-granddaughter', 'high', ['E1:great', 'E3', 'E10:great-grandchild'], { byName: true }),

    r('CCCS', 'great-great-grandson', 'medium', ['E1:great'], { byName: true, note: 'Formed by the dictionary rule that each further generation adds one great-.' }),
    r('CCCD', 'great-great-granddaughter', 'medium', ['E1:great'], { byName: true, note: 'Formed by the dictionary rule that each further generation adds one great-.' }),
    r('B', 'brother', 'high', ['E3'], { byName: true }),
    r('Z', 'sister', 'high', ['E3'], { byName: true }),
    r('GS', 'nephew', 'high', ['E1:nephew'], { byName: true }),
    r('GD', 'niece', 'high', ['E1:niece'], { byName: true }),
    r('EGS', 'nephew', 'high', ['E1:nephew', 'E9'], { byName: true, note: 'The dictionary sense includes a spouse’s sibling’s son.' }),
    r('EGD', 'niece', 'high', ['E1:niece', 'E9'], { byName: true, note: 'The dictionary sense includes a spouse’s sibling’s daughter.' }),
    r('GCS', 'grandnephew', 'high', ['E1:grandnephew', 'E3', 'E7'], { byName: true, variants: ['great-nephew'], note: GREAT_GRAND }),
    r('GCD', 'grandniece', 'high', ['E1:grandniece', 'E3', 'E7'], { byName: true, variants: ['great-niece'], note: GREAT_GRAND }),

    r('PB', 'uncle', 'high', ['E1:uncle']),
    r('PZH', 'uncle', 'high', ['E1:uncle'], { note: 'The dictionary sense includes the husband of a parent’s sibling.' }),
    r('PZ', 'aunt', 'high', ['E1:aunt']),
    r('PBW', 'aunt', 'high', ['E1:aunt'], { note: 'The dictionary sense includes the wife of a parent’s sibling.' }),
    r('PPB', 'great-uncle', 'high', ['E1:great-uncle', 'E6', 'E7'], { variants: ['granduncle'], note: GREAT_GRAND }),
    r('PPZH', 'great-uncle', 'high', ['E1:great-uncle', 'E6'], { variants: ['granduncle'], note: GREAT_GRAND }),
    r('PPZ', 'great-aunt', 'high', ['E1:great-aunt', 'E6'], { variants: ['grandaunt'], note: GREAT_GRAND }),
    r('PPBW', 'great-aunt', 'high', ['E1:great-aunt', 'E6'], { variants: ['grandaunt'], note: GREAT_GRAND }),

    // Nth cousin = min(generations to the common ancestor) - 1; removed = the difference (E3, E4, E8).
    r('PGC', 'cousin', 'high', ['E1:cousin', 'E5', 'E8'], { byName: true, formal: 'first cousin' }),
    r('PGCC', 'first cousin once removed', 'high', ['E1:removed', 'E3', 'E5'], { byName: true, note: 'A first cousin’s child.' }),
    r('PPGC', 'first cousin once removed', 'high', ['E3', 'E5'], { byName: true, note: 'A parent’s first cousin; the term is the same in both directions.' }),
    r('PPGCC', 'second cousin', 'high', ['E1:second cousin', 'E3', 'E5'], { byName: true }),

    r('H', 'husband', 'high', ['E1:husband'], { byName: true }),
    r('W', 'wife', 'high', ['E1:wife'], { byName: true }),
    r('EF', 'father-in-law', 'high', ['E1:father-in-law']),
    r('EM', 'mother-in-law', 'high', ['E1:mother-in-law']),
    r('EB', 'brother-in-law', 'high', ['E1:brother-in-law', 'E9'], { byName: true }),
    r('ZH', 'brother-in-law', 'high', ['E1:brother-in-law', 'E9'], { byName: true }),
    r('EZH', 'brother-in-law', 'high', ['E1:brother-in-law', 'E9'], { byName: true, note: 'The dictionary sense includes the husband of a spouse’s sibling.' }),
    r('EZ', 'sister-in-law', 'high', ['E1:sister-in-law', 'E9'], { byName: true }),
    r('BW', 'sister-in-law', 'high', ['E1:sister-in-law', 'E9'], { byName: true }),
    r('EBW', 'sister-in-law', 'high', ['E1:sister-in-law', 'E9'], { byName: true, note: 'The dictionary sense includes the wife of a spouse’s sibling.' }),
    r('SW', 'daughter-in-law', 'high', ['E1:daughter-in-law'], { byName: true }),
    r('DH', 'son-in-law', 'high', ['E1:son-in-law'], { byName: true }),

    // Step relations: not yet source-checked.
    { kin: 'FW', term: 'stepmother' },
    { kin: 'MH', term: 'stepfather' },
    { kin: 'ES', term: 'stepson' },
    { kin: 'ED', term: 'stepdaughter' },
  ],
};
