import type { Metadata } from 'next'

// The page itself is a client component, so its title lives here. Without it
// the tab read "Home — Tourkokan", inherited from the group's layout.
export const metadata: Metadata = {
  title: 'Register your business — Tourkokan',
  description:
    'List your Kokan business on Tourkokan: your place, your contact details and a first listing, checked by us before it goes live.',
}

export default function VendorRegisterLayout({ children }: { children: React.ReactNode }) {
  return children
}
