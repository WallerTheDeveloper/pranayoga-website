import type { Field } from 'payload'

import { PSYCHOLOGICAL_YOGA_SLUG, seedCourses } from '../../../seed/data/courses'
import { seedPriceGroups } from '../../../seed/data/prices'
import { seedTeacherTraining } from '../../../seed/data/teacherTraining'
import { Courses } from '@/collections/Courses'
import { TeacherTraining } from '@/globals/TeacherTraining'
import { textLines } from '@/lib/text'

/** The field at `path`, looking through unnamed tabs, rows and collapsibles. */
function findField(fields: readonly Field[], path: readonly string[]): Field | undefined {
  const [head, ...rest] = path
  for (const field of fields) {
    const named = 'name' in field ? field.name : undefined
    if (named === head) {
      if (rest.length === 0) return field
      if ('fields' in field) return findField(field.fields, rest)
    }
    if (field.type === 'tabs') {
      for (const tab of field.tabs) {
        const found =
          'name' in tab && tab.name === head
            ? findField(tab.fields, rest)
            : !('name' in tab && tab.name)
              ? findField(tab.fields, path)
              : undefined
        if (found) return found
      }
    }
    if (!named && 'fields' in field) {
      const found = findField(field.fields, path)
      if (found) return found
    }
  }
  return undefined
}

function maxLengthOf(fields: readonly Field[], path: readonly string[]): number {
  const field = findField(fields, path)
  if (!field || !('maxLength' in field) || typeof field.maxLength !== 'number') {
    throw new Error(`No maxLength on ${path.join('.')}`)
  }
  return field.maxLength
}

function course(slug: string) {
  const found = seedCourses.find((item) => item.slug === slug)
  if (!found) throw new Error(`No seed course ${slug}`)
  return found
}

const PRANA = 'In der Yogatradition bezeichnet Prana die Lebensenergie.'

describe('her texts from the 2026-12-02 test', () => {
  it('Rücken Yoga: the card says "…Rückenschmerzen vorbeugen.", the lead ends at "Rückenschmerzen"', () => {
    const back = course('ruecken-yoga')
    expect(back.cardTeaser).toBe(
      'Den Rücken stärken, Verspannungen lösen und Rückenschmerzen vorbeugen.',
    )
    expect(back.hero.lead).toBe('Den Rücken stärken, Verspannungen lösen und Rückenschmerzen')
  })

  it('Psychologisches Yoga: the card says "Erwecke deine Lebensenergie."', () => {
    expect(course(PSYCHOLOGICAL_YOGA_SLUG).cardTeaser).toBe('Erwecke deine Lebensenergie.')
  })

  it('Psychologisches Yoga: the Prana paragraph is the lead\'s second line, not in "Weitere Infos"', () => {
    const psych = course(PSYCHOLOGICAL_YOGA_SLUG)
    const lines = textLines(psych.hero.lead)
    expect(lines).toHaveLength(2)
    expect(lines[0]).toMatch(/mit innerer Anspannung umzugehen\.$/)
    expect(lines[1]).toMatch(new RegExp(`^${PRANA}`))
    expect(psych.moreInfo?.paragraphs[0]).toMatch(/^Der Kurs findet in der Gruppe statt/)
    expect(psych.moreInfo?.paragraphs.join(' ')).not.toContain(PRANA)
  })

  it('every course text fits its admin field', () => {
    const leadMax = maxLengthOf(Courses.fields, ['hero', 'lead'])
    const teaserMax = maxLengthOf(Courses.fields, ['cardTeaser'])
    for (const item of seedCourses) {
      expect(item.hero.lead.length, item.slug).toBeLessThanOrEqual(leadMax)
      expect(item.cardTeaser.length, item.slug).toBeLessThanOrEqual(teaserMax)
    }
  })

  it('Zertifizierung starts with her two sentences and fits the field', () => {
    const text = seedTeacherTraining.certification ?? ''
    expect(text).toMatch(
      /^Unsere Ausbildungen sind zertifiziert\. Nach erfolgreichem Abschluss erhältst du ein Zertifikat\. Nach erfolgreichem Abschluss erhältst du ein international anerkanntes/,
    )
    expect(text.length).toBeLessThanOrEqual(maxLengthOf(TeacherTraining.fields, ['certification']))
  })

  it('the 10er-Karte is valid 12 weeks', () => {
    const card = seedPriceGroups.find((group) => group.title === '10er-Karte')
    const texts = JSON.stringify(card)
    expect(texts).toContain('12 Wochen gültig')
    expect(texts).not.toContain('14 Wochen')
  })

  it('the one-card groups come first, so Preise shows them in one row above Regelmäßig üben', () => {
    expect(seedPriceGroups.map((group) => [group.title, group.blocks.length])).toEqual([
      ['Probestunde', 1],
      ['10er-Karte', 1],
      ['Psychologisches Yoga', 1],
      ['Regelmäßig üben', 3],
      ['Ganz für Sie allein', 2],
    ])
  })
})
