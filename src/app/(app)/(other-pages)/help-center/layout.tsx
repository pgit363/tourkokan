import { pageMetadata } from '@/lib/seo'

// The page is a client component, so it cannot export metadata itself.
export const metadata = pageMetadata({
  title: 'Help Center',
  description:
    'Answers to common questions about Tourkokan: getting started, guest accounts, places, bus routes, events and advertising.',
  path: '/help-center',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
