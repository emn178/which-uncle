import type { Family } from './engine.ts';

// The demo family shown on the first screen. Fictional.
export const sampleFamily: Family = {
  people: [
    { id: 'gf_p', name: 'Chen Wen-hsiung', sex: 'M', birth: 1930 },
    { id: 'gm_p', name: 'Lin Yu-lan', sex: 'F', birth: 1932 },
    { id: 'gf_m', name: 'Wang Chin-shui', sex: 'M', birth: 1933 },
    { id: 'gm_m', name: 'Huang Hsiu-ying', sex: 'F', birth: 1935 },

    { id: 'uncle_e', name: 'Chen Chih-ming', sex: 'M', birth: 1955, parents: ['gf_p', 'gm_p'] },
    { id: 'uncle_e_w', name: 'Tsai Li-hua', sex: 'F', birth: 1957 },
    { id: 'aunt_p', name: 'Chen Mei-hui', sex: 'F', birth: 1958, parents: ['gf_p', 'gm_p'] },
    { id: 'aunt_p_h', name: 'Hsu Kuo-jung', sex: 'M', birth: 1956 },
    { id: 'dad', name: 'Chen Chih-hao', sex: 'M', birth: 1960, parents: ['gf_p', 'gm_p'] },
    { id: 'uncle_y', name: 'Chen Chih-wei', sex: 'M', birth: 1965, parents: ['gf_p', 'gm_p'] },
    { id: 'uncle_y_w', name: 'Wu Shu-fen', sex: 'F', birth: 1967 },

    { id: 'mom', name: 'Wang Ya-ting', sex: 'F', birth: 1962, parents: ['gf_m', 'gm_m'] },
    { id: 'uncle_m', name: 'Wang Chun-hung', sex: 'M', birth: 1964, parents: ['gf_m', 'gm_m'] },
    { id: 'uncle_m_w', name: 'Liu Pei-shan', sex: 'F', birth: 1966 },
    { id: 'aunt_m', name: 'Wang Ya-ling', sex: 'F', birth: 1968, parents: ['gf_m', 'gm_m'] },
    { id: 'aunt_m_h', name: 'Chang Chia-hao', sex: 'M', birth: 1966 },

    { id: 'sis_e', name: 'Chen Yi-chun', sex: 'F', birth: 1988, parents: ['dad', 'mom'] },
    { id: 'sis_e_h', name: 'Lee Tsung-han', sex: 'M', birth: 1987 },
    { id: 'me', name: 'Chen Po-yu', sex: 'M', birth: 1990, parents: ['dad', 'mom'] },
    { id: 'bro_y', name: 'Chen Po-an', sex: 'M', birth: 1993, parents: ['dad', 'mom'] },

    { id: 'cousin_pe', name: 'Chen Kuan-yu', sex: 'M', birth: 1985, parents: ['uncle_e', 'uncle_e_w'] },
    { id: 'cousin_py', name: 'Chen Yu-hsuan', sex: 'F', birth: 1995, parents: ['uncle_y', 'uncle_y_w'] },
    { id: 'cousin_g', name: 'Hsu Cheng-en', sex: 'M', birth: 1992, parents: ['aunt_p_h', 'aunt_p'] },
    { id: 'cousin_m', name: 'Wang Shih-han', sex: 'F', birth: 1987, parents: ['uncle_m', 'uncle_m_w'] },

    // My spouse's side, so the tree also shows what someone who married in calls everyone.
    { id: 'sp_gf', name: 'Robert Miller', sex: 'M', birth: 1934 },
    { id: 'sp_gm', name: 'Helen Miller', sex: 'F', birth: 1936 },
    { id: 'wf', name: 'David Miller', sex: 'M', birth: 1961, parents: ['sp_gf', 'sp_gm'] },
    { id: 'wm', name: 'Susan Miller', sex: 'F', birth: 1963 },
    { id: 'wife_esis', name: 'Laura Miller', sex: 'F', birth: 1986, parents: ['wf', 'wm'] },
    { id: 'wife_esis_h', name: 'Mark Evans', sex: 'M', birth: 1985 },
    { id: 'wife_bro', name: 'Ryan Miller', sex: 'M', birth: 1989, parents: ['wf', 'wm'] },
    { id: 'wife_bro_w', name: 'Anna Miller', sex: 'F', birth: 1990 },
    { id: 'wife', name: 'Emily Miller', sex: 'F', birth: 1991, parents: ['wf', 'wm'] },
    { id: 'wife_ybro', name: 'Jake Miller', sex: 'M', birth: 1994, parents: ['wf', 'wm'] },
    { id: 'wife_ysis', name: 'Chloe Miller', sex: 'F', birth: 1996, parents: ['wf', 'wm'] },
    { id: 'sp_nephew', name: 'Owen Miller', sex: 'M', birth: 2019, parents: ['wife_bro', 'wife_bro_w'] },

    { id: 'niece', name: 'Lee Hsin-yu', sex: 'F', birth: 2015, parents: ['sis_e_h', 'sis_e'] },
    { id: 'son', name: 'Chen Noah', sex: 'M', birth: 2018, parents: ['me', 'wife'] },
    { id: 'daughter', name: 'Chen Mia', sex: 'F', birth: 2020, parents: ['me', 'wife'] },
  ],
  couples: [
    ['gf_p', 'gm_p'],
    ['gf_m', 'gm_m'],
    ['uncle_e', 'uncle_e_w'],
    ['aunt_p_h', 'aunt_p'],
    ['dad', 'mom'],
    ['uncle_y', 'uncle_y_w'],
    ['uncle_m', 'uncle_m_w'],
    ['aunt_m_h', 'aunt_m'],
    ['sis_e_h', 'sis_e'],
    ['me', 'wife'],
    ['wf', 'wm'],
    ['sp_gf', 'sp_gm'],
    ['wife_esis_h', 'wife_esis'],
    ['wife_bro', 'wife_bro_w'],
  ],
};

/** Chinese names for the same demo family. */
export const sampleNamesZh: Record<string, string> = {
  gf_p: '陳文雄', gm_p: '林玉蘭', gf_m: '王金水', gm_m: '黃秀英',
  uncle_e: '陳志明', uncle_e_w: '蔡麗華', aunt_p: '陳美惠', aunt_p_h: '許國榮',
  dad: '陳志豪', uncle_y: '陳志偉', uncle_y_w: '吳淑芬',
  mom: '王雅婷', uncle_m: '王俊宏', uncle_m_w: '劉佩珊', aunt_m: '王雅玲', aunt_m_h: '張家豪',
  sis_e: '陳怡君', sis_e_h: '李宗翰', me: '陳柏宇', bro_y: '陳柏安',
  cousin_pe: '陳冠宇', cousin_py: '陳郁萱', cousin_g: '許承恩', cousin_m: '王詩涵',
  sp_gf: '羅伯特', sp_gm: '海倫', wf: '大衛', wm: '蘇珊', wife_bro: '萊恩', wife_bro_w: '安娜', wife: '艾蜜莉',
  wife_esis: '蘿拉', wife_esis_h: '馬克', wife_ybro: '傑克', wife_ysis: '克蘿伊', sp_nephew: '歐文',
  niece: '李欣妤', son: '陳諾亞', daughter: '陳米亞',
};
