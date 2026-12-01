import { act, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const navigation = vi.hoisted(() => ({ pathname: '/' as string | null }))
vi.mock('next/navigation', () => ({ usePathname: () => navigation.pathname }))

const { ScrollReveal, REVEAL_MAX_STEPS, revealDelay } =
  await import('@/components/motion/ScrollReveal')
const { INTRO_CLASS_MS, INTRO_SCRIPT, IntroLoader } =
  await import('@/components/motion/IntroLoader')
const { PageTransition } = await import('@/components/motion/PageTransition')
const { ReloadLink } = await import('@/components/status/ReloadLink')
const { MobileMenu } = await import('@/components/layout/MobileMenu')
const Training = await import('@/components/teacherTraining/TrainingSections')
const { AboutStory, PhilosophyQuote } = await import('@/components/about/AboutSections')
const { SealList } = await import('@/components/blocks/SealList')
const { WhatsAppBand } = await import('@/components/blocks/WhatsAppBand')
const { Button } = await import('@/components/ui/Button')
const { Chip } = await import('@/components/ui/Chip')

import { aboutCopy } from '@/content/copy/about'
import { teacherTrainingCopy } from '@/content/copy/teacherTraining'
import type { TeacherTrainingPageView } from '@/content/types'

import { imageData, sealViews, settingsView } from '../../fixtures/views'

const { dates, bilingual } = teacherTrainingCopy.page

let reducedMotion = false
let intersect: (entries: Partial<IntersectionObserverEntry>[]) => void = () => {}
const observed: Element[] = []

class FakeIntersectionObserver {
  constructor(callback: (entries: IntersectionObserverEntry[]) => void) {
    intersect = (entries) => callback(entries as IntersectionObserverEntry[])
  }
  observe(target: Element) {
    observed.push(target)
  }
  unobserve(target: Element) {
    observed.splice(observed.indexOf(target), 1)
  }
  disconnect() {
    observed.length = 0
  }
}

function setPageHeight(height: number) {
  Object.defineProperty(document.documentElement, 'scrollHeight', {
    value: height,
    configurable: true,
  })
}

const originalRect = HTMLElement.prototype.getBoundingClientRect

/** The block marked "top" sits on the first screen; every other block far below it. */
function layOutPage() {
  HTMLElement.prototype.getBoundingClientRect = function rect(this: HTMLElement) {
    const top = this.dataset.testid === 'top' ? 10 : 2000
    return { top, bottom: top + 100 } as DOMRect
  }
}

beforeEach(() => {
  reducedMotion = false
  observed.length = 0
  window.matchMedia = ((query: string) => ({
    matches: query.includes('reduce') && reducedMotion,
  })) as typeof window.matchMedia
  vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver)
  document.documentElement.className = ''
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
  setPageHeight(0)
  HTMLElement.prototype.getBoundingClientRect = originalRect
})

function Page() {
  return (
    <>
      <div className="rv" data-testid="top" />
      <div className="rv" data-testid="below" />
      <ScrollReveal />
    </>
  )
}

describe('ScrollReveal', () => {
  it('staggers by 80 ms up to four steps', () => {
    expect([0, 1, 2, 3, 9].map(revealDelay)).toEqual(['0ms', '80ms', '160ms', '240ms', '240ms'])
    expect(REVEAL_MAX_STEPS).toBe(4)
  })

  it('reveals what is on screen at once and the rest as it scrolls into view', () => {
    setPageHeight(5000)
    layOutPage()
    render(<Page />)

    const below = screen.getByTestId('below')
    expect(screen.getByTestId('top')).toHaveClass('in')
    expect(below).not.toHaveClass('in')
    expect(document.documentElement).toHaveClass('rv-on')
    expect(observed).toEqual([below])

    act(() => intersect([{ target: below, isIntersecting: false }]))
    expect(below).not.toHaveClass('in')
    act(() => intersect([{ target: below, isIntersecting: true }]))
    expect(below).toHaveClass('in')
    expect(below.style.getPropertyValue('--rv-delay')).toBe('0ms')
    expect(observed).toEqual([])
  })

  it('hides nothing on a page that does not scroll', () => {
    setPageHeight(100)
    render(<Page />)
    expect(screen.getByTestId('below')).toHaveClass('in')
    expect(document.documentElement).not.toHaveClass('rv-on')
  })

  it('does nothing under reduced motion or without IntersectionObserver', () => {
    setPageHeight(5000)
    reducedMotion = true
    const { unmount } = render(<Page />)
    expect(document.documentElement).not.toHaveClass('rv-on')
    expect(screen.getByTestId('below')).not.toHaveClass('in')
    unmount()

    reducedMotion = false
    vi.stubGlobal('IntersectionObserver', undefined)
    render(<Page />)
    expect(document.documentElement).not.toHaveClass('rv-on')
  })

  it('switches off again when a new page starts', () => {
    setPageHeight(5000)
    navigation.pathname = '/'
    const { rerender } = render(<Page />)
    expect(document.documentElement).toHaveClass('rv-on')
    reducedMotion = true
    navigation.pathname = '/kontakt/'
    rerender(<Page />)
    expect(document.documentElement).not.toHaveClass('rv-on')
  })
})

