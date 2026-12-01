import { aboutCopy } from './copy/about'
import { contactCopy } from './copy/contact'
import { courseCopy } from './copy/course'
import { coursesCopy } from './copy/courses'
import { formsCopy } from './copy/forms'
import { homeCopy } from './copy/home'
import { legalCopy } from './copy/legal'
import { pricingCopy } from './copy/pricing'
import { sharedCopy } from './copy/shared'
import { signupCopy } from './copy/signup'
import { statusCopy } from './copy/status'
import { teacherCopy } from './copy/teacher'
import { teacherTrainingCopy } from './copy/teacherTraining'
import { PAGE_COPY_OVERLAYS, type PageCopyOverlays } from './mappers/pageCopy'
import { getPageTexts } from './pageTexts'

/**
 * Typed German copy behind the same repository interface as the admin data (docs/PLAN.md
 * "Content strategy"). Since Phase 6 the likely-to-change texts can be overridden in the admin's
 * Seitentexte: those keys merge the published global over this code copy.
 */
const codeCopy = {
  home: homeCopy,
  courses: coursesCopy,
  course: courseCopy,
  about: aboutCopy,
  pricing: pricingCopy,
  signup: signupCopy,
  contact: contactCopy,
  legal: legalCopy,
  status: statusCopy,
  forms: formsCopy,
  shared: sharedCopy,
  teacher: teacherCopy,
  teacherTraining: teacherTrainingCopy,
} as const

export type PageCopyKey = keyof typeof codeCopy
type OverlaidKey = keyof PageCopyOverlays

export type PageCopy<K extends PageCopyKey> = K extends OverlaidKey
  ? ReturnType<PageCopyOverlays[K]>
  : (typeof codeCopy)[K]

function isOverlaid(key: PageCopyKey): key is OverlaidKey {
  return Object.hasOwn(PAGE_COPY_OVERLAYS, key)
}

/** Keys without admin texts never read the database, so their pages don't depend on Seitentexte. */
export async function getPageCopy<K extends PageCopyKey>(key: K): Promise<PageCopy<K>> {
  if (!isOverlaid(key)) return codeCopy[key] as PageCopy<K>
  const texts = await getPageTexts()
  return PAGE_COPY_OVERLAYS[key](texts) as PageCopy<K>
}
