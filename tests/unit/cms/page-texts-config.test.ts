import type { ArrayField, Field, PayloadRequest } from 'payload'
import { describe, expect, it } from 'vitest'

import { aboutCopy } from '@/content/copy/about'
import { homeCopy } from '@/content/copy/home'
import { teacherCopy } from '@/content/copy/teacher'
import { PageTexts } from '@/globals/pageTexts'
import { PAGE_TEXT_DEFAULTS } from '@/globals/pageTexts/defaults'

/** The Seitentexte global's config: defaults that fit their fields, and admin-only access. */

interface Leaf {
  path: string
  field: Field
}

/** Every field with a value, by dotted path; layout fields (tabs, rows, collapsibles) are walked. */
function leaves(fields: readonly Field[], prefix = ''): Leaf[] {
  return fields.flatMap((field): Leaf[] => {
    if (field.type === 'tabs') {
      return field.tabs.flatMap((tab) =>
        leaves(tab.fields, 'name' in tab && tab.name ? `${prefix}${tab.name}.` : prefix),
      )
    }
    if (field.type === 'row' || field.type === 'collapsible') return leaves(field.fields, prefix)
    if (field.type === 'group' && 'name' in field && field.name) {
      return leaves(field.fields, `${prefix}${field.name}.`)
    }
    return 'name' in field && field.name ? [{ path: `${prefix}${field.name}`, field }] : []
  })
}

const ALL = leaves(PageTexts.fields)
const byPath = new Map(ALL.map((leaf) => [leaf.path, leaf.field]))

/** Texts whose code copy is empty: nothing shows until the admin fills them in. */
const STARTS_EMPTY = new Set(['about.storyClosing', 'training.professionalTagline'])

function arrayDefault(field: ArrayField): unknown[] {
  const value = field.defaultValue
  const rows = typeof value === 'function' ? (value as () => unknown)() : value
  return Array.isArray(rows) ? rows : []
}

describe('Seitentexte defaults', () => {
  const texts = ALL.filter(({ field }) => field.type === 'text' || field.type === 'textarea')

  // `leaves` doesn't walk into arrays, so these are the page texts and heading parts only.
  it('gives every page text a default that fits its maximum length', () => {
    expect(texts.length).toBeGreaterThan(25)
    for (const { path, field } of texts) {
      if (field.type !== 'text' && field.type !== 'textarea') continue
      if (STARTS_EMPTY.has(path)) {
        expect(field.defaultValue, path).toBeUndefined()
        continue
      }
      expect(typeof field.defaultValue, path).toBe('string')
      expect((field.defaultValue as string).length, path).toBeLessThanOrEqual(field.maxLength ?? 0)
    }
  })

  it('fills text lists with fresh copies that fit their rows', () => {
    const lists = ALL.filter(
      (leaf): leaf is { path: string; field: ArrayField } =>
        leaf.field.type === 'array' && leaf.field.defaultValue !== undefined,
    )
    expect(lists.map((leaf) => leaf.path)).toEqual([
      'home.teacherBio',
      'about.storyParagraphs',
      'about.storyFacts',
    ])
    for (const { path, field } of lists) {
      const first = arrayDefault(field)
      const second = arrayDefault(field)
      expect(first.length, path).toBeGreaterThan(0)
      expect(first.length, path).toBeLessThanOrEqual(field.maxRows ?? Infinity)
      expect(first).toEqual(second)
      expect(first[0]).not.toBe(second[0])
    }
    const paragraphMax = (byPath.get('about.storyParagraphs') as ArrayField).fields.find(
      (child) => 'name' in child && child.name === 'text',
    )
    for (const row of arrayDefault(byPath.get('about.storyParagraphs') as ArrayField)) {
      expect((row as { text: string }).text.length).toBeLessThanOrEqual(
        (paragraphMax as { maxLength: number }).maxLength,
      )
    }
  })

  it('has no defaults for images or the terms', () => {
    for (const path of [
      'home.seals',
      'about.certificates',
      'training.accreditations',
      'training.certificateImage',
      'pricing.terms',
    ]) {
      const field = byPath.get(path)
      expect(field, path).toBeDefined()
      expect((field as { defaultValue?: unknown }).defaultValue, path).toBeUndefined()
    }
  })

  it('takes the defaults from the code copy', () => {
    expect(PAGE_TEXT_DEFAULTS.home.heroHeading).toEqual(homeCopy.hero.heading)
    expect(PAGE_TEXT_DEFAULTS.home.teacherBio).toEqual(teacherCopy.bio.map((text) => ({ text })))
    expect(PAGE_TEXT_DEFAULTS.about.philosophy).toEqual({
      text: aboutCopy.philosophy.quote,
      accent: aboutCopy.philosophy.accent,
    })
    expect(byPath.get('home.heroLead')).toMatchObject({ defaultValue: homeCopy.hero.lead })
    expect(byPath.get('about.philosophy.accent')).toMatchObject({
      defaultValue: aboutCopy.philosophy.accent,
    })
  })
})

describe('Seitentexte access', () => {
  const args = (user: unknown) => ({ req: { user } as PayloadRequest })
  const admin = { id: 1, role: 'admin' }
  const editor = { id: 2, role: 'editor' }

  it('is admin only and hidden from the editor', () => {
    const access = PageTexts.access!
    expect(access.update!(args(admin) as never)).toBe(true)
    expect(access.update!(args(editor) as never)).toBe(false)
    expect(access.readVersions!(args(editor) as never)).toBe(false)
    const hidden = PageTexts.admin!.hidden as (args: { user: unknown }) => boolean
    expect(hidden({ user: editor })).toBe(true)
    expect(hidden({ user: admin })).toBe(false)
  })

  it('lets visitors read only the published version', () => {
    expect(PageTexts.access!.read!(args(null) as never)).toEqual({
      _status: { equals: 'published' },
    })
  })
})
