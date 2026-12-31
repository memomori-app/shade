const AMOUNT =
  /^([-+−]?)[\p{Sc}円]?\s?([-+−]?)((?:\d{1,3}(?:,\d{2,3})*,\d{3}|\d+)?(?:\.\d+)?(?:e[-+]?\d+)?)\s?[\p{Sc}円%]?$/iu

export function readNumber(text: string): number | null {
  const [, before, after, digits] = AMOUNT.exec(text.trim()) ?? []
  if (!digits || (before && after)) return null
  const size = Number(digits.replaceAll(',', ''))
  if (!Number.isFinite(size)) return null
  const sign = before || after
  return sign === '-' || sign === '−' ? -size : size
}
