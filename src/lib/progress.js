// Söz kaliti: bir xil söz boşqa kunda takrorlanişi mümkin, şuning uçun kun raqami bilan birga.
export const wordKey = (day, en) => `${day}:${en}`

// progress[key] = { s: 'k' | 'u', k: nechta "bildim", u: nechta "bilmadim", t: oxirgi vaqt }
export function markProgress(progress, key, known) {
  const p = progress[key] || { k: 0, u: 0 }
  return {
    ...progress,
    [key]: { s: known ? 'k' : 'u', k: p.k + (known ? 1 : 0), u: p.u + (known ? 0 : 1), t: Date.now() },
  }
}
