import { containsAllAnswers, containsAnswer } from '../utils/paperAnswer.js';

/** Paper Scan: the learner works on paper, types the final answer and attaches a photo. Only the typed answer is checked. */

export const MAX_PAPER_ANSWERS = 5;

/** The website's built-in maths tasks. Each one belongs to the module that teaches it. */
const BUILT_IN = {
  'm-28': {
    ms: ['Selesaikan dalam bentuk lazim di atas kertas (tunjukkan langkah kumpul semula Puluh dan Sa): 39 + 47 = ___ dan 63 - 7 = ___', 'Taip kedua-dua jawapan'],
    en: ['Solve in column form on paper (show how you regroup Tens and Ones): 39 + 47 = ___ and 63 - 7 = ___', 'Type both answers'],
    check: (typed) => containsAllAnswers(typed, ['86', '56']),
  },
  'm-29': {
    ms: ['Tunjukkan jalan kerja pengiraan baki wang dalam bentuk lazim di atas kertas: RM90.00 - RM54.60 - RM27.00 = ___', 'Contoh: RM1.50'],
    en: ['Work out the money left in column form on paper: RM90.00 - RM54.60 - RM27.00 = ___', 'Example: RM1.50'],
    check: (typed) => containsAnswer(typed, '8.4'),
  },
  'm-33': {
    ms: ['Tunjukkan langkah pertukaran unit dan jalan kerja darab di atas kertas: 6 x 6 m 80 cm = ___ m ___ cm', 'Contoh: 12 m 30 cm'],
    en: ['Show how you convert the units and multiply on paper: 6 x 6 m 80 cm = ___ m ___ cm', 'Example: 12 m 30 cm'],
    check: (typed) => containsAllAnswers(typed, ['40', '80']) || containsAnswer(typed, '4080') || containsAnswer(typed, '40.8'),
  },
  'm-40': {
    ms: ['Selesaikan persamaan berikut di atas kertas latihan dengan menunjukkan semua langkah pengiraan: (a) 3x - 4 = 11  (b) (y / 2) + 3 = 7', 'Contoh: x = 1, y = 2'],
    en: ['Solve these equations on paper and show every step: (a) 3x - 4 = 11  (b) (y / 2) + 3 = 7', 'Example: x = 1, y = 2'],
    check: (typed) => containsAllAnswers(typed, ['x=5', 'y=8']),
  },
  'm-48': {
    ms: ['Selesaikan persamaan kuadratik x² + 2x - 15 = 0 menggunakan kaedah pemfaktoran di atas kertas, dan lakarkan bentuk graf f(x) = x² + 2x - 15.', 'Contoh: x = 1, x = -2'],
    en: ['Solve the quadratic equation x² + 2x - 15 = 0 by factorisation on paper, and sketch the graph of f(x) = x² + 2x - 15.', 'Example: x = 1, x = -2'],
    check: (typed) => containsAllAnswers(typed, ['3', '-5']),
  },
  'm-58': {
    ms: ['Diberi f(x) = 2x - 3 dan g(x) = x + 4. Cari fg(x) dan f⁻¹(x) di atas kertas dengan menunjukkan semua langkah.', 'Contoh: fg(x) = x + 1, f⁻¹(x) = x / 2'],
    en: ['Given f(x) = 2x - 3 and g(x) = x + 4. Find fg(x) and f⁻¹(x) on paper and show every step.', 'Example: fg(x) = x + 1, f⁻¹(x) = x / 2'],
    check: (typed) => containsAllAnswers(typed, ['2x+5', '(x+3)/2']),
  },
};

export const hasBuiltInPaperTask = (moduleId) => Object.hasOwn(BUILT_IN, moduleId);

/**
 * The Paper Scan task of a module, or null when it has none.
 * `module.worksheet`: nothing = the built-in task if there is one, `enabled: false` = off, otherwise the instructor's own task.
 */
export function getPaperTask(module, lang = 'ms') {
  const own = module?.worksheet;
  if (own) {
    if (!own.enabled) return null;
    return {
      instruction: own.instruction,
      placeholder: own.placeholder,
      referenceUrl: own.referenceUrl,
      check: (typed) => own.acceptedAnswers.some((answer) => containsAnswer(typed, answer)),
    };
  }
  if (!hasBuiltInPaperTask(module?.id)) return null;
  const { check, ...text } = BUILT_IN[module.id];
  const [instruction, placeholder] = text[lang] || text.ms;
  return { instruction, placeholder, check };
}

/** Editor form of `module.worksheet`, and back. "off" keeps the instructor's own task for later. */
export const paperToForm = (worksheet) => ({
  mode: !worksheet ? 'auto' : worksheet.enabled ? 'own' : 'off',
  instruction: worksheet?.instruction || '',
  placeholder: worksheet?.placeholder || '',
  referenceUrl: worksheet?.referenceUrl || '',
  answers: (worksheet?.acceptedAnswers || []).join('\n'),
});

export const paperAnswerLines = (text) => String(text || '').split('\n').map((line) => line.trim()).filter(Boolean);

export function paperFromForm(form) {
  if (!form || form.mode === 'auto') return null;
  return {
    enabled: form.mode === 'own',
    instruction: form.instruction.trim(),
    placeholder: form.placeholder.trim(),
    referenceUrl: form.referenceUrl.trim(),
    acceptedAnswers: paperAnswerLines(form.answers).slice(0, MAX_PAPER_ANSWERS),
  };
}