describe('IntroLoader', () => {
  function runScript() {
    new Function(INTRO_SCRIPT)()
  }

  function setReferrer(value: string) {
    Object.defineProperty(document, 'referrer', { value, configurable: true })
  }

  afterEach(() => {
    setReferrer('')
  })

  it('renders the script and a hidden panel with the word', () => {
    const { container } = render(<IntroLoader word="Prana" />)
    expect(container.querySelector('script')?.innerHTML).toBe(INTRO_SCRIPT)
    const panel = container.querySelector('.intro-loader')
    expect(panel).toHaveAttribute('aria-hidden', 'true')
    expect(panel).toHaveTextContent('Prana')
  })

  it('marks a fresh visit, then clears the mark', () => {
    vi.useFakeTimers()
    runScript()
    expect(document.documentElement).toHaveClass('intro')
    vi.advanceTimersByTime(INTRO_CLASS_MS)
    expect(document.documentElement).not.toHaveClass('intro')
  })

  it('skips visits from this site, reloads and reduced motion', () => {
    setReferrer(`${window.location.origin}/kurse/`)
    runScript()
    expect(document.documentElement).not.toHaveClass('intro')

    setReferrer('https://www.google.com/')
    reducedMotion = true
    runScript()
    expect(document.documentElement).not.toHaveClass('intro')

    reducedMotion = false
    const entries = vi
      .spyOn(performance, 'getEntriesByType')
      .mockReturnValue([{ type: 'reload' } as unknown as PerformanceEntry])
    runScript()
    expect(document.documentElement).not.toHaveClass('intro')
    entries.mockRestore()
  })
})

describe('PageTransition and ReloadLink', () => {
  it('renders the page inside the transition', () => {
    render(
      <PageTransition>
        <p>Seite</p>
      </PageTransition>,
    )
    expect(screen.getByText('Seite')).toBeInTheDocument()
  })

  it('reloads the current address, or the home page without one', () => {
    navigation.pathname = '/kontakt/'
    const { rerender } = render(<ReloadLink />)
    expect(screen.getByRole('link', { name: 'Seite neu laden' })).toHaveAttribute(
      'href',
      '/kontakt/',
    )
    navigation.pathname = null
    rerender(<ReloadLink />)
    expect(screen.getByRole('link', { name: 'Seite neu laden' })).toHaveAttribute('href', '/')
  })
})

describe('MobileMenu without JavaScript', () => {
  it('links to the footer navigation until the page has hydrated', () => {
    const html = renderToString(
      <MobileMenu buttonLabel="Menü" dialogLabel="Menü" closeLabel="Menü schließen" logo={null}>
        <nav />
      </MobileMenu>,
    )
    expect(html).toMatch(/^<a [^>]*href="#footer-nav"/)
    expect(html).not.toContain('aria-expanded')
  })
})

function trainingView(overrides: Partial<TeacherTrainingPageView> = {}): TeacherTrainingPageView {
  return {
    startMonthLabel: 'März 2027',
    endMonthLabel: 'November 2027',
    priceLabel: '2.400 €',
    depositLabel: '500 €',
    depositDeadline: '14 Tage',
    balanceDeadline: '3 Monate',
    membershipDiscount: '10 % Rabatt',
    curriculumImage: imageData({ width: 900, height: 1270, alt: 'Ausbildungsplan 2027' }),
    topics: [
      { title: 'Technik & Anatomie', text: 'Die Asanas.' },
      { title: 'Philosophie', text: null },
    ],
    requirements: ['Volle Teilnahme'],
    certification: 'Yoga Alliance RYT 200',
    flyer: {
      image: imageData({ width: 800, height: 1131 }),
      imageHref: '/api/media/file/flyer.png',
    },
    ...overrides,
  }
}

const EMPTY_TRAINING = trainingView({
  startMonthLabel: null,
  endMonthLabel: null,
  priceLabel: null,
  depositLabel: null,
  depositDeadline: null,
  balanceDeadline: null,
  membershipDiscount: null,
  curriculumImage: null,
  topics: [],
  requirements: [],
  certification: null,
  flyer: { image: null, imageHref: null },
})

