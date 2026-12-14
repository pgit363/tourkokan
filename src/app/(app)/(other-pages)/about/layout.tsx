import { pageMetadata } from '@/lib/seo'

// The page is a client component, so it cannot export metadata itself.
export const metadata = pageMetadata({
  title: 'About us',
  description:
    "Tourkokan is a guide to Maharashtra's Kokan coast — beaches, forts, temples, food, local businesses and bus routes, in English and Marathi.",
  path: '/about',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
