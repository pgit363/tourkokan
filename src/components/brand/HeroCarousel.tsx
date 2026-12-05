'use client'

/**
 * HeroCarousel — the top of the home page: three full-height slides.
 *
 *   1. Discover Tourkokan (the original hero, and the page's only <h1>)
 *   2. List your business
 *   3. The app's AI Trip Planner
 *
 * The carousel owns the <section>, the wave and the controls; each slide owns
 * only its own background and content. Embla is already a dependency (the
 * testimonials use it), so it does the dragging, swiping and looping.
 *
 * Autoplay is our own timer rather than embla-carousel-autoplay. The plugin's
 * pause-on-hover would never let a full-screen hero move — the pointer is
 * almost always over it — and its resume-on-leave would override someone who
 * pressed pause. Here it plays unless the visitor prefers reduced motion,
 * pauses while keyboard focus is inside the carousel, and stays paused once
 * paused.
 */

import AiTripSlide from '@/components/brand/AiTripSlide'
import BusinessSlide from '@/components/brand/BusinessSlide'
import HeroSection from '@/components/brand/HeroSection'
import { useLang } from '@/context/LanguageContext'
import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon } from '@heroicons/react/24/solid'
import useEmblaCarousel from 'embla-carousel-react'
import { FocusEvent, KeyboardEvent, useEffect, useState } from 'react'

const AUTOPLAY_MS = 7000

const fill = (template: string, values: Record<string, string | number>) =>
  Object.entries(values).reduce((text, [key, value]) => text.replace(`{${key}}`, String(value)), template)

const HeroCarousel = () => {
  const { t } = useLang()
  const h = t.home
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, duration: 30 })
  const [selected, setSelected] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [focusInside, setFocusInside] = useState(false)

  const slides = [
    { label: h.carouselSlide1, node: <HeroSection /> },
    { label: h.carouselSlide2, node: <BusinessSlide /> },
    { label: h.carouselSlide3, node: <AiTripSlide /> },
  ]

  useEffect(() => {
    if (!emblaApi) return
    const onSelect = () => setSelected(emblaApi.selectedScrollSnap())
    onSelect()
    emblaApi.on('select', onSelect).on('reInit', onSelect)
    return () => {
      emblaApi.off('select', onSelect).off('reInit', onSelect)
    }
  }, [emblaApi])

  // Decided after mount: the server cannot know the visitor's motion setting.
  useEffect(() => {
    setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])

  // `selected` is a dependency on purpose: any change of slide, by hand or by
  // the timer, restarts the count, so every slide gets its full time.
  useEffect(() => {
    if (!emblaApi || !playing || focusInside) return
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') emblaApi.scrollNext()
    }, AUTOPLAY_MS)
    return () => window.clearInterval(id)
  }, [emblaApi, playing, focusInside, selected])

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowLeft') emblaApi?.scrollPrev()
    if (event.key === 'ArrowRight') emblaApi?.scrollNext()
  }

  // Keyboard focus only. Chrome also focuses a button when it is clicked, so
  // pausing on any focus stopped the slideshow for good the moment someone
  // clicked an arrow or a dot — until they happened to click elsewhere.
  const onFocus = (event: FocusEvent<HTMLElement>) => {
    if (event.target.matches(':focus-visible')) setFocusInside(true)
  }

  const onBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setFocusInside(false)
  }

  const controlClass =
    'flex h-9 w-9 items-center justify-center rounded-full text-white hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white'

  return (
    <section
      aria-roledescription="carousel"
      aria-label={h.carouselLabel}
      className="relative"
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      onBlur={onBlur}
    >
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex touch-pan-y" aria-live={playing && !focusInside ? 'off' : 'polite'}>
          {slides.map((slide, index) => (
            <div
              key={slide.label}
              role="group"
              aria-roledescription="slide"
              aria-label={`${fill(h.carouselSlide, { n: index + 1, total: slides.length })}: ${slide.label}`}
              inert={index !== selected}
              className="flex min-w-0 shrink-0 grow-0 basis-full"
            >
              {slide.node}
            </div>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="pointer-events-none absolute inset-x-0 bottom-8 z-20 flex justify-center sm:bottom-12 lg:bottom-16">
        <div className="pointer-events-auto flex items-center gap-1 rounded-full bg-black/30 px-2 py-1.5 ring-1 ring-white/10 backdrop-blur-md">
          <button
            type="button"
            onClick={() => emblaApi?.scrollPrev()}
            aria-label={h.carouselPrev}
            className={controlClass}
          >
            <ChevronLeftIcon className="h-5 w-5" />
          </button>

          {slides.map((slide, index) => {
            const active = index === selected
            return (
              <button
                key={slide.label}
                type="button"
                onClick={() => emblaApi?.scrollTo(index)}
                aria-label={slide.label}
                aria-current={active}
                className="group flex h-9 items-center px-1 focus-visible:outline-2 focus-visible:outline-white"
              >
                <span
                  className={`block h-2.5 rounded-full motion-safe:transition-all motion-safe:duration-300 ${
                    active ? 'w-8 bg-white' : 'w-2.5 bg-white/40 group-hover:bg-white/70'
                  }`}
                />
              </button>
            )
          })}

          <button
            type="button"
            onClick={() => emblaApi?.scrollNext()}
            aria-label={h.carouselNext}
            className={controlClass}
          >
            <ChevronRightIcon className="h-5 w-5" />
          </button>

          <span className="mx-1 h-5 w-px bg-white/20" aria-hidden="true" />

          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? h.carouselPause : h.carouselPlay}
            className={controlClass}
          >
            {playing ? <PauseIcon className="h-4 w-4" /> : <PlayIcon className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Wave bottom */}
      <div className="pointer-events-none absolute bottom-0 left-0 z-10 w-full">
        <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path
            d="M0 80L1440 80L1440 40C1200 80 960 0 720 40C480 80 240 0 0 40L0 80Z"
            className="fill-white dark:fill-neutral-900"
          />
        </svg>
      </div>
    </section>
  )
}

export default HeroCarousel
