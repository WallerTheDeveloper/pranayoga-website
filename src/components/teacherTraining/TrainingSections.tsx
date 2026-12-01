import { CertificateGallery } from '@/components/about/CertificateGallery'
import { CheckIcon, ExternalArrowIcon } from '@/components/icons/UiIcons'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { Heading } from '@/components/ui/Heading'
import { ContainedImage } from '@/components/ui/TreatedImage'
import type { PageCopy } from '@/content/copy'
import { teacherTrainingCopy } from '@/content/copy/teacherTraining'
import type { ImageData, TeacherTrainingPageView } from '@/content/types'

import styles from './TrainingSections.module.css'

/** Fixed labels. The Seitentexte parts come in as props from the page's merged copy. */
const copy = teacherTrainingCopy.page

type PageTexts = PageCopy<'teacherTraining'>['page']

interface TrainingProps {
  training: TeacherTrainingPageView
}

interface HeadedProps extends TrainingProps {
  headingId: string
}

/** Four big numbers under the hero: hours, weekends, price, languages. */
export function TrainingFacts({ training }: TrainingProps) {
  const facts = copy.facts
  return (
    <dl className={styles.facts} aria-label={facts.label}>
      <div className={styles.fact}>
        <dt className={`serif ${styles.factValue}`}>{facts.hours.value}</dt>
        <dd className={styles.factLabel}>{facts.hours.label}</dd>
      </div>
      <div className={styles.fact}>
        <dt className={`serif ${styles.factValue}`}>{facts.weekends.value}</dt>
        <dd className={styles.factLabel}>{facts.weekends.label}</dd>
      </div>
      {training.priceLabel ? (
        <div className={styles.fact}>
          <dt className={`serif ${styles.factValue}`}>{training.priceLabel}</dt>
          <dd className={styles.factLabel}>{facts.priceLabel}</dd>
        </div>
      ) : null}
      <div className={styles.fact}>
        <dt className={`serif ${styles.factValue}`}>
          <span aria-hidden="true">{facts.languages.value}</span>
          <span className="visually-hidden">{facts.languages.spoken}</span>
        </dt>
        <dd className={styles.factLabel}>{facts.languages.label}</dd>
      </div>
    </dl>
  )
}

interface ProfessionalBlockProps {
  professional: PageTexts['professional']
  headingId: string
}

/** The block is shown only with a tagline or at least one accreditation. */
export function hasProfessionalContent(professional: PageTexts['professional']): boolean {
  return professional.accreditations.length > 0 || Boolean(professional.tagline)
}

/**
 * "Professionelle Yogalehrerausbildung" under the hero: heading, tagline and the zoomable
 * accreditations. Left out while it has neither a tagline nor an accreditation to show.
 */
export function ProfessionalBlock({ professional, headingId }: ProfessionalBlockProps) {
  const { accreditations, tagline } = professional
  if (!hasProfessionalContent(professional)) return null
  return (
    <div className={styles.professional}>
      <div className={styles.block}>
        <Heading as="h2" size="section" id={headingId}>
          {professional.heading}
        </Heading>
        {tagline ? <p className={`serif ${styles.tagline}`}>{tagline}</p> : null}
      </div>
      {accreditations.length > 0 ? (
        <div className={styles.accreditations}>
          <h3 className={`serif ${styles.subheading}`}>{professional.galleryHeading}</h3>
          <CertificateGallery certificates={accreditations} />
        </div>
      ) : null}
    </div>
  )
}

interface BilingualBlockProps {
  bilingual: PageTexts['bilingual']
  headingId: string
}