describe('teacher-training sections', () => {
  it('shows the facts, with the price only when set', () => {
    const { rerender } = render(<Training.TrainingFacts training={trainingView()} />)
    expect(screen.getByText('2.400 €')).toBeInTheDocument()
    expect(screen.getByText('Deutsch, Russisch und Ukrainisch')).toBeInTheDocument()
    rerender(<Training.TrainingFacts training={EMPTY_TRAINING} />)
    expect(screen.queryByText('inklusive Arbeitsmaterial')).not.toBeInTheDocument()
  })

  it('numbers the topics and leaves the list out without any', () => {
    const { container, rerender } = render(
      <Training.TopicList training={trainingView()} headingId="topics" />,
    )
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Technik & Anatomie',
      'Philosophie',
    ])
    expect(screen.getByText(/zwei|2/i, { selector: 'p' })).toBeInTheDocument()
    rerender(<Training.TopicList training={EMPTY_TRAINING} headingId="topics" />)
    expect(container).toBeEmptyDOMElement()
  })

  it('shows the curriculum image as a zoomable picture', () => {
    const { container } = render(
      <Training.TrainingDates training={trainingView()} dates={dates} headingId="d" />,
    )
    expect(screen.getByText('Start März 2027 · Abschluss November 2027')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Ausbildungsplan/ })).toHaveAttribute(
      'aria-haspopup',
      'dialog',
    )
    expect(container.querySelector('img')).not.toBeNull()
    expect(screen.queryByText('Die genauen Termine geben wir bald bekannt.')).toBeNull()
  })

  it('says the dates follow while there is no curriculum image', () => {
    const { container } = render(
      <Training.TrainingDates training={EMPTY_TRAINING} dates={dates} headingId="d" />,
    )
    expect(container.querySelector('img')).toBeNull()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByText('Die genauen Termine geben wir bald bekannt.')).toBeInTheDocument()
  })

  it('shows the professional block with its accreditations, or leaves it out', () => {
    const professional = {
      heading: 'Professionelle Yogalehrerausbildung',
      tagline: 'Zertifiziert nach Yoga Alliance.',
      galleryHeading: 'Unsere Akkreditierungen' as const,
      accreditations: [
        { image: imageData({ alt: 'Yoga Alliance RYS 200' }), caption: 'RYS 200' },
        { image: imageData({ alt: 'Yoga Alliance YACEP' }), caption: 'YACEP' },
      ],
    }
    const { container, rerender } = render(
      <Training.ProfessionalBlock professional={professional} headingId="p" />,
    )
    expect(screen.getByRole('heading', { level: 2 })).toHaveAttribute('id', 'p')
    expect(screen.getByText('Zertifiziert nach Yoga Alliance.')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 3, name: 'Unsere Akkreditierungen' }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /RYS 200|YACEP/ })).toHaveLength(2)

    rerender(
      <Training.ProfessionalBlock
        professional={{ ...professional, accreditations: [] }}
        headingId="p"
      />,
    )
    expect(screen.queryByRole('heading', { level: 3 })).not.toBeInTheDocument()

    rerender(
      <Training.ProfessionalBlock
        professional={{ ...professional, tagline: '', accreditations: [] }}
        headingId="p"
      />,
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('shows the cost lines that are filled in', () => {
    const { rerender } = render(<Training.TrainingCosts training={trainingView()} headingId="c" />)
    expect(screen.getByText('500 €, fällig 14 Tage nach Anmeldung')).toBeInTheDocument()
    expect(screen.getByText('spätestens 3 Monate nach der Anzahlung')).toBeInTheDocument()
    expect(screen.getByText('10 % Rabatt')).toBeInTheDocument()
    // Without a deadline the deposit is due at signup.
    rerender(
      <Training.TrainingCosts training={trainingView({ depositDeadline: null })} headingId="c" />,
    )
    expect(screen.getByText('500 € bei Anmeldung')).toBeInTheDocument()
    rerender(<Training.TrainingCosts training={EMPTY_TRAINING} headingId="c" />)
    expect(screen.getAllByRole('term').map((term) => term.textContent)).toEqual(['Ratenzahlung'])
  })

  it('shows requirements and certification, always with the teacher line', () => {
    const sample = imageData({ alt: 'Musterzertifikat der Ausbildung' })
    const { rerender } = render(
      <Training.TrainingRequirements
        training={trainingView()}
        sampleCertificate={sample}
        headingId="r"
      />,
    )
    expect(screen.getByText('Volle Teilnahme')).toBeInTheDocument()
    expect(screen.getByText('Yoga Alliance RYT 200')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Musterzertifikat/ })).toHaveAttribute(
      'aria-haspopup',
      'dialog',
    )
    rerender(
      <Training.TrainingRequirements
        training={EMPTY_TRAINING}
        sampleCertificate={null}
        headingId="r"
      />,
    )
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByText(/Liudmyla/)).toBeInTheDocument()
  })

  it('words the signup steps with and without deposit', () => {
    const { rerender } = render(
      <Training.TrainingSignupSteps training={trainingView()} headingId="s" />,
    )
    expect(
      screen.getByText(/Anzahlung von 500 € fällig, spätestens 14 Tage danach/),
    ).toBeInTheDocument()
    expect(screen.getByText('Die Ausbildung beginnt am ersten Wochenende.')).toBeInTheDocument()
    rerender(
      <Training.TrainingSignupSteps
        training={trainingView({ depositDeadline: null })}
        headingId="s"
      />,
    )
    expect(
      screen.getByText('Bei Ihrer Anmeldung ist die Anzahlung von 500 € fällig.'),
    ).toBeInTheDocument()
    rerender(<Training.TrainingSignupSteps training={EMPTY_TRAINING} headingId="s" />)
    expect(screen.getByText(/Liudmyla nennt Ihnen die Einzelheiten/)).toBeInTheDocument()
    expect(screen.getByText('Die Ausbildung beginnt am ersten Wochenende.')).toBeInTheDocument()
  })

  it('opens the full-size flyer image, and is left out without one', () => {
    const { container, rerender } = render(<Training.TrainingFlyer training={trainingView()} />)
    expect(screen.getByRole('link', { name: /Flyer öffnen/ })).toHaveAttribute(
      'href',
      '/api/media/file/flyer.png',
    )
    expect(container.querySelector('a[href$=".pdf"]')).toBeNull()
    rerender(<Training.TrainingFlyer training={EMPTY_TRAINING} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('shows the three teaching languages', () => {
    render(<Training.BilingualBlock bilingual={bilingual} headingId="b" />)
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Deutsch',
      'Russisch',
      'Ukrainisch',
    ])
  })
})

