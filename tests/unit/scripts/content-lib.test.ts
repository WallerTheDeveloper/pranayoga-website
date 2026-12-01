import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { diff, flatten, formatChanges } from '../../../scripts/content/lib/diff'
import { mergeEnvFile, parseOptions, parseSiteUrl } from '../../../scripts/content/lib/options'
import { replaceInText } from '../../../scripts/content/lib/richText'
import { alignRows, applyPatch } from '../../../scripts/content/lib/rows'
import { canonicalJson, omit, pick } from '../../../scripts/content/lib/values'

const richText = (text: string) => ({
  root: { type: 'root', children: [{ type: 'paragraph', children: [{ type: 'text', text }] }] },
})

describe('diff', () => {
  it('flattens to paths, skipping row ids and empty values', () => {
    const flat = flatten({
      title: 'Hatha',
      lead: '',
      quote: null,
      rows: [{ id: 'r1', text: 'a', image: 4 }],
      show: false,
    })
    expect([...flat]).toEqual([
      ['title', 'Hatha'],
      ['rows.0.text', 'a'],
      ['rows.0.image', 4],
      ['show', false],
    ])
  })

  it('compares rich text as one value, whatever the key order', () => {
    const stored = { root: { children: [], type: 'root' } }
    const sent = { root: { type: 'root', children: [] } }
    expect(diff({ terms: stored }, { terms: sent })).toEqual([])
    expect(diff({ terms: richText('a') }, { terms: richText('b') })).toHaveLength(1)
  })

  it('lists added, changed and removed paths', () => {
    expect(diff({ a: 'x', b: 1, gone: 'y' }, { a: 'z', b: 1, added: true })).toEqual([
      { path: 'a', before: 'x', after: 'z' },
      { path: 'added', before: undefined, after: true },
      { path: 'gone', before: 'y', after: undefined },
    ])
  })

  it('formats changes with truncated text, rich text and placeholder labels', () => {
    const long = 'x'.repeat(100)
    const lines = formatChanges(
      [
        { path: 'lead', before: long, after: 'kurz' },
        { path: 'image', before: 3, after: -1 },
        { path: 'terms', before: undefined, after: `rich text ${canonicalJson(richText('a'))}` },
        { path: 'show', before: true, after: undefined },
      ],
      new Map([[-1, '[new image a.jpg]']]),
    )
    expect(lines[0]).toBe(`  lead: "${'x'.repeat(69)}…" → "kurz"`)
    expect(lines[1]).toBe('  image: 3 → [new image a.jpg]')
    expect(lines[2]).toBe('  terms: – → rich text')
    expect(lines[3]).toBe('  show: true → –')
  })
})

describe('alignRows', () => {
  it('gives desired rows the current ids by position, at any depth', () => {
    const current = {
      blocks: [{ id: 'b1', name: 'Alt', inclusions: [{ id: 'i1', text: 'x' }] }],
      faqs: [{ id: 'f1', question: 'q' }],
    }
    const desired = {
      blocks: [
        { name: 'Neu', inclusions: [{ text: 'y' }, { text: 'z' }] },
        { name: 'Zweiter', inclusions: [] },
      ],
      faqs: [],
    }
    expect(alignRows(current, desired)).toEqual({
      blocks: [
        { id: 'b1', name: 'Neu', inclusions: [{ id: 'i1', text: 'y' }, { text: 'z' }] },
        { name: 'Zweiter', inclusions: [] },
      ],
      faqs: [],
    })
    expect(desired.blocks[0]).not.toHaveProperty('id')
  })

  it('keeps a set current value for the listed keys only', () => {
    const current = { hero: { image: 7, lead: 'alt' }, items: [{ image: null }, { image: 9 }] }
    const desired = { hero: { image: 1, lead: 'neu' }, items: [{ image: 2 }, { image: 3 }] }
    expect(alignRows(current, desired, new Set(['image']))).toEqual({
      hero: { image: 7, lead: 'neu' },
      items: [{ image: 2 }, { image: 9 }],
    })
  })

  it('leaves rich text and plain values as they are', () => {
    const terms = richText('a')
    expect(alignRows({ terms: richText('b') }, { terms }).terms).toBe(terms)
    expect(alignRows('x', ['a', 'b'])).toEqual(['a', 'b'])
  })
})

describe('applyPatch', () => {
  it('keeps keys the patch leaves out, also in groups and rows matched by id', () => {
    const current = {
      audience: { heading: 'Für wen?', quote: 'q' },
      rows: [
        { id: 'r1', text: 'a', image: 5 },
        { id: 'r2', text: 'b' },
      ],
      title: 'T',
    }
    const patch = { audience: { quote: null }, rows: [{ id: 'r1', text: 'neu' }, { text: 'c' }] }
    expect(applyPatch(current, patch)).toEqual({
      audience: { heading: 'Für wen?', quote: null },
      rows: [{ id: 'r1', text: 'neu', image: 5 }, { text: 'c' }],
      title: 'T',
    })
    expect(current.rows).toHaveLength(2)
  })

  it('replaces rich text whole and skips undefined values', () => {
    const terms = richText('neu')
    expect(applyPatch({ terms: richText('alt'), a: 1 }, { terms, a: undefined })).toEqual({
      terms,
      a: 1,
    })
  })
})

