/**
 * Tahun 1-3 lessons as one-idea cards: splitting the lesson text, reading it aloud, and its pictures.
 * The lesson words themselves come from the course data and are never changed here.
 */

const BULLET = /^[-•]\s+/;
const EXAMPLE = /^#{1,3}\s+(Contoh|Example)\s*$/i;

/**
 * One card per rule, then the example: its question alone, then one more step per card.
 * Text in any other shape (for example written by an instructor) stays together on one card.
 *
 * @returns {{ kind: 'rule' | 'example' | 'text', text: string, steps?: string[], solved?: boolean }[]}
 */
export function splitLessonCards(content) {
  const text = String(content || '').trim();
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const exampleAt = lines.findIndex((line) => EXAMPLE.test(line));
  const rules = exampleAt < 0 ? lines : lines.slice(0, exampleAt);
  const example = exampleAt < 0 ? [] : lines.slice(exampleAt + 1);
  const firstStep = example.findIndex((line) => BULLET.test(line));
  const question = firstStep < 0 ? example : example.slice(0, firstStep);
  const steps = firstStep < 0 ? [] : example.slice(firstStep);

  const isCardText =
    rules.length > 0 &&
    [...rules, ...steps].every((line) => BULLET.test(line)) &&
    question.every((line) => !line.startsWith('#')) &&
    (exampleAt < 0 || question.length > 0);
  if (!isCardText) return [{ kind: 'text', text }];

  const strip = (line) => line.replace(BULLET, '');
  const cards = rules.map((line) => ({ kind: 'rule', text: strip(line) }));
  if (question.length > 0) {
    for (let shown = 0; shown <= steps.length; shown += 1) {
      cards.push({
        kind: 'example',
        text: question.join(' '),
        steps: steps.slice(0, shown).map(strip),
        solved: shown === steps.length,
      });
    }
  }
  return cards;
}

/** Keeps 1 000, "8 ones" and each side of a sum on one line; a long sum may break before its equals sign. */
export const keepNumbers = (text) =>
  String(text || '')
    .replace(/(\d) (?=\d{3}(?!\d)|[-+×÷] |\p{L}{1,9}\b)/gu, '$1\u00A0')
    .replace(/([-+×÷=])\s(?=[\dR?])/g, '$1\u2060\u00A0');

/** One sentence per line is easier for a new reader. */
export const sentencesOf = (text) => String(text || '').replace(/([.?!](?:\*\*)?)\s+(?=\S)/g, '$1\n').split('\n');

const SPOKEN = {
  ms: {
    units: { mm: 'milimeter', cm: 'sentimeter', m: 'meter', g: 'gram', kg: 'kilogram', ml: 'mililiter' },
    point: 'perpuluhan', over: 'per', howMany: 'sama dengan berapa?', minus: 'tolak', plus: 'tambah', times: 'darab', divide: 'bahagi', equals: 'sama dengan', percent: 'peratus',
  },
  en: {
    units: { mm: 'millimetres', cm: 'centimetres', m: 'metres', g: 'grams', kg: 'kilograms', ml: 'millilitres' },
    point: 'point', over: 'over', howMany: 'equals what?', minus: 'take away', plus: 'plus', times: 'times', divide: 'divided by', equals: 'equals', percent: 'percent',
  },
};

