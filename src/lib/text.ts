/**
 * A textarea's paragraphs, one per line: trimmed, empty lines dropped. The admin's multi-line
 * fields (course lead, training teaser) use it.
 */
export function textLines(text: string | null | undefined): string[] {
  if (!text) return []
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
}
