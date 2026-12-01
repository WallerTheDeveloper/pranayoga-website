import { readFileSync } from 'node:fs'
import path from 'node:path'

import type { Media } from '@/payload-types'

import { loadManifest, type SeedImage } from '../../../seed/manifest'
import { findOne, placeholder, warn, type StepContext } from './context'

const MIME_TYPES: Readonly<Record<string, string>> = {
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
}

function uploadData(image: SeedImage): Record<string, unknown> {
  return image.focal
    ? { alt: image.alt, focalX: image.focal.x, focalY: image.focal.y }
    : { alt: image.alt }
}

/**
 * Finds every image the round-1 content uses by file name and uploads the missing ones from
 * seed/images with the manifest's alt text. Fills `ctx.mediaIds`.
 */
export async function ensureMedia(
  ctx: StepContext,
  seedDir: string,
  files: readonly string[],
): Promise<void> {
  const imagesDir = path.join(seedDir, 'images')
  const manifest = loadManifest(path.join(seedDir, 'manifest.json'), imagesDir)
  const byFile = new Map(manifest.images.map((image) => [image.file, image]))
  let found = 0

  for (const file of [...new Set(files)]) {
    const existing = await findOne<Media>(ctx, 'media', 'filename', file)
    if (existing) {
      ctx.mediaIds.set(file, existing.id)
      found += 1
      continue
    }
    const image = byFile.get(file)
    if (!image) throw new Error(`Image not in seed/manifest.json: ${file}`)
    ctx.summary.changed += 1
    if (ctx.dryRun) {
      ctx.log(`+ media: upload ${file}`)
      ctx.mediaIds.set(file, placeholder(ctx, `new image ${file}`))
      continue
    }
    const extension = path.extname(file)
    const { doc } = await ctx.client.upload<{ doc: Media }>(
      'POST',
      '/api/media',
      {
        name: file,
        type: MIME_TYPES[extension] ?? 'application/octet-stream',
        data: readFileSync(path.join(imagesDir, file)),
      },
      uploadData(image),
    )
    ctx.log(`+ media: uploaded ${file} (id ${doc.id})`)
    if (doc.filename !== file) {
      warn(ctx, `${file} was stored as ${doc.filename ?? '?'} (a file of that name is on disk)`)
    }
    ctx.mediaIds.set(file, doc.id)
  }
  ctx.log(`= media: ${found} of ${new Set(files).size} images already there`)
}
