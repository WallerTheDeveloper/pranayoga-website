import Image from 'next/image'

import type { SealView } from '@/content/types'

import styles from './SealList.module.css'

interface SealListProps {
  /** From Seitentexte; with none, the list is left out. */
  seals: readonly SealView[]
  label: string
  className?: string
}

/** Liudmyla's Yoga Alliance seals (teacher card and the About hero). */
export function SealList({ seals, label, className }: SealListProps) {
  if (seals.length === 0) return null
  return (
    <ul className={[styles.seals, className ?? ''].filter(Boolean).join(' ')} aria-label={label}>
      {seals.map((seal, index) => (
        <li key={`${seal.title}-${index}`} className={styles.seal}>
          {seal.image ? (
            <span className={styles.sealImage}>
              {/* The title below names the seal, so the image itself is decorative. */}
              <Image src={seal.image.src} alt="" fill sizes="88px" />
            </span>
          ) : null}
          <span className={`serif ${styles.sealTitle}`}>{seal.title}</span>
          {seal.issuer ? <span className={styles.sealIssuer}>{seal.issuer}</span> : null}
        </li>
      ))}
    </ul>
  )
}
