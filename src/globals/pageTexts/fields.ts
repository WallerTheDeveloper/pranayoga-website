import type { ArrayField, Field, GroupField, TextareaField, TextField } from 'payload'

import { imageField } from '@/fields/builders'
import { label, type Label } from '@/fields/labels'
import type { ImageTier } from '@/lib/validation/imageTier'

/**
 * Field builders for the Seitentexte global. Text fields start with the code copy as their default
 * (docs/PLAN.md "Phase 6"); an empty field falls back to the same copy on the site.
 */

const TEXT_HINT = label(
  'Leer gelassen, erscheint der Standardtext.',
  'When empty, the default text is shown.',
)

const ACCENT_HINT = label(
  'Der kursive Teil steht am Ende. Ist der Text leer, erscheint der Standardtext; der kursive Teil darf leer bleiben.',
  'The italic part comes last. When the text is empty, the default text is shown; the italic part may stay empty.',
)

const LIST_HINT = label(
  'Ohne Einträge erscheint der Standardtext.',
  'With no entries, the default text is shown.',
)

interface CopyTextOptions {
  name: string
  label: Label
  maxLength: number
  defaultValue?: string | null
  multiline?: boolean
  description?: Label
}

/** One copy text: a text input, or a textarea for longer prose. */
export function copyText({
  name,
  label: fieldLabel,
  maxLength,
  defaultValue,
  multiline = false,
  description = TEXT_HINT,
}: CopyTextOptions): TextField | TextareaField {
  const base = {
    name,
    label: fieldLabel,
    maxLength,
    ...(defaultValue ? { defaultValue } : {}),
    admin: { description },
  }
  return multiline ? { ...base, type: 'textarea' } : { ...base, type: 'text' }
}

interface AccentTextOptions {
  name: string
  label: Label
  defaultValue: { readonly text: string; readonly accent: string }
  maxText: number
  maxAccent: number
  /** A quote rather than a heading: the main part gets a textarea. */
  multiline?: boolean
}

/** A heading (or quote) whose last words are set in italic, as `{ text, accent }`. */
export function accentText({
  name,
  label: groupLabel,
  defaultValue,
  maxText,
  maxAccent,
  multiline = false,
}: AccentTextOptions): GroupField {
  const parts: Field[] = [
    copyText({
      name: 'text',
      label: label('Text', 'Text'),
      maxLength: maxText,
      defaultValue: defaultValue.text,
      multiline,
      description: label('Normal gesetzt.', 'Set upright.'),
    }),
    copyText({
      name: 'accent',
      label: label('Kursiver Teil', 'Italic part'),
      maxLength: maxAccent,
      defaultValue: defaultValue.accent,
      description: label('Folgt kursiv am Ende.', 'Follows in italic at the end.'),
    }),
  ]
  return {
    name,
    type: 'group',
    label: groupLabel,
    admin: { description: ACCENT_HINT },
    fields: multiline ? parts : [{ type: 'row', fields: parts }],
  }
}

interface ParagraphListOptions {
  name: string
  label: Label
  defaultValue: readonly { readonly text: string }[]
  maxRows: number
  maxLength: number
}

/** Paragraphs in order, one textarea each. */
export function paragraphList({
  name,
  label: fieldLabel,
  defaultValue,
  maxRows,
  maxLength,
}: ParagraphListOptions): ArrayField {
  return {
    name,
    type: 'array',
    label: fieldLabel,
    labels: { singular: label('Absatz', 'Paragraph'), plural: label('Absätze', 'Paragraphs') },
    maxRows,
    // A fresh copy per document, so no form ever edits the shared default.
    defaultValue: () => defaultValue.map((row) => ({ text: row.text })),
    admin: { description: LIST_HINT },
    fields: [
      {
        name: 'text',
        type: 'textarea',
        label: label('Text', 'Text'),
        required: true,
        maxLength,
      },
    ],
  }
}

interface ImageListOptions {
  name: string
  label: Label
  labels: { singular: Label; plural: Label }
  tier: ImageTier
  maxRows: number
  description: Label
  /** Fields after the image. */
  fields: Field[]
  /** A shorter table name, where the default one would pass Postgres' 63-character limit. */
  dbName?: string
}

/** Images in order, each with its own texts. No default: an empty list hides its section. */
export function imageList({
  name,
  label: fieldLabel,
  labels,
  tier,
  maxRows,
  description,
  fields,
  dbName,
}: ImageListOptions): ArrayField {
  return {
    name,
    type: 'array',
    label: fieldLabel,
    labels,
    maxRows,
    ...(dbName ? { dbName } : {}),
    admin: { description, initCollapsed: true },
    fields: [
      imageField({ name: 'image', label: label('Bild', 'Image'), tier, required: true }),
      ...fields,
    ],
  }
}

interface CertificateListOptions {
  name: string
  label: Label
  description: Label
  maxRows: number
  dbName?: string
}

/** Zoomable certificates: image, caption and an optional alt text for the full-size view. */
export function certificateList({
  name,
  label: fieldLabel,
  description,
  maxRows,
  dbName,
}: CertificateListOptions): ArrayField {
  return imageList({
    name,
    label: fieldLabel,
    labels: {
      singular: label('Zertifikat', 'Certificate'),
      plural: label('Zertifikate', 'Certificates'),
    },
    // The lightbox shows them up to 900 px wide.
    tier: 'feature',
    maxRows,
    description,
    dbName,
    fields: [
      {
        name: 'caption',
        type: 'text',
        label: label('Bildunterschrift', 'Caption'),
        required: true,
        maxLength: 140,
      },
      {
        name: 'alt',
        type: 'text',
        label: label('Alternativtext (optional)', 'Alt text (optional)'),
        maxLength: 200,
        admin: {
          description: label(
            'Für die Ansicht in voller Größe. Leer = der Alternativtext des Bildes.',
            "For the full-size view. Empty = the image's own alt text.",
          ),
        },
      },
    ],
  })
}
