'use client'

/**
 * AiTripSlide — slide 3 of HeroCarousel: the app's AI Trip Planner.
 *
 * The planner lives only in the Android app, so the slide explains it and
 * sends people to the Play Store; it does not plan anything itself.
 *
 * Sea at dusk: deep teal for the coast the trips run along, with the brand
 * orange kept for the plan itself.
 *
 * The phones on the right are real screenshots of the Android app: picking
 * places on the map, and the sample trip the app shows guests ("2 days around
 * Devgad"). The sample is used rather than a generated plan on purpose — its
 * stops are generic, so no business's phone number is published here, and it
 * is labelled in the app itself as an example.
 */

import { PlayStoreBadge } from '@/components/brand/AppBadges'
import PhoneShot from '@/components/brand/PhoneShot'
import { useLang } from '@/context/LanguageContext'
import { CheckCircleIcon, ClockIcon, PhoneIcon, SparklesIcon } from '@heroicons/react/24/outline'

const AiTripSlide = () => {
  const { t } = useLang()
  const h = t.home

  const steps = [h.aiStep1, h.aiStep2, h.aiStep3]

  return (
    <div className="relative min-h-[calc(100svh-4.5rem)] w-full overflow-hidden bg-gradient-to-br from-slate-950 via-cyan-950 to-teal-950">
      {/* Background pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_2px_2px,rgba(94,234,212,0.12)_1px,transparent_0)] bg-[length:40px_40px]" />

      {/* Glow effects — the sea, and the sun going down over it */}
      <div className="absolute top-1/4 -left-32 h-96 w-96 rounded-full bg-secondary-500 opacity-20 blur-3xl" />
      <div className="absolute -right-32 bottom-1/4 h-96 w-96 rounded-full bg-primary-500 opacity-20 blur-3xl" />

      <div className="relative container flex min-h-[calc(100svh-4.5rem)] flex-col items-center justify-center px-4 pt-14 pb-24 lg:flex-row lg:gap-16 lg:py-0">
        {/* Left — what it does */}
        <div className="flex flex-1 flex-col items-center text-center lg:items-start lg:text-left">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-secondary-400/30 bg-secondary-400/10 px-4 py-1.5 text-sm text-secondary-300">
            <SparklesIcon className="h-4 w-4" aria-hidden="true" />
            {h.aiTag}
          </div>

          <h2 className="text-4xl leading-tight font-bold text-balance text-white sm:text-5xl">
            {h.aiTitle1}
            <br />
            <span className="bg-gradient-to-r from-secondary-200 to-secondary-400 bg-clip-text text-transparent">
              {h.aiTitle2}
            </span>
          </h2>

          <p className="mt-6 max-w-xl text-lg text-slate-300 sm:text-xl">{h.aiSubtitle}</p>

          {/* How it goes — a real sequence, so it is numbered */}
          <ol className="mt-8 flex flex-col gap-3 text-left">
            {steps.map((step, index) => (
              <li key={step} className="flex items-center gap-3 text-slate-200">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary-400/15 text-sm font-bold text-secondary-300 tabular-nums">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-4 lg:justify-start">
            <PlayStoreBadge width={160} />
            <div className="flex flex-col gap-1 text-left">
              <span className="flex items-center gap-1.5 text-sm font-semibold text-white">
                <CheckCircleIcon className="h-5 w-5 text-emerald-400" aria-hidden="true" />
                {h.aiFree}
              </span>
              <span className="text-sm text-slate-400">{h.aiAvailability}</span>
            </div>
          </div>
        </div>

        {/* Right — the app: choosing places, and a finished plan */}
        <div className="relative mt-16 hidden flex-1 items-center justify-center lg:mt-0 lg:flex">
          <div className="relative aspect-[23/30] h-[min(600px,calc(100svh_-_14rem))]">
            <div className="absolute inset-10 rounded-[3rem] bg-primary-500 opacity-20 blur-3xl" />

            <PhoneShot
              src="/app-screens/trip-map.webp"
              alt={h.aiShotMap}
              className="absolute top-[9%] left-0 h-[83%] -rotate-6 opacity-90"
            />
            <PhoneShot
              src="/app-screens/trip-sample.webp"
              alt={h.aiShotSample}
              className="absolute top-0 right-0 z-10 h-[97%]"
            />

            {/* Floating badge — bus times */}
            <div className="absolute top-[28%] -right-4 z-20 flex translate-x-1/2 items-center gap-2 rounded-2xl bg-secondary-600 px-3 py-2 shadow-xl">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-white">
                <ClockIcon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-xs font-semibold text-white">{h.aiBadgeBus}</span>
            </div>

            {/* Floating badge — contacts */}
            <div className="absolute bottom-[11%] left-0 z-20 flex -translate-x-1/3 items-center gap-2 rounded-2xl bg-primary-600 px-3 py-2 shadow-xl">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-white">
                <PhoneIcon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-xs font-semibold text-white">{h.aiBadgeContacts}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AiTripSlide
