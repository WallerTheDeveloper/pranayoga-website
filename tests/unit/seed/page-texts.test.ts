import {
  pageTextImages,
  SEED_ACCREDITATIONS,
  SEED_CERTIFICATES,
  seedPricingTerms,
} from '../../../seed/data/pageTexts'

interface Node {
  type: string
  tag?: string
  text?: string
  format?: number
  children?: Node[]
}

describe('seed Teilnahmebedingungen', () => {
  it('has a heading and a paragraph per item, then the note and the closing line', () => {
    const children = seedPricingTerms().root.children as Node[]
    expect(children).toHaveLength(9 * 2 + 2)
    expect(children[0]).toMatchObject({ type: 'heading', tag: 'h3' })
    expect(children[0]?.children?.[0]?.text).toBe('1. Pünktlichkeit')
    expect(children.at(-1)?.children?.[0]?.text).toBe(
      'Danke für dein Vertrauen und deine Achtsamkeit.',
    )
  })

  it('sets the words she bolded in bold, the rest plain', () => {
    const first = (seedPricingTerms().root.children as Node[])[1]!
    expect(first.children?.map((node) => [node.text, node.format])).toEqual([
      ['Bitte ', 0],
      ['10 Minuten', 1],
      [
        ' vor Kursbeginn im Studio sein. Verspäteter Eintritt ist bis max. 10 Minuten nach Beginn leise möglich.',
        0,
      ],
    ])
  })

  it('returns a fresh tree each call', () => {
    expect(seedPricingTerms()).not.toBe(seedPricingTerms())
    expect(seedPricingTerms().root.children[0]).not.toBe(seedPricingTerms().root.children[0])
  })
})

describe('seed Seitentexte images', () => {
  it('lists every certificate and accreditation file for the manifest check', () => {
    const files = pageTextImages()
    for (const item of [...SEED_CERTIFICATES, ...SEED_ACCREDITATIONS]) {
      expect(files).toContain(item.file)
    }
    expect(files).toContain('certificate-sample-teacher-training.jpg')
    expect(files).toContain('pricing-terms.jpg')
  })
})
