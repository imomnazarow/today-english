import LESSONS from '../data/words'

// 1-kun: 2026-yil 11-dekabr (Juma). Oy raqami 0 dan boşlanadi (11 = dekabr).
export const START = { y: 2026, m: 11, d: 11 }
const MS = 86400000
const utc = (y, m, d) => Date.UTC(y, m, d)

export const DAY_NAMES = ['Yakşanba', 'Duşanba', 'Seşanba', 'Çorşanba', 'Payşanba', 'Juma', 'Şanba']
export const MONTH_NAMES = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentyabr', 'Oktyabr', 'Noyabr', 'Dekabr']

export const dateOf = (n) => new Date(START.y, START.m, START.d + n - 1)
export const numberOf = (date) =>
  Math.round((utc(date.getFullYear(), date.getMonth(), date.getDate()) - utc(START.y, START.m, START.d)) / MS) + 1
export const keyOf = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const lessonOf = (n) => LESSONS.find((l) => l.day === n) || null
export const TOTAL_LESSONS = LESSONS.length

const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i)

/**
 * n-kun uchun reja.
 *  - Har kuni: yangi lüğat (n-kun).
 *  - Hafta (duşanbadan yakşanbagacha) içida: hafta boşidan bügüngaça bölgan kunlar takrorlanadi.
 *  - Duşanba: oldingi Şanba + Yakşanba; Seşanba: oldingi Yakşanba (+ Duşanba) — hafta oxiri kam takrorlanmasligi uçun.
 *  - Yakşanba: haftalik takrorlaş + (2-haftadan boşlab) oldingi hafta sözlari.
 */
export function planFor(n) {
  const wd = dateOf(n).getDay() // 0 = Yakşanba
  const weekStart = n - ((wd + 6) % 7) // duşanba kunining raqami
  const review = []
  const add = (nums, tag) =>
    nums.filter((k) => k >= 1 && k < n && lessonOf(k)).forEach((k) => review.push({ lesson: lessonOf(k), tag }))

  if (wd === 1) add([n - 2, n - 1], 'carry')
  else if (wd === 2) add([n - 2], 'carry')
  add(range(Math.max(1, weekStart), n - 1), 'week')
  if (wd === 0 && weekStart > 1) add(range(Math.max(1, weekStart - 7), weekStart - 1), 'prevweek')

  return { n, date: dateOf(n), wd, newLesson: lessonOf(n), review }
}

export const tagLabel = (tag, wd) =>
  tag === 'carry' ? 'Oldingi hafta oxiri' : tag === 'prevweek' ? 'Oldingi hafta takrori' : wd === 0 ? 'Haftalik takrorlaş' : 'Takrorlaş'