describe('shared pieces with phase-3 options', () => {
  it('tells the story and the philosophy quote', () => {
    render(
      <>
        <AboutStory copy={aboutCopy.story} headingId="story" />
        <PhilosophyQuote copy={aboutCopy.philosophy} headingId="quote" />
      </>,
    )
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(2)
    expect(screen.getByRole('figure')).toBeInTheDocument()
    expect(screen.getByRole('figure').querySelector('em')).toHaveTextContent(
      aboutCopy.philosophy.accent,
    )
  })

  it('adds the closing line and quotes without an italic part', () => {
    const story = { ...aboutCopy.story, closing: 'Prana Yoga – wo Energien zusammenfließen.' }
    const philosophy = { ...aboutCopy.philosophy, quote: 'Ein ganzer Satz.', accent: '' }
    render(
      <>
        <AboutStory copy={story} headingId="story" />
        <PhilosophyQuote copy={philosophy} headingId="quote" />
      </>,
    )
    expect(screen.getByText('Prana Yoga – wo Energien zusammenfließen.')).toBeInTheDocument()
    expect(screen.getByText('„Ein ganzer Satz.“')).toBeInTheDocument()
    expect(screen.getByRole('figure').querySelector('em')).toBeNull()
  })

  it('lists the seals, leaving out missing images and issuers', () => {
    const seals = [...sealViews(false), { image: null, title: 'RYS 200', issuer: null }]
    render(<SealList seals={seals} label="Siegel" />)
    expect(screen.getAllByRole('listitem')).toHaveLength(4)
    expect(screen.getAllByText('Yoga Alliance')).toHaveLength(3)
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('renders no seal list without seals', () => {
    const { container } = render(<SealList seals={[]} label="Siegel" />)
    expect(container).toBeEmptyDOMElement()
  })

  it('lets a page relabel the chat button', () => {
    const { contact } = settingsView()
    render(
      <WhatsAppBand
        whatsAppUrl="https://wa.me/491755830372"
        contact={contact}
        buttonLabel={{
          label: 'Fragen per WhatsApp',
          ariaLabel: 'Fragen per WhatsApp an Liudmyla',
        }}
      />,
    )
    expect(screen.getByRole('link', { name: 'Fragen per WhatsApp an Liudmyla' })).toHaveAttribute(
      'href',
      'https://wa.me/491755830372',
    )
  })

  it('renders plain anchors, icons and a busy state on buttons', () => {
    render(
      <>
        <Button href="/vertrag.pdf" plain icon={<svg data-testid="icon" />}>
          PDF
        </Button>
        <Button ariaDisabled>Senden</Button>
        <Chip href="/kurse/" internal icon={<svg data-testid="chip-icon" />} iconPosition="end">
          Kurse
        </Chip>
      </>,
    )
    expect(screen.getByRole('link', { name: 'PDF' })).toHaveAttribute('href', '/vertrag.pdf')
    expect(screen.getByTestId('icon')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Senden' })).toHaveAttribute('aria-disabled', 'true')
    const chip = screen.getByRole('link', { name: 'Kurse' })
    expect(chip).toHaveAttribute('href', '/kurse/')
    expect(chip.lastElementChild).toBe(screen.getByTestId('chip-icon'))
  })
})
