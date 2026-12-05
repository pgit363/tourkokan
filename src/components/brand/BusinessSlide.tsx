'use client'

/**
 * BusinessSlide — slide 2 of HeroCarousel: list your business.
 *
 * Laterite red rather than the vendor banner's purple: the slide talks to
 * homestays and Malvani kitchens, and the red earth and tiled roofs are what
 * those places are built from.
 *
 * The phones on the right are real screenshots of the Android app: the home
 * screen's "List your business" card, and the vendor screen it opens. The
 * signed-in user's photo and their own pending request were painted out.
 */

import PhoneShot from '@/components/brand/PhoneShot'
import { useLang } from '@/context/LanguageContext'
import {
  BuildingStorefrontIcon,
  ChatBubbleOvalLeftEllipsisIcon,
  CheckCircleIcon,
  GiftIcon,
} from '@heroicons/react/24/outline'
import Link from 'next/link'

const BusinessSlide = () => {
  const { t } = useLang()
  const h = t.home
  const v = t.vendor

  const perks = [v.perkListing, v.perkEnquiries, h.bizPerkTrips]

  return (
    <div className="relative min-h-[calc(100svh-4.5rem)] w-full overflow-hidden bg-gradient-to-br from-stone-950 via-red-950 to-stone-900">
      {/* Background pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_2px_2px,rgba(251,191,36,0.12)_1px,transparent_0)] bg-[length:40px_40px]" />

      {/* Glow effects */}
      <div className="absolute top-1/4 -left-32 h-96 w-96 rounded-full bg-amber-500 opacity-15 blur-3xl" />
      <div className="absolute -right-32 bottom-1/4 h-96 w-96 rounded-full bg-red-600 opacity-20 blur-3xl" />

      <div className="relative container flex min-h-[calc(100svh-4.5rem)] flex-col items-center justify-center px-4 pt-14 pb-24 lg:flex-row lg:gap-16 lg:py-0">
        {/* Left — pitch */}
        <div className="flex flex-1 flex-col items-center text-center lg:items-start lg:text-left">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 text-sm text-amber-300">
            <BuildingStorefrontIcon className="h-4 w-4" aria-hidden="true" />
            {h.bizTag}
          </div>

          <h2 className="text-4xl leading-tight font-bold text-balance text-white sm:text-5xl">
            {h.bizTitle1}
            <br />
            <span className="bg-gradient-to-r from-amber-200 to-amber-400 bg-clip-text text-transparent">
              {h.bizTitle2}
            </span>
          </h2>

          <p className="mt-6 max-w-xl text-lg text-stone-300 sm:text-xl">{h.bizSubtitle}</p>

          <ul className="mt-8 flex flex-col gap-3 text-left">
            {perks.map((perk) => (
              <li key={perk} className="flex items-start gap-3 text-stone-200">
                <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
                {perk}
              </li>
            ))}
          </ul>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-4 lg:justify-start">
            <Link
              href="/vendor/register"
              className="rounded-full bg-white px-8 py-3.5 text-base font-semibold text-red-950 shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 motion-safe:transition-transform motion-safe:hover:scale-105"
            >
              {v.startCta}
            </Link>
            <span className="text-sm font-medium text-amber-200">{h.bizFree}</span>
          </div>
        </div>

        {/* Right — the app: where the card sits, and the screen it opens */}
        <div className="relative mt-16 hidden flex-1 items-center justify-center lg:mt-0 lg:flex">
          <div className="relative aspect-[23/30] h-[min(600px,calc(100svh_-_14rem))]">
            <div className="absolute inset-10 rounded-[3rem] bg-amber-500 opacity-20 blur-3xl" />

            <PhoneShot
              src="/app-screens/business-home.webp"
              alt={h.bizShotHome}
              className="absolute top-[9%] left-0 h-[83%] -rotate-6 opacity-90"
            />
            <PhoneShot
              src="/app-screens/business-vendor.webp"
              alt={h.bizShotVendor}
              className="absolute top-0 right-0 z-10 h-[97%]"
            />

            {/* Floating badge — free period */}
            <div className="absolute top-[16%] -right-4 z-20 flex translate-x-1/2 items-center gap-2 rounded-2xl bg-amber-500 px-3 py-2 shadow-xl">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/25 text-white">
                <GiftIcon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-xs font-semibold text-white">{h.bizFree}</span>
            </div>

            {/* Floating badge — enquiries */}
            <div className="absolute bottom-[11%] left-0 z-20 flex -translate-x-1/3 items-center gap-2 rounded-2xl bg-emerald-600 px-3 py-2 shadow-xl">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-white">
                <ChatBubbleOvalLeftEllipsisIcon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-xs font-semibold text-white">{h.bizBadgeWhatsapp}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BusinessSlide