describe('replaceInText', () => {
  it('replaces inside text nodes only and returns a copy', () => {
    const tree = {
      root: {
        type: 'root',
        children: [
          { type: 'heading', children: [{ type: 'text', text: '[4. WhatsApp-Gruppe]' }] },
          { type: 'link', url: 'WhatsApp-Gruppe', children: [] },
        ],
      },
    }
    const result = replaceInText(tree, 'WhatsApp-Gruppe', 'WhatsApp')
    expect(result.root.children[0]).toEqual({
      type: 'heading',
      children: [{ type: 'text', text: '[4. WhatsApp]' }],
    })
    expect(result.root.children[1]).toEqual(tree.root.children[1])
    expect(tree.root.children[0]?.children[0]?.text).toBe('[4. WhatsApp-Gruppe]')
    expect(replaceInText(null, 'a', 'b')).toBeNull()
  })
})

describe('values', () => {
  it('picks and omits keys without changing the source', () => {
    const source = { a: 1, b: 2, c: 3 }
    expect(pick(source, ['a', 'x'])).toEqual({ a: 1, x: undefined })
    expect(pick(null, ['a'])).toEqual({ a: undefined })
    expect(omit(source, ['b'])).toEqual({ a: 1, c: 3 })
    expect(source).toEqual({ a: 1, b: 2, c: 3 })
  })

  it('writes canonical JSON with sorted keys and no undefined values', () => {
    expect(canonicalJson({ b: [1, { d: 1, c: undefined }], a: 'x' })).toBe(
      '{"a":"x","b":[1,{"d":1}]}',
    )
    expect(canonicalJson(undefined)).toBe('null')
  })
})

describe('options', () => {
  const ENV = { CONTENT_ADMIN_EMAIL: 'admin@example.com', CONTENT_ADMIN_PASSWORD: 'pw' }
  let dir: string

  beforeEach(() => {
    dir = mkdtempSync(path.join(tmpdir(), 'content-options-'))
  })
  afterEach(() => {
    rmSync(dir, { recursive: true, force: true })
  })

  it('accepts https anywhere and plain http only on this machine', () => {
    expect(parseSiteUrl('https://staging.example.com/admin')).toBe('https://staging.example.com')
    expect(parseSiteUrl('http://localhost:3000/')).toBe('http://localhost:3000')
    expect(parseSiteUrl('http://127.0.0.1:3000')).toBe('http://127.0.0.1:3000')
    expect(() => parseSiteUrl('http://staging.example.com')).toThrow(/must use https/)
    expect(() => parseSiteUrl('ftp://x')).toThrow(/must use https/)
    expect(() => parseSiteUrl('kein url')).toThrow(/not a valid URL/)
  })

  it('reads flags and env, with optional basic auth and client email', () => {
    expect(parseOptions(['--help'], {})).toBe('help')
    const options = parseOptions(['--dry-run', '--url', 'https://site.example'], {
      ...ENV,
      CONTENT_BASIC_AUTH: 'user:pass',
      CONTENT_CLIENT_EMAIL: ' ',
    })
    expect(options).toEqual({
      baseUrl: 'https://site.example',
      dryRun: true,
      adminEmail: 'admin@example.com',
      adminPassword: 'pw',
      basicAuth: 'user:pass',
      clientEmail: undefined,
    })
  })

  it('names every missing or malformed variable', () => {
    expect(() => parseOptions([], { CONTENT_BASIC_AUTH: 'nocolon' })).toThrow(
      /CONTENT_ADMIN_EMAIL is required[\s\S]*CONTENT_ADMIN_PASSWORD is required[\s\S]*user:password/,
    )
    expect(() => parseOptions([], { ...ENV, CONTENT_CLIENT_EMAIL: 'no-mail' })).toThrow(
      'CONTENT_CLIENT_EMAIL must be an email address',
    )
    expect(() => parseOptions(['--env-file', path.join(dir, 'missing.env')], ENV)).toThrow(
      /--env-file not found/,
    )
    expect(() => parseOptions(['--unknown'], ENV)).toThrow()
  })

  it('reads an env file, with variables already set winning', () => {
    const file = path.join(dir, 'content.env')
    writeFileSync(file, 'CONTENT_ADMIN_EMAIL=file@example.com\nCONTENT_ADMIN_PASSWORD=from-file\n')
    expect(mergeEnvFile({ CONTENT_ADMIN_PASSWORD: 'set' }, file)).toEqual({
      CONTENT_ADMIN_EMAIL: 'file@example.com',
      CONTENT_ADMIN_PASSWORD: 'set',
    })
    expect(mergeEnvFile({ A: '1' }, undefined)).toEqual({ A: '1' })
    const options = parseOptions(['--env-file', file], {})
    expect(options).toMatchObject({ adminEmail: 'file@example.com', dryRun: false })
  })
})