/** "Zweisprachiger Unterricht" with the three language pills. */
export function BilingualBlock({ bilingual, headingId }: BilingualBlockProps) {
  return (
    <div className={styles.split}>
      <div className={styles.block}>
        <Eyebrow>{bilingual.eyebrow}</Eyebrow>
        <Heading as="h2" size="section" id={headingId}>
          {bilingual.heading}
        </Heading>
        <p className={styles.body}>{bilingual.text}</p>
      </div>
      <ul className={styles.languages} aria-label={bilingual.languagesLabel}>
        {bilingual.languages.map((language) => (
          <li key={language} className={`serif ${styles.language}`}>
            {language}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** "Was Sie lernen": the numbered topic cards from the admin. */
export function TopicList({ training, headingId }: HeadedProps) {
  if (training.topics.length === 0) return null
  const topics = copy.topics
  return (
    <div className={styles.topics}>
      <div className={styles.block}>
        <Eyebrow>{topics.eyebrow}</Eyebrow>
        <Heading as="h2" size="section" id={headingId}>
          {topics.heading}
        </Heading>
        <p className={styles.muted}>{topics.intro(training.topics.length)}</p>
      </div>
      <ol className={styles.topicGrid}>
        {training.topics.map((topic, index) => (
          <li key={topic.title} className={styles.topic}>
            <span className={`serif ${styles.topicNumber}`} aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            <h3 className={`serif ${styles.topicTitle}`}>{topic.title}</h3>
            {topic.text ? <p className={styles.topicText}>{topic.text}</p> : null}
          </li>
        ))}
      </ol>
    </div>
  )
}

interface TrainingDatesProps extends HeadedProps {
  dates: PageTexts['dates']
}

/** "Ihr Zeitinvestment" on moss: start and end month, then the zoomable training plan. */
export function TrainingDates({ training, dates, headingId }: TrainingDatesProps) {
  const span = [
    training.startMonthLabel ? `${dates.start} ${training.startMonthLabel}` : null,
    training.endMonthLabel ? `${dates.end} ${training.endMonthLabel}` : null,
  ].filter(Boolean)
  return (
    <div className={`${styles.split} ${styles.alignStart}`}>
      <div className={styles.block}>
        <Eyebrow onDark>{dates.eyebrow}</Eyebrow>
        <Heading as="h2" size="section" id={headingId}>
          {dates.heading}
        </Heading>
        <p className={styles.onDarkText}>{dates.text}</p>
        {span.length > 0 ? <p className={styles.onDarkMeta}>{span.join(' · ')}</p> : null}
      </div>
      {training.curriculumImage ? (
        <CertificateGallery
          certificates={[{ image: training.curriculumImage, caption: dates.curriculumCaption }]}
          shape="natural"
          dialogLabel={dates.curriculumCaption}
          className={styles.curriculum}
        />
      ) : (
        <p className={styles.onDarkText}>{dates.pending}</p>
      )}
    </div>
  )
}

interface CostRow {
  term: string
  value: string | null
}

/** "Kosten": price, deposit, balance, instalments, membership discount. Empty lines are left out. */
export function TrainingCosts({ training, headingId }: HeadedProps) {
  const costs = copy.costs
  const rows: CostRow[] = [
    { term: costs.training, value: training.priceLabel },
    {
      term: costs.deposit,
      value: training.depositLabel
        ? costs.depositDue(training.depositLabel, training.depositDeadline)
        : null,
    },
    {
      term: costs.balance,
      value: training.balanceDeadline ? costs.balanceDue(training.balanceDeadline) : null,
    },
    { term: costs.instalments, value: costs.instalmentsValue },
    { term: costs.membership, value: training.membershipDiscount },
  ]
  return (
    <div className={styles.column}>
      <div className={styles.block}>
        <Eyebrow>{costs.eyebrow}</Eyebrow>
        <Heading as="h2" size="section" id={headingId}>
          {costs.heading}
        </Heading>
      </div>
      <dl className={styles.costs}>
        {rows.map((row) =>
          row.value ? (
            <div key={row.term} className={styles.costRow}>
              <dt>{row.term}</dt>
              <dd>{row.value}</dd>
            </div>
          ) : null,
        )}
      </dl>
    </div>
  )
}

interface RequirementsProps extends HeadedProps {
  /** The Musterzertifikat from Seitentexte; zoomable inside the "Zertifizierung" box. */
  sampleCertificate: ImageData | null
}

/** "Während der Ausbildung": the requirements, then certification and the teacher line. */
export function TrainingRequirements({
  training,
  sampleCertificate,
  headingId,
}: RequirementsProps) {
  const requirements = copy.requirements
  return (
    <div className={styles.column}>
      <div className={styles.block}>
        <Eyebrow>{requirements.eyebrow}</Eyebrow>
        <Heading as="h2" size="section" id={headingId}>
          {requirements.heading}
        </Heading>
      </div>
      {training.requirements.length > 0 ? (
        <ul className={styles.requirements}>
          {training.requirements.map((requirement) => (
            <li key={requirement}>
              <CheckIcon size={22} className={styles.check} />
              <span>{requirement}</span>
            </li>
          ))}
        </ul>
      ) : null}
      <div className={styles.certification}>
        <p className={styles.certificationEyebrow}>{requirements.certificationEyebrow}</p>
        {training.certification ? (
          <p className={styles.certificationText}>{training.certification}</p>
        ) : null}
        {sampleCertificate ? (
          <CertificateGallery
            certificates={[{ image: sampleCertificate, caption: requirements.sampleCertificate }]}
            shape="natural"
            dialogLabel={requirements.sampleCertificate}
            className={styles.sampleCertificate}
          />
        ) : null}
        <p className={styles.teacher}>{requirements.teacher}</p>
      </div>
    </div>
  )
}

/** "So melden Sie sich an": contact, register (deposit), start (first day). */
export function TrainingSignupSteps({ training, headingId }: HeadedProps) {
  const signup = copy.signup
  const steps = [
    { title: signup.contact.title, text: signup.contact.text },
    {
      title: signup.register.title,
      text: signup.register.text(training.depositLabel, training.depositDeadline),
    },
    { title: signup.start.title, text: signup.start.text },
  ]
  return (
    <>
      <div className={styles.block}>
        <Eyebrow>{signup.eyebrow}</Eyebrow>
        <Heading as="h2" size="section" id={headingId}>
          {signup.heading}
        </Heading>
      </div>
      <ol className={styles.steps}>
        {steps.map((step, index) => (
          <li key={step.title} className={styles.step}>
            <span className={`serif ${styles.stepNumber}`} aria-hidden="true">
              {index + 1}
            </span>
            <div className={styles.stepText}>
              <h3 className={`serif ${styles.stepTitle}`}>{step.title}</h3>
              <p className={styles.muted}>{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </>
  )
}

/** The flyer beside the signup steps; "Flyer öffnen" shows it in full size. Left out without one. */
export function TrainingFlyer({ training }: TrainingProps) {
  const href = training.flyer.imageHref
  if (!training.flyer.image && !href) return null
  return (
    <figure className={styles.flyer}>
      {training.flyer.image ? (
        <ContainedImage
          image={training.flyer.image}
          sizes="(max-width: 960px) min(420px, 100vw), 420px"
          aspectRatio={`${training.flyer.image.width} / ${training.flyer.image.height}`}
          className={styles.flyerImage}
          zoom={false}
        />
      ) : null}
      <figcaption className={styles.flyerCaption}>
        <span>{copy.flyer.caption}</span>
        {href ? (
          <a className={styles.flyerLink} href={href}>
            {copy.flyer.open}
            <ExternalArrowIcon size={16} />
          </a>
        ) : null}
      </figcaption>
    </figure>
  )
}
