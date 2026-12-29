function syllables(word: string) {
  const w = word.toLowerCase().replace(/[^a-z]/g, '')
  if (w.length <= 3) return w ? 1 : 0
  const groups = w.replace(/(?:[^laeiouy]es|[^dt]ed|[^laeiouy]e)$/, '').match(/[aeiouy]{1,2}/g)
  return Math.max(1, groups?.length ?? 1)
}
const wordsIn = (text: string) => text.replace(/[$%(),"“”]/g, ' ').split(/\s+/).filter((w) => /[a-z0-9]/i.test(w))

/** Flesch-Kincaid school grade: longer sentences and longer words score higher. An estimate, not a judgment. */
export function readingGrade(text: string) {
  const words = wordsIn(text)
  const sentences = Math.max(1, (text.match(/[.!?](\s|$)/g) ?? []).length)
  const beats = words.reduce((n, w) => n + Math.max(1, syllables(w)), 0)
  return Math.max(1, Math.round(0.39 * (words.length / sentences) + 11.8 * (beats / words.length) - 15.59))
}
/** Reading time at 200 words a minute, a relaxed adult pace. */
export function readingSeconds(text: string) {
  return (wordsIn(text).length / 200) * 60
}
