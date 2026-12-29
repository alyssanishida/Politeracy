/** Dates are plain YYYY-MM-DD strings read as local days, so no time zone can shift a deadline. */
export function parseDay(day: string) {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export function toDay(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
export function addDays(day: string, n: number) {
  const d = parseDay(day)
  d.setDate(d.getDate() + n)
  return toDay(d)
}
export function daysUntil(day: string, today = toDay(new Date())) {
  return Math.round((parseDay(day).getTime() - parseDay(today).getTime()) / 86_400_000)
}
export function longDate(day: string) {
  return parseDay(day).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
}
export function shortDate(day: string) {
  return parseDay(day).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
export function fullDate(day: string) {
  return parseDay(day).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

/** U.S. elections usually fall on the Tuesday after the first Monday. */
export function electionTuesday(year: number, month: number) {
  const first = new Date(year, month - 1, 1)
  const firstMonday = 1 + ((8 - first.getDay()) % 7)
  return toDay(new Date(year, month - 1, firstMonday + 1))
}

/** The next presidential or midterm general election after today. */
export function nextFederalElection(today = toDay(new Date())) {
  let y = parseDay(today).getFullYear()
  while (y % 2 || electionTuesday(y, 11) <= today) y++
  return electionTuesday(y, 11)
}
