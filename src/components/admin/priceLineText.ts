/** A price line's name and unit, as plain text. */
export interface PriceLineData {
  name?: string | null
  unit?: string | null
}

/**
 * The row label in a price group, e.g. "1× pro Woche · pro Monat". The editor sees only the amount
 * field, so the label says which line she is changing. `rowNumber` counts from 0.
 */
export function priceLineLabel(data: PriceLineData | null | undefined, rowNumber = 0): string {
  const parts = [data?.name, data?.unit]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part))
  return parts.length > 0 ? parts.join(' · ') : `Block ${rowNumber + 1}`
}
