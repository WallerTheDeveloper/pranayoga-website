import { textLines } from '@/lib/text'

describe('textLines', () => {
  it('gives one trimmed paragraph per line and drops empty lines', () => {
    expect(textLines(' Erster Absatz. \r\n\n  \nZweiter Absatz.\n')).toEqual([
      'Erster Absatz.',
      'Zweiter Absatz.',
    ])
  })

  it('keeps a single line as one paragraph', () => {
    expect(textLines('Nur ein Absatz.')).toEqual(['Nur ein Absatz.'])
  })

  it('gives nothing for an empty or missing text', () => {
    expect(textLines('')).toEqual([])
    expect(textLines('   \n ')).toEqual([])
    expect(textLines(null)).toEqual([])
    expect(textLines(undefined)).toEqual([])
  })
})
