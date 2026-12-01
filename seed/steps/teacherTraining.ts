import {
  SEED_CURRICULUM_IMAGE,
  SEED_FLYER_IMAGE,
  seedTeacherTraining,
} from '../data/teacherTraining'
import { mediaId, type MediaRefs } from './context'

/** The Yogaausbildung global as Payload data, with fresh rows. Also used by scripts/content. */
export function teacherTrainingData(refs: MediaRefs) {
  return {
    ...seedTeacherTraining,
    topics: seedTeacherTraining.topics?.map((topic) => ({ ...topic })) ?? [],
    requirements: seedTeacherTraining.requirements?.map((row) => ({ ...row })) ?? [],
    curriculumImage: mediaId(refs, SEED_CURRICULUM_IMAGE),
    flyer: { image: mediaId(refs, SEED_FLYER_IMAGE) },
    teaser: {
      ...seedTeacherTraining.teaser,
      facts: seedTeacherTraining.teaser?.facts?.map((fact) => ({ ...fact })) ?? [],
    },
    _status: 'published' as const,
  }
}
