/**
 * One edited question, ready to save. The form shows the question, its options and its hint, so everything
 * else on the saved question is kept. An explanation goes when its option or the right answer changes.
 */
export function cleanQuestion(q, saved) {
  const options = q.options
    .map((o) => {
      const text = String(o.text || '').trim();
      const old = saved?.correctKey === q.correctKey && saved.options.find((s) => s.key === o.key);
      return old && old.text.trim() === text ? old : { key: o.key, text };
    })
    .filter((o) => o.text);
  const question = { ...saved, id: q.id, question: String(q.question || '').trim(), options, correctKey: q.correctKey };
  const conceptHint = String(q.conceptHint || '').trim();
  if (conceptHint) question.conceptHint = conceptHint;
  else delete question.conceptHint;
  if (question.correctText) question.correctText = options.find((o) => o.key === q.correctKey)?.text;
  return question;
}
