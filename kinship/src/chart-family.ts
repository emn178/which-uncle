import type { Family, Person, Sex } from './engine.ts';

// The standard relationship chart: every position within about four degrees of
// kinship (四等親) around "me", four generations up to four generations down,
// plus my spouse's close family, all in one tree. These are positions, not particular people.
//
// People are listed left to right within each generation; the layout keeps that
// order. A parent id starting with "v_" is a placeholder for parents who are
// not on the chart (they only tie siblings together).

const people: Person[] = [];
const couples: [string, string][] = [];
const add = (id: string, sex: Sex, birth: number, parents?: string[]) => people.push({ id, sex, birth, parents });
/** Adds a couple: the blood relative, then the spouse who married in. */
const pair = (id: string, sex: Sex, birth: number, parents: string[] | undefined, spouseId: string) => {
  add(id, sex, birth, parents);
  add(spouseId, sex === 'M' ? 'F' : 'M', birth + 2);
  couples.push([id, spouseId]);
};

// ── +4 高祖父母 ──
pair('ffff', 'M', 1860, undefined, 'fffm');

// ── +3 曾祖父母 ──
pair('fff', 'M', 1885, ['ffff', 'fffm'], 'ffm');
pair('fmf', 'M', 1886, undefined, 'fmm');
pair('mff', 'M', 1888, undefined, 'mfm');
pair('mmf', 'M', 1889, undefined, 'mmm');

// ── +2 祖父母和他們的兄弟姊妹 ──
const FF = ['fff', 'ffm'];
pair('ff_eb', 'M', 1905, FF, 'ff_eb_w');
pair('ff_yb', 'M', 1915, FF, 'ff_yb_w');
pair('ff_z', 'F', 1908, FF, 'ff_z_h');
add('ff', 'M', 1910, FF);
add('fm', 'F', 1912, ['fmf', 'fmm']);
couples.push(['ff', 'fm']);
pair('fm_b', 'M', 1909, ['fmf', 'fmm'], 'fm_b_w');
pair('fm_z', 'F', 1916, ['fmf', 'fmm'], 'fm_z_h');

const MF = ['mff', 'mfm'];
pair('mf_eb', 'M', 1906, MF, 'mf_eb_w');
pair('mf_yb', 'M', 1917, MF, 'mf_yb_w');
pair('mf_z', 'F', 1909, MF, 'mf_z_h');
add('mf', 'M', 1911, MF);
add('mm', 'F', 1913, ['mmf', 'mmm']);
couples.push(['mf', 'mm']);
pair('mm_b', 'M', 1910, ['mmf', 'mmm'], 'mm_b_w');
pair('mm_z', 'F', 1917, ['mmf', 'mmm'], 'mm_z_h');

// ── +1 父母和他們的兄弟姊妹 ──
const F = ['ff', 'fm'];
const M = ['mf', 'mm'];
pair('f_eb', 'M', 1935, F, 'f_eb_w');
pair('f_yb', 'M', 1945, F, 'f_yb_w');
pair('f_z', 'F', 1938, F, 'f_z_h');
add('f', 'M', 1940, F);
add('m', 'F', 1942, M);
couples.push(['f', 'm']);
pair('m_b', 'M', 1944, M, 'm_b_w');
pair('m_z', 'F', 1946, M, 'm_z_h');

// ── 0 我這一輩（我 1970 年生）──
pair('tang_e_s', 'M', 1962, ['f_eb', 'f_eb_w'], 'tang_e_s_w');
pair('tang_e_d', 'F', 1964, ['f_eb', 'f_eb_w'], 'tang_e_d_h');
pair('tang_y_s', 'M', 1975, ['f_yb', 'f_yb_w'], 'tang_y_s_w');
pair('tang_y_d', 'F', 1977, ['f_yb', 'f_yb_w'], 'tang_y_d_h');
pair('biao_g_s', 'M', 1963, ['f_z', 'f_z_h'], 'biao_g_s_w');
pair('biao_g_d', 'F', 1976, ['f_z', 'f_z_h'], 'biao_g_d_h');
const ME = ['f', 'm'];
pair('eb', 'M', 1965, ME, 'eb_w');
pair('ez', 'F', 1967, ME, 'ez_h');
pair('yb', 'M', 1973, ME, 'yb_w');
pair('yz', 'F', 1975, ME, 'yz_h');
// I come last among my siblings so that my spouse's family can sit right beside us.
add('me', 'M', 1970, ME);
add('sp', 'F', 1971, ['sp_f', 'sp_m']);
couples.push(['me', 'sp']);

