import Header from '@/components/Header/Header'
import { ApplicationLayout } from '../application-layout'
import VendorAcquireBanner from '@/components/brand/VendorAcquireBanner'

// No metadata here: each page describes itself (lib/seo.ts pageMetadata), and
// the root layout covers the rest. This used to carry the purchased
// template's own — "Home", a "Chisfis is a modern and elegant template…"
// description and keywords like "Cars" — which every page without its own
// metadata showed. Its plain-string title also stopped the root's
// "%s — Tourkokan", so pages here had to spell the suffix out themselves.

export default function Layout({ children, params }: { children: React.ReactNode; params: any }) {
  return (
    <ApplicationLayout header={<Header hasBorderBottom={true} />}>
      {children}
      {/* Persistent "register your business" CTA across content pages — hides itself on
          /vendor/register and /subscription. */}
      <VendorAcquireBanner />
    </ApplicationLayout>
  )
}
