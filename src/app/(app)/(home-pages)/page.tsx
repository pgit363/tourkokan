import DownloadSection from '@/components/brand/DownloadSection'
import FeaturesSection from '@/components/brand/FeaturesSection'
import HeroCarousel from '@/components/brand/HeroCarousel'
import HowItWorks from '@/components/brand/HowItWorks'
import TestimonialsSection from '@/components/brand/TestimonialsSection'
import { Metadata } from 'next'

export const metadata: Metadata = {
  // Absolute: the name already says Tourkokan, so no " — Tourkokan" after it.
  title: { absolute: 'Tourkokan — Konkan Travel Guide: Beaches, Forts & Bus Timetables' },
  description: 'Plan your Konkan trip with Tourkokan (Tour Kokan): beaches, forts and temples across Sindhudurg — Malvan, Tarkarli, Devgad, Vengurla — with MSRTC bus timetables. Free on Google Play.',
  alternates: { canonical: '/' },
}

export default function Page() {
  return (
    <main>
      {/* Hero carousel — discover Tourkokan, list your business, AI Trip Planner */}
      <HeroCarousel />

      {/* Features — What the app offers */}
      <section id="features">
        <FeaturesSection />
      </section>

      {/* How It Works — 4 steps */}
      <section id="how-it-works">
        <HowItWorks />
      </section>

      {/* Testimonials — User reviews */}
      <section id="testimonials">
        <TestimonialsSection />
      </section>

      {/* Download CTA */}
      <DownloadSection />
    </main>
  )
}