/** Lesson text with symbols written as words, for the read-aloud voice. */
export function toSpoken(text, lang) {
  const say = SPOKEN[lang];
  return String(text || '')
    .replace(/[*`#]/g, '')
    .replace(/\d{1,3}(?: \d{3})+(?!\d)/g, (number) => number.replace(/ /g, ''))
    .replace(/RM(\d+)(?:\.(\d{2}))?/g, (_, ringgit, sen) => `${ringgit} ringgit${Number(sen) ? ` ${Number(sen)} sen` : ''}`)
    .replace(/(\d+)\/(\d+)/g, `$1 ${say.over} $2`)
    .replace(/(\d+):(\d{2})/g, '$1 $2')
    .replace(/(\d+)\.(\d+)/g, (_, whole, decimals) => `${whole} ${say.point} ${[...decimals].join(' ')}`)
    .replace(/=\s*\?/g, say.howMany)
    .replace(/\.\.\./g, '')
    .replace(/\b(mm|cm|kg|ml|m|g)\b/g, (unit) => say.units[unit])
    .replace(/\s[-−]\s/g, ` ${say.minus} `)
    .replace(/\+/g, ` ${say.plus} `)
    .replace(/×/g, ` ${say.times} `)
    .replace(/÷/g, ` ${say.divide} `)
    .replace(/=/g, ` ${say.equals} `)
    .replace(/%/g, ` ${say.percent}`)
    .replace(/\s+/g, ' ')
    .replace(/\s([.,?])/g, '$1')
    .trim();
}

/** What the read-aloud voice says for a card: only the newest step, once the example has started. */
export function spokenCard(card, lang) {
  return toSpoken(card.steps?.length ? card.steps[card.steps.length - 1] : card.text, lang);
}

const digitsOf = (number) => String(number).split('').map(Number);

/**
 * A sum written in columns. `marks` are the small numbers above it: what was carried,
 * or, for tolak, what each top digit became after borrowing. null means no mark.
 */
export function solveColumn({ a, op, b }) {
  const answer = op === '+' ? a + b : op === '-' ? a - b : a * b;
  const width = String(Math.max(a, b, answer)).length;
  const pad = (number) => [...Array(width - String(number).length).fill(null), ...digitsOf(number)];
  const top = pad(a);
  const bottom = pad(b);
  const marks = Array(width).fill(null);

  if (op === '-') {
    const left = top.map((digit) => digit ?? 0);
    for (let i = width - 1; i > 0; i -= 1) {
      if (left[i] < (bottom[i] ?? 0)) {
        left[i] += 10;
        left[i - 1] -= 1;
        marks[i] = left[i];
        marks[i - 1] = left[i - 1];
      }
    }
  } else {
    let carried = 0;
    for (let i = width - 1; i > 0; i -= 1) {
      const sum = (op === '+' ? (top[i] ?? 0) + (bottom[i] ?? 0) : (top[i] ?? 0) * b) + carried;
      carried = Math.floor(sum / 10);
      if (carried && top[i - 1] !== null) marks[i - 1] = carried;
    }
  }
  return { top, bottom, marks, answer: pad(answer) };
}

/**
 * One picture per lesson, keyed by lesson id and shown with the example.
 * Anything called `answer` stays hidden until the last step of the example.
 * Use emoji from Unicode 9 or older so that Android 7 can show them.
 *
 *   groups     { rows: [label, icon, count, crossedOut?][] }   icon: emoji, pot, rambutan or water
 *   sets       { sets, each, icon, rest?, loose? }   loose: show one pile until solved
 *   place      { value }                             digits with their blocks or discs
 *   column     { a, op, b }                          sum written in columns
 *   numberline { from, to, step, marks, answer? }
 *   fraction   { bars: [shaded, parts][], answer?: [shaded, parts], look: bar | round | bottle | grid }
 *   clock      { hour, minute }
 *   money      { notes, answer }                     in sen
 *   strip      { cells: [caption, text][] }          the last cell is the answer
 *   pattern    { shapes }                            the last shape is the answer
 *   shape      { shape, axes? }                      axes: fold lines, shown when solved
 *   solid      { solid: cylinder | cone }
 *   bars       { rows: [label, count][] }
 *   parts      { total, parts: [label, size][], answer: 'total' | part index }
 *
 * No picture with the example: l-131 (choose a unit), l-142 (long division) and l-25 (currency names).
 */
export const LESSON_PICTURES = {
  // ---- Tahun 1 ----
  'l-16': { kind: 'groups', rows: [['Pasu', 'pot', 9], ['Pokok', '🌱', 7]], alt: '9 pasu sebaris, dan 7 anak pokok di bawahnya.' },
  'l-17': { kind: 'place', value: 83, alt: '83 ditunjukkan dengan 8 batang puluh dan 3 kiub sa.' },
  'l-94': { kind: 'numberline', from: 70, to: 80, step: 1, marks: [72], answer: 70, alt: 'Garis nombor dari 70 hingga 80. 72 ditanda.' },
  'l-18': { kind: 'groups', rows: [['Di kolam', '🦆', 6], ['Datang', '🦆', 3]], alt: '6 ekor itik di kolam dan 3 ekor itik yang datang.' },
  'l-96': { kind: 'column', a: 41, op: '+', b: 26, alt: '41 tambah 26 dalam bentuk lazim.' },
  'l-97': { kind: 'column', a: 37, op: '+', b: 25, alt: '37 tambah 25 dalam bentuk lazim.' },
  'l-19': { kind: 'groups', rows: [['Rambutan', 'rambutan', 8, 3]], alt: '8 biji rambutan. 3 biji dipotong kerana sudah dimakan.' },
  'l-99': { kind: 'column', a: 79, op: '-', b: 35, alt: '79 tolak 35 dalam bentuk lazim.' },
  'l-100': { kind: 'column', a: 64, op: '-', b: 28, alt: '64 tolak 28 dalam bentuk lazim.' },
  'l-102': { kind: 'fraction', bars: [[1, 2]], look: 'round', alt: 'Roti canai bulat dibahagi 2 sama besar. 1 bahagian berwarna.' },
  'l-103': { kind: 'fraction', bars: [[3, 4]], look: 'bar', alt: 'Tikar dengan 4 petak sama besar. 3 petak berwarna biru.' },
  'l-105': { kind: 'money', notes: [50, 50], answer: [100], alt: 'Dua keping syiling 50 sen.' },
  'l-106': { kind: 'money', notes: [500], answer: [100, 100, 100, 100, 100], alt: 'Sekeping wang RM5.' },
  'l-108': { kind: 'strip', cells: [['Hari ini', 'Khamis'], ['Esok', 'Jumaat'], ['Lusa', 'Sabtu']], alt: 'Tiga kotak hari: hari ini, esok dan lusa.' },
  'l-109': { kind: 'clock', hour: 7, minute: 30, alt: 'Muka jam. Jarum pendek di antara 7 dan 8. Jarum panjang di 6.' },
  'l-111': { kind: 'groups', rows: [['Reben', '📎', 6], ['Tali', '📎', 9]], alt: 'Reben diukur dengan 6 klip. Tali diukur dengan 9 klip.' },
  'l-112': { kind: 'groups', rows: [['Jag', 'water', 8], ['Botol', 'water', 3]], alt: 'Jag mengisi 8 cawan. Botol mengisi 3 cawan.' },
  'l-114': { kind: 'solid', solid: 'cylinder', alt: 'Sebuah tin dengan 2 permukaan rata bulat dan 1 permukaan melengkung.' },
  'l-115': { kind: 'pattern', shapes: ['circle', 'triangle', 'circle', 'triangle', 'circle'], alt: 'Pola: bulatan, segi tiga, bulatan, segi tiga, kemudian kosong.' },
  'l-117': { kind: 'groups', rows: [['Epal', '🍎', 3], ['Pisang', '🍌', 2]], alt: '3 epal dan 2 pisang.' },
  'l-118': { kind: 'groups', rows: [['Kucing', '🐱', 4], ['Ikan', '🐟', 6], ['Arnab', '🐰', 2]], alt: 'Piktograf: 4 kucing, 6 ikan dan 2 arnab.' },

  // ---- Tahun 2 ----
  'l-120': { kind: 'place', value: 638, alt: '638 ditunjukkan dengan 6 cakera ratus, 3 cakera puluh dan 8 cakera sa.' },
  'l-121': { kind: 'numberline', from: 400, to: 460, step: 10, marks: [409, 415, 451], alt: 'Garis nombor dari 400 hingga 460. 409, 415 dan 451 ditanda.' },
  'l-123': { kind: 'column', a: 276, op: '+', b: 158, alt: '276 tambah 158 dalam bentuk lazim.' },
  'l-124': { kind: 'column', a: 520, op: '-', b: 183, alt: '520 tolak 183 dalam bentuk lazim.' },
  'l-126': { kind: 'sets', sets: 6, each: 3, icon: '⭕', alt: '6 kumpulan. Setiap kumpulan ada 3 roda.' },
  'l-127': { kind: 'sets', sets: 4, each: 5, icon: '🍬', rest: 3, loose: true, alt: '23 biji gula-gula untuk 4 orang.' },
  'l-20': { kind: 'fraction', bars: [[5, 8]], look: 'bar', alt: 'Taman dengan 8 petak sama besar. 5 petak berwarna.' },
  'l-21': { kind: 'fraction', bars: [[3, 10]], look: 'bottle', alt: 'Botol dengan 10 tanda. Air sampai ke tanda ke-3.' },
  'l-129': { kind: 'parts', total: 'RM50', parts: [['RM36.50', 36.5], ['RM12.20', 12.2], ['RM1.30', 1.3]], answer: 2, alt: 'Palang RM50 dibahagi kepada RM36.50, RM12.20 dan baki.' },
  'l-22': { kind: 'clock', hour: 2, minute: 25, alt: 'Muka jam. Jarum pendek melepasi 2. Jarum panjang di 5.' },
  'l-23': { kind: 'solid', solid: 'cone', alt: 'Bentuk dengan tapak bulat dan 1 bucu tajam.' },
  'l-133': { kind: 'bars', rows: [['Bas', 12], ['Kereta', 9], ['Jalan kaki', 5]], alt: 'Carta palang: bas 12, kereta 9, jalan kaki 5.' },

  // ---- Tahun 3 ----
  'l-135': { kind: 'place', value: 5048, alt: '5 048 ditunjukkan dengan 5 cakera ribu, tiada ratus, 4 cakera puluh dan 8 cakera sa.' },
  'l-136': { kind: 'numberline', from: 6000, to: 7000, step: 100, marks: [6720], answer: 7000, alt: 'Garis nombor dari 6 000 hingga 7 000. 6 720 ditanda.' },
  'l-138': { kind: 'column', a: 3465, op: '+', b: 2780, alt: '3 465 tambah 2 780 dalam bentuk lazim.' },
  'l-139': { kind: 'parts', total: '4 000', parts: [['y = 2 750', 2750], ['1 250', 1250]], answer: 0, alt: 'Palang 4 000 dibahagi kepada y dan 1 250.' },
  'l-141': { kind: 'column', a: 326, op: '×', b: 4, alt: '326 darab 4 dalam bentuk lazim.' },
  'l-144': { kind: 'fraction', bars: [[6, 9]], answer: [2, 3], look: 'bar', alt: 'Palang dengan 9 bahagian. 6 bahagian berwarna.' },
  'l-145': { kind: 'fraction', bars: [[1, 2], [3, 8]], answer: [7, 8], look: 'bar', alt: 'Dua palang: 1/2 berwarna dan 3/8 berwarna.' },
  'l-146': { kind: 'fraction', bars: [[60, 100]], look: 'grid', alt: 'Kebun dengan 100 petak. 60 petak berwarna.' },
  'l-24': { kind: 'parts', total: 'RM870', parts: Array.from({ length: 6 }, () => ['145', 145]), answer: 'total', alt: '6 bahagian yang sama. Setiap satu RM145.' },
  'l-148': { kind: 'parts', total: 'RM50', parts: [['RM18', 18], ['RM20', 20], ['RM12', 12]], answer: 2, alt: 'Palang RM50 dibahagi kepada RM18, RM20 dan bahagian yang dicari.' },
  'l-26': { kind: 'parts', total: '135 minit', parts: [['60', 60], ['60', 60], ['15', 15]], answer: 'total', alt: '2 bahagian 60 minit dan 1 bahagian 15 minit.' },
  'l-150': { kind: 'parts', total: '435 cm', parts: [['100', 100], ['100', 100], ['100', 100], ['100', 100], ['35', 35]], answer: 'total', alt: '4 bahagian 100 cm dan 1 bahagian 35 cm.' },
  'l-27': { kind: 'shape', shape: 'octagon', alt: 'Bentuk dengan 8 sisi sama panjang.' },
  'l-152': { kind: 'shape', shape: 'rectangle', axes: 2, alt: 'Sebuah segi empat tepat.' },
  'l-153': { kind: 'fraction', bars: [[1, 4]], look: 'round', alt: 'Carta pai. Suku bulatan berwarna.' },
};

const tiles = (...rows) => ({ kind: 'tiles', rows });

/**
 * One picture per rule of each lesson, in the order of the rules. They repeat what the sentence says,
 * so they need no `alt`. Kinds are those above, always shown solved, plus:
 *
 *   tiles { rows: (sign | [thing, caption?])[][] }   a sign is '+', '=', '→' ...
 *   scale { left: [icon, label], right: [icon, label], heavy, big? }   heavy and big: left | right
 *   and for groups: pair (ring the extra ones), best (mark the longest row); place: worth;
 *   numberline: hop; column: heads, order, tags, money (numbers in sen); bars: title
 *
 * A thing is a word, number, fraction or emoji, or one of: solid:cube, shape:square, poly:5, bar:84x16
 * (width x height), pie:1/2, parts:3/10, frac:2/6:top, hundred:35 (squares of 100), digits:524:0 (which
 * digit to mark), clock:3:30, tally:5, pack:🍓 (ten of them), sen:50 (money), or a name in SKETCHES.
 */
export const RULE_PICTURES = {
  // ---- Tahun 1 ----
  'l-16': [
    { kind: 'groups', pair: true, rows: [['Kucing', '🐱', 5], ['Ikan', '🐟', 7]] },
    { kind: 'groups', pair: true, rows: [['Kucing', '🐱', 6], ['Ikan', '🐟', 6]] },
    tiles([['pack:🍓', '10'], ['pack:🍓', '20'], ['pack:🍓', '30']]),
  ],
  'l-17': [{ kind: 'place', value: 24 }, { kind: 'place', value: 77, worth: true }],
  'l-94': [
    { kind: 'numberline', from: 30, to: 40, step: 1, marks: [38], answer: 40, hop: true },
    { kind: 'numberline', from: 30, to: 40, step: 1, marks: [33], answer: 30, hop: true },
    { kind: 'numberline', from: 30, to: 40, step: 1, marks: [36], answer: 40, hop: true },
  ],
  'l-18': [
    tiles([['🍎🍎🍎', '3'], '+', ['🍌🍌', '2']], [['🍎🍎🍎🍌🍌', '5']]),
    tiles([['+', 'tambah'], ['=', 'sama dengan']]),
    tiles([['🦆🦆🦆🦆', '4'], '+', ['🐤🐤', '2'], '=', ['6']], [['🐤🐤', '2'], '+', ['🦆🦆🦆🦆', '4'], '=', ['6']]),
  ],
  'l-96': [
    { kind: 'column', a: 32, op: '+', b: 15, heads: true, solved: false },
    { kind: 'column', a: 32, op: '+', b: 15, order: true },
  ],
  'l-97': [tiles([['cubes', '10 sa'], '→', ['rod', '1 puluh']]), { kind: 'column', a: 48, op: '+', b: 16, heads: true }],
  'l-19': [
    { kind: 'groups', rows: [['Ambil 2, baki 3', '🍪', 5, 2]] },
    { kind: 'groups', pair: true, rows: [['Epal', '🍎', 6], ['Pisang', '🍌', 4]] },
    tiles([['baki'], '→', ['−', 'tolak']], [['beza'], '→', ['−', 'tolak']]),
  ],
  'l-99': [
    { kind: 'column', a: 58, op: '-', b: 23, tags: ['besar', 'kecil'], solved: false },
    { kind: 'column', a: 58, op: '-', b: 23, order: true },
  ],
  'l-100': [tiles([['rod', '1 puluh'], '→', ['cubes', '10 sa']]), { kind: 'column', a: 52, op: '-', b: 27, heads: true }],
  'l-102': [
    tiles([['pie:0/2', '2 bahagian sama besar']]),
    tiles([['pie:1/2', 'satu perdua'], '=', ['1/2']]),
    tiles([['pie:1/2'], ['yes']], [['uneven'], ['no']]),
  ],
  'l-103': [
    tiles([['pie:1/4', 'satu perempat'], '=', ['1/4']]),
    tiles([['pie:2/4', '2/4'], '=', ['pie:1/2', '1/2']]),
    tiles([['pie:3/4', 'tiga perempat'], '=', ['3/4']]),
  ],
  'l-105': [
    tiles([['sen:5'], ['sen:10']], [['sen:20'], ['sen:50']]),
    tiles([['sen:100'], ['sen:500'], ['sen:1000']]),
    tiles([['sen:50'], '+', ['sen:50']], [['100 sen'], '=', ['sen:100']]),
  ],
  'l-106': [
    { kind: 'money', notes: [1000], answer: [500, 500] },
    tiles([['sen:1000', '1'], '→', ['sen:500', '2'], '→', ['sen:100', '3']]),
  ],
  'l-108': [
    tiles([['🌅', 'pagi'], ['🌞', 'tengah hari']], [['🌇', 'petang'], ['🌙', 'malam']]),
    tiles([['1 minggu'], '=', ['7 hari']], [['1 tahun'], '=', ['12 bulan']]),
    tiles([['Ahad'], '→', ['Isnin']], [['Disember'], '→', ['Januari']]),
  ],
  'l-109': [
    tiles([['clock:4:10']], [['short', 'jam'], ['long', 'minit']]),
    tiles([['clock:3:00', '3:00']]),
    tiles([['clock:3:30', '3:30']]),
    tiles([['clock:3:15', '3:15'], ['clock:3:45', '3:45']]),
  ],
  'l-111': [
    tiles([['bar:84x18', 'panjang'], ['bar:34x18', 'pendek']], [['bar:20x64', 'tinggi'], ['bar:20x26', 'rendah']]),
    tiles([['aligned', 'garis mula yang sama']]),
    tiles([['📎', 'klip kertas'], ['✋', 'jengkal'], ['👣', 'tapak kaki']]),
  ],
  'l-112': [
    { kind: 'scale', left: ['🍉', 'berat'], right: ['🍓', 'ringan'], heavy: 'left' },
    { kind: 'scale', left: ['🎈', 'besar tetapi ringan'], right: ['🔨', 'kecil tetapi berat'], heavy: 'right', big: 'left' },
    { kind: 'groups', best: true, rows: [['Periuk', 'water', 6], ['Mangkuk', 'water', 2]] },
  ],
  'l-114': [
    tiles([['solid:cube', 'kubus'], ['solid:cuboid', 'kuboid']], [['solid:cone', 'kon'], ['solid:cylinder', 'silinder']], [['solid:sphere', 'sfera'], ['solid:pyramid', 'piramid']]),
    tiles([['solid:cube'], '→', ['menggelongsor']], [['solid:cylinder'], '→', ['bergolek']]),
    tiles([['solid:sphere'], '→', ['bergolek']]),
  ],
  'l-115': [
    tiles([['shape:square', 'segi empat sama'], ['shape:rectangle', 'segi empat tepat']], [['shape:triangle', 'segi tiga'], ['shape:circle', 'bulatan']]),
    tiles([['shape:triangle', '3 sisi, 3 bucu'], ['shape:circle', 'tiada bucu']]),
    { kind: 'pattern', shapes: ['square', 'circle', 'square', 'circle', 'square'] },
  ],
  'l-117': [
    tiles([['🍎', '3 orang'], ['🍌', '2 orang'], ['🍇', '4 orang']]),
    tiles([['🙋', 'tanya'], '→', ['🍎🍌🍎🍌', 'jawapan']], [['🍎🍎'], ['🍌🍌']]),
    tiles([['🍎🍎🍎', '3'], ['🍌🍌', '2']]),
  ],
  'l-118': [
    { kind: 'groups', rows: [['Kereta', '🚗', 3], ['Bas', '🚌', 5]] },
    tiles([['🚌'], '=', ['1 bas']]),
    { kind: 'groups', best: true, rows: [['Kereta', '🚗', 3], ['Bas', '🚌', 5], ['Basikal', '🚲', 2]] },
  ],

  // ---- Tahun 2 ----
  'l-120': [
    tiles([['rods', '10 puluh'], '=', ['flat', '1 ratus']], [['10 ratus'], '=', ['1 ribu']]),
    { kind: 'place', value: 245 },
    tiles([['245']], [['200'], '+', ['40'], '+', ['5']]),
  ],
  'l-121': [
    tiles([['digits:524:0'], '>', ['digits:381:0']], [['digits:352:1'], '>', ['digits:318:1']], [['digits:467:2'], '>', ['digits:463:2']]),
    tiles([['125', 'paling kecil'], '→', ['240'], '→', ['368']]),
    tiles([['digits:367:1'], '→', ['400']]),
  ],
  'l-123': [
    { kind: 'column', a: 243, op: '+', b: 125, heads: true, solved: false },
    { kind: 'column', a: 243, op: '+', b: 125, order: true },
    tiles([['cubes', '10 sa'], '→', ['rod', '1 puluh']], [['rods', '10 puluh'], '→', ['flat', '1 ratus']]),
  ],
  'l-124': [
    { kind: 'column', a: 468, op: '-', b: 135, order: true },
    { kind: 'column', a: 342, op: '-', b: 118, heads: true },
    tiles([['9'], '−', ['4'], '=', ['5', 'baki']], [['5', 'baki'], '+', ['4'], '=', ['9', 'nombor asal']]),
  ],
  'l-126': [
    tiles([['🍩🍩'], '+', ['🍩🍩'], '+', ['🍩🍩']], [['3'], '×', ['2'], '=', ['6']]),
    { kind: 'sets', sets: 4, each: 3, icon: '🍓' },
    tiles([['6'], '×', ['1'], '=', ['6']], [['6'], '×', ['0'], '=', ['0']]),
  ],
  'l-127': [
    { kind: 'sets', sets: 3, each: 4, icon: '🍪' },
    tiles([['5'], '×', ['4'], '=', ['20']], [['20'], '÷', ['4'], '=', ['5']]),
    { kind: 'sets', sets: 3, each: 2, icon: '🍬', rest: 1 },
  ],
  'l-20': [
    tiles([['pie:2/6', '6 bahagian semuanya'], '→', ['frac:2/6:bottom']]),
    tiles([['pie:2/6', '2 bahagian dipilih'], '→', ['frac:2/6:top']]),
    { kind: 'fraction', bars: [[2, 5], [4, 5]], look: 'bar' },
  ],
  'l-21': [
    tiles([['parts:1/10']], [['1/10'], '=', ['0.1']]),
    tiles([['parts:7/10']], [['7/10'], '=', ['0.7']]),
    tiles([['parts:9/10', '0.9']], [['parts:4/10', '0.4']]),
  ],
  'l-129': [
    { kind: 'column', a: 1250, op: '+', b: 1320, heads: true, money: true },
    tiles([['sen:5000', 'dibayar'], '−', ['RM32', 'harga'], '=', ['RM18', 'wang baki']]),
    tiles([['🐷', 'simpan dahulu'], '→', ['🛒', 'kemudian belanja']]),
  ],
  'l-22': [
    tiles([['1 jam'], '=', ['60 minit']], [['1 hari'], '=', ['24 jam']]),
    tiles([['clock:12:15']], [['1', '5 minit'], ['2', '10 minit'], ['3', '15 minit']]),
  ],
  'l-131': [
    tiles([['🐜'], '→', ['cm']], [['🚌'], '→', ['m']]),
    tiles([['✏️'], '→', ['g']], [['🐘'], '→', ['kg']]),
    tiles([['🥄'], '→', ['ml']], [['🛁'], '→', ['liter']]),
  ],
  'l-23': [
    tiles([['solid:cube', 'kubus'], ['solid:cuboid', 'kuboid']], [['6', 'permukaan'], ['8', 'bucu'], ['12', 'tepi']]),
    tiles([['solid:cube', 'kubus'], '→', ['shape:square', 'segi empat sama']]),
    tiles([['net', 'bentangan'], '→', ['solid:cube', 'kubus']]),
  ],
  'l-133': [
    tiles([['tally:1', '1'], ['tally:4', '4'], ['tally:5', '5']]),
    { kind: 'bars', rows: [['Epal', 4], ['Pisang', 7], ['Anggur', 2]] },
    { kind: 'bars', title: 'Buah kegemaran', rows: [['Epal', 4], ['Pisang', 7], ['Anggur', 2]] },
  ],

  // ---- Tahun 3 ----
  'l-135': [
    { kind: 'place', value: 3214 },
    tiles([['10 ratus'], '=', ['1 ribu']], [['10 ribu'], '=', ['10 000']]),
    { kind: 'place', value: 2306 },
  ],
  'l-136': [
    tiles([['digits:4821:0'], '>', ['digits:3975:0']], [['digits:4821:1'], '>', ['digits:4639:1']]),
    tiles([['digits:2640:1'], '→', ['3 000']]),
    tiles([['150'], '→', ['200', '+ 50'], '→', ['250', '+ 50']]),
  ],
  'l-138': [
    { kind: 'column', a: 2341, op: '+', b: 1526, order: true, heads: true },
    { kind: 'column', a: 2487, op: '+', b: 1365 },
    tiles([['2 980'], '→', ['3 000']], [['1 010'], '→', ['1 000']], [['3 000'], '+', ['1 000'], '=', ['4 000']]),
  ],
  'l-139': [
    tiles([['9 − 4 + 2']], [['9'], '−', ['4'], '=', ['5']], [['5'], '+', ['2'], '=', ['7']]),
    tiles([['y', 'anu'], '+', ['3'], '=', ['8']]),
    tiles([['y'], '+', ['3'], '=', ['8']], [['8'], '−', ['3'], '=', ['5', 'y']]),
  ],
  'l-141': [
    { kind: 'column', a: 214, op: '×', b: 3, order: true },
    tiles([['24'], '×', ['10'], '=', ['240']], [['24'], '×', ['100'], '=', ['2 400']]),
  ],
  'l-142': [
    tiles([['digits:846:0', 'mula di kiri'], '÷', ['2']], [['8 ÷ 2'], '=', ['4']]),
    tiles([['22'], '÷', ['5'], '=', ['4', 'baki 2']], [['4'], '×', ['5'], '+', ['2'], '=', ['22']]),
  ],
  'l-144': [
    { kind: 'fraction', bars: [[1, 2], [2, 4]], look: 'bar' },
    tiles([['1/2'], '→', ['2/4', '× 2']], [['2/4'], '→', ['1/2', '÷ 2']]),
    tiles([['4/8'], '→', ['2/4'], '→', ['1/2', 'termudah']]),
  ],
  'l-145': [
    tiles([['frac:2/5:top'], '+', ['frac:1/5:top'], '=', ['frac:3/5:top']]),
    tiles([['1/2'], '+', ['1/4']], [['2/4'], '+', ['1/4'], '=', ['3/4']]),
  ],
  'l-146': [
    tiles([['hundred:1', '1/100 = 0.01'], ['hundred:10', '1/10 = 0.10']]),
    tiles([['hundred:25'], '=', ['25%']]),
    tiles([['hundred:35']], [['35/100'], '=', ['0.35'], '=', ['35%']]),
  ],
  'l-24': [
    { kind: 'column', a: 2450, op: '+', b: 1235, heads: true, money: true },
    tiles([['📕', 'RM6'], '×', ['4'], '=', ['RM24']]),
    tiles([['RM24'], '÷', ['👦👧👦👧', '4 orang'], '=', ['RM6']]),
  ],
  'l-25': [
    tiles([['🇲🇾', 'ringgit'], ['🇹🇭', 'baht'], ['🇻🇳', 'dong']]),
    tiles([['🇲🇾', 'ringgit']], [['🇧🇳', 'dolar'], ['🇸🇬', 'dolar']]),
    tiles([['🇮🇩', 'rupiah'], ['🇹🇭', 'baht']], [['🇵🇭', 'peso'], ['🇻🇳', 'dong']]),
  ],
  'l-148': [
    tiles([['🍚', 'makanan'], ['🏠', 'rumah'], ['💊', 'ubat']]),
    tiles([['🎁', 'mainan baharu'], ['🎮', 'permainan video']]),
    tiles([['🍚', 'bayar'], '→', ['🐷', 'simpan'], '→', ['🎮', 'beli']]),
  ],
  'l-26': [
    tiles([['1 minit'], '=', ['60 saat']], [['1 jam'], '=', ['60 minit']]),
    tiles([['1 hari'], '=', ['24 jam']], [['1 minggu'], '=', ['7 hari']]),
    tiles([['2 jam'], '→', ['120 minit', '× 60']], [['120 minit'], '→', ['2 jam', '÷ 60']]),
  ],
  'l-150': [
    tiles([['1 m'], '=', ['100 cm']], [['1 cm'], '=', ['10 mm']]),
    tiles([['🍍', '1 kg'], '=', ['1 000 g']]),
    tiles([['1 liter'], '=', ['1 000 ml']]),
  ],
  'l-27': [
    tiles([['solid:prism', 'prisma']], [['shape:triangle', 'hujung'], '=', ['shape:triangle', 'hujung']]),
    tiles([['poly:6'], ['yes']], [['crooked'], ['no']]),
    tiles([['poly:5', '5 sisi'], ['poly:6', '6 sisi']], [['poly:7', '7 sisi'], ['poly:8', '8 sisi']]),
  ],
  'l-152': [tiles([['heart', 'paksi simetri']]), tiles([['grid', 'lajur 3, baris 2']])],
  'l-153': [
    tiles([['pie:1/1', 'semua data']]),
    tiles([['share', 'kuning paling banyak']]),
    tiles([['pie:1/2', '1/2'], ['pie:1/4', '1/4']]),
  ],
};
