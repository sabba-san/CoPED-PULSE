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

/** Keeps 1 000 on one line, and a sign with the number after it. */
export const keepNumbers = (text) => String(text || '').replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00A0').replace(/([-+×÷=]) (?=[\dR?])/g, '$1\u2060\u00A0');

const UNITS = { mm: 'milimeter', cm: 'sentimeter', m: 'meter', g: 'gram', kg: 'kilogram', ml: 'mililiter' };

/** Lesson text with symbols written as Malay words, for the read-aloud voice. */
export function toSpokenMalay(text) {
  return String(text || '')
    .replace(/[*`#]/g, '')
    .replace(/\d{1,3}(?: \d{3})+(?!\d)/g, (number) => number.replace(/ /g, ''))
    .replace(/RM(\d+)(?:\.(\d{2}))?/g, (_, ringgit, sen) => `${ringgit} ringgit${Number(sen) ? ` ${Number(sen)} sen` : ''}`)
    .replace(/(\d+)\/(\d+)/g, '$1 per $2')
    .replace(/(\d+):(\d{2})/g, '$1 $2')
    .replace(/(\d+)\.(\d+)/g, (_, whole, decimals) => `${whole} perpuluhan ${[...decimals].join(' ')}`)
    .replace(/=\s*\?/g, 'sama dengan berapa?')
    .replace(/\.\.\./g, '')
    .replace(/\b(mm|cm|kg|ml|m|g)\b/g, (unit) => UNITS[unit])
    .replace(/\s[-−]\s/g, ' tolak ')
    .replace(/\+/g, ' tambah ')
    .replace(/×/g, ' darab ')
    .replace(/÷/g, ' bahagi ')
    .replace(/=/g, ' sama dengan ')
    .replace(/%/g, ' peratus')
    .replace(/\s+/g, ' ')
    .replace(/\s([.,?])/g, '$1')
    .trim();
}

/** What the read-aloud voice says for a card: only the newest step, once the example has started. */
export function spokenCard(card) {
  return toSpokenMalay(card.steps?.length ? card.steps[card.steps.length - 1] : card.text);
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
 * No picture: l-131 (choose a unit), l-142 (long division) and l-25 (currency names).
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
