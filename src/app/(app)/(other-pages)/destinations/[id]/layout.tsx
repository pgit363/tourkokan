import { pageMetadata } from '@/lib/seo'

// Only a fallback: each place's page sets its own title, description and
// canonical (page.tsx generateMetadata). Kept so nothing inherits the list
// page's canonical.
export const metadata = pageMetadata({
  title: 'Place to visit',
  description: 'A place to visit on the Kokan coast — photos, details and what is nearby, on Tourkokan.',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