// ── -1 子女、姪、外甥 ──
/** A son and a daughter for someone already on the chart. */
const kids = (parent: string, year: number) => {
  const ps = couples.filter((c) => c.includes(parent)).flat();
  add(`${parent}_s`, 'M', year, ps.length ? ps : [parent]);
  add(`${parent}_d`, 'F', year + 2, ps.length ? ps : [parent]);
};
// 堂、表兄弟姊妹的子女（爸爸那邊）
for (const [id, year] of [['tang_e_s', 1990], ['tang_e_d', 1992], ['tang_y_s', 2003], ['tang_y_d', 2005], ['biao_g_s', 1991], ['biao_g_d', 2004]] as const) kids(id, year);
add('bs', 'M', 1992, ['eb', 'eb_w']);
add('bd', 'F', 1994, ['eb', 'eb_w']);
add('zs', 'M', 1993, ['ez', 'ez_h']);
add('zd', 'F', 1995, ['ez', 'ez_h']);
kids('yb', 2001);
kids('yz', 2003);
const KIDS = ['me', 'sp'];
pair('s', 'M', 1996, KIDS, 's_w');
pair('d', 'F', 1998, KIDS, 'd_h');

// ── -2 孫輩 ──
add('bss', 'M', 2018, ['bs']);
add('bsd', 'F', 2020, ['bs']);
// 姪女、外甥、外甥女的子女：華語沒有確立的稱呼，圖上不畫。
pair('ss', 'M', 2022, ['s', 's_w'], 'ss_w');
pair('sd', 'F', 2024, ['s', 's_w'], 'sd_h');
add('ds', 'M', 2023, ['d', 'd_h']);
add('dd', 'F', 2025, ['d', 'd_h']);

// ── -3 曾孫、-4 玄孫 ──
add('sss', 'M', 2048, ['ss', 'ss_w']);
add('ssd', 'F', 2050, ['ss', 'ss_w']);
add('ssss', 'M', 2074, ['sss']);
add('sssd', 'F', 2076, ['sss']);
kids('sd', 2050);
kids('ds', 2049);
kids('dd', 2051);

// ── 媽媽那邊的表兄弟姊妹：在舅舅、阿姨正下方；另一半的家人整組排在更右邊 ──
pair('biao_j_d', 'F', 1966, ['m_b', 'm_b_w'], 'biao_j_d_h');
pair('biao_j_s', 'M', 1974, ['m_b', 'm_b_w'], 'biao_j_s_w');
pair('biao_y_s', 'M', 1968, ['m_z', 'm_z_h'], 'biao_y_s_w');
pair('biao_y_d', 'F', 1978, ['m_z', 'm_z_h'], 'biao_y_d_h');
// 表兄弟姊妹的子女（媽媽那邊）
for (const [id, year] of [['biao_j_d', 1994], ['biao_j_s', 2002], ['biao_y_s', 1996], ['biao_y_d', 2006]] as const) kids(id, year);

// ── 另一半的家人 ──
pair('sp_ff', 'M', 1911, undefined, 'sp_fm');
pair('sp_mf', 'M', 1912, undefined, 'sp_mm');
const SPF = ['sp_ff', 'sp_fm'];
const SPM = ['sp_mf', 'sp_mm'];
// Their husbands and wives are drawn too: I call them what my husband or wife does.
pair('sp_f_eb', 'M', 1936, SPF, 'sp_f_eb_w');
pair('sp_f_yb', 'M', 1946, SPF, 'sp_f_yb_w');
pair('sp_f_z', 'F', 1939, SPF, 'sp_f_z_h');
add('sp_f', 'M', 1941, SPF);
add('sp_m', 'F', 1943, SPM);
couples.push(['sp_f', 'sp_m']);
pair('sp_m_b', 'M', 1945, SPM, 'sp_m_b_w');
pair('sp_m_z', 'F', 1947, SPM, 'sp_m_z_h');
const SP = ['sp_f', 'sp_m'];
pair('sp_eb', 'M', 1966, SP, 'sp_eb_w');
pair('sp_ez', 'F', 1968, SP, 'sp_ez_h');
pair('sp_yb', 'M', 1974, SP, 'sp_yb_w');
pair('sp_yz', 'F', 1976, SP, 'sp_yz_h');
add('sp_bs', 'M', 1993, ['sp_eb', 'sp_eb_w']);
add('sp_bd', 'F', 1995, ['sp_eb', 'sp_eb_w']);
add('sp_zs', 'M', 1994, ['sp_ez', 'sp_ez_h']);
add('sp_zd', 'F', 1996, ['sp_ez', 'sp_ez_h']);
kids('sp_yb', 2002);
kids('sp_yz', 2004);

export const CHART_ME = 'me';
export const CHART_SPOUSE = 'sp';
export const chartFamily: Family = { people, couples };

/** The five men English calls "uncle". */
export const CHART_UNCLES = ['f_eb', 'f_yb', 'm_b', 'f_z_h', 'm_z_h'];

/** Where each position sits on the chart: the layout keeps these blocks together whoever is looking. */
export function chartSideOf(id: string): 'self' | 'paternal' | 'maternal' | 'spouse' {
  if (id.startsWith('sp_')) return 'spouse';
  if (id === 'f' || /^(ff|fm|f_|tang|biao_g)/.test(id)) return 'paternal';
  if (id === 'm' || /^(mf|mm|m_|biao_j|biao_y)/.test(id)) return 'maternal';
  return 'self';
}
