/** Courses added in CONTENT_VERSION 1. */
export const ADDED_COURSE_IDS = ['web-26', 'web-27'];

/**
 * Fingerprints of the lessons shipped before a course was rewritten, to recognise modules nobody edited.
 * `version` is the CONTENT_VERSION that brought the rewrite (1 when left out). A course rewritten more than
 * once lists its rewrites oldest first; a device is matched against the first one it has not received.
 */
export const RETIRED_CONTENT = {
  'web-25': {
    version: 3,
    fields: { duration: '1mkgttc', unitTitle: 'esqiii', interactiveKind: 'c7vr9r' },
    modules: { 'm-vibe-1': 'e17at7', 'm-vibe-2': '15hyerp', 'm-vibe-3': '1rhvmz9', 'm-vibe-4': '19x43f0' },
  },
  'web-16': [
    {
      version: 2,
      fields: { title: 'tj7g6u', certTitle: '1huo3n', shortDesc: '1yjd9y4', outcomes: '6hpw2v', keywords: '1y5vhbx', finalAssessments: 'q3sh95', totalQuizzes: 'ezvv42', unitTitle: '1kw8bj0', unitCode: 'm3o2db' },
      modules: { 'm-capm-1': '1c94azn', 'm-capm-2': '1vna5br', 'm-capm-3': '1ayo9ge', 'm-capm-4': '1k6behg' },
    },
    {
      version: 4,
      fields: { shortDesc: 'z2leyb', outcomes: '1max1vp', keywords: '9zk7p', unitTitle: '1kw8bj0', unitCode: 'm3o2db' },
      modules: { 'm-capm-1': '16qji7z', 'm-capm-2': '1nfas13', 'm-capm-3': '18l23c2', 'm-capm-4': 'kwy4k7', 'm-capm-5': '1gbid1q' },
    },
  ],
  'web-23': {
    fields: { title: '1n3zu20', certTitle: '1rw9i0i', shortDesc: 'skgui', outcomes: '1vo4kuo', keywords: 'zsohsa', finalAssessments: 'zzj0it', totalQuizzes: '76w5r2' },
    modules: { 'm-48': 'hyg7yb', 'm-49': '17770am', 'm-50': '1y1gm1t', 'm-51': '1dfmfj9', 'm-52': 'd8v430', 'm-53': 'amy261', 'm-54': 'ih5h0b', 'm-55': '1r9cz2e', 'm-56': 'zwnhtg', 'm-57': '1nnvx4e' },
  },
  'web-24': {
    fields: { title: '5jhbmz', certTitle: 'siwsma', shortDesc: 'ccsiby', outcomes: '3k1ode', keywords: '1j67uic', finalAssessments: 'fwshsm', totalQuizzes: '6wwk23' },
    modules: { 'm-58': 'mblus4', 'm-59': 'lsejjp', 'm-60': '10p0pee', 'm-61': '1mhf5kt', 'm-62': '1oclk7c', 'm-63': '1x414lb', 'm-64': '1hf3nvf', 'm-65': '1iabn3', 'm-66': '19hpecx', 'm-67': '1j6ty6j' },
  },
  'web-19': {
    fields: { title: '1bbibi', certTitle: 'sxb38j', shortDesc: 'x2r6qo', outcomes: '1q3ulhw', keywords: '1evw2re', finalAssessments: '1y03rhl', totalQuizzes: '80uytz' },
    modules: { 'm-26': 'ifnfxa', 'm-27': '1udl3xo', 'm-28': '1x933m7' },
  },
  'web-20': {
    fields: { title: '1nvmjja', certTitle: '1bch2g', shortDesc: '1k15dl3', outcomes: 'pu3g34', keywords: '9mz7f9', finalAssessments: '171wcwi', totalQuizzes: 'gnth9w' },
    modules: { 'm-29': 'cn4v3w', 'm-30': 'klt5oj', 'm-31': '1zblsk' },
  },
  'web-21': {
    fields: { title: '1s8v3s', certTitle: 'sglng1', shortDesc: '1u8wz4l', outcomes: '1huzlv0', keywords: 'ew1y0z', finalAssessments: '1s54iuf', totalQuizzes: 'gxt2yv' },
    modules: { 'm-32': '11gi98g', 'm-33': 'ldlu87', 'm-34': '9ro0ao' },
  },
};
