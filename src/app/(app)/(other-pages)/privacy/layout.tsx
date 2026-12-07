import { pageMetadata } from '@/lib/seo'

// The page is a client component, so it cannot export metadata itself.
export const metadata = pageMetadata({
  title: 'Privacy policy',
  description: 'How Tourkokan collects, uses and protects your data on the app and website.',
  path: '/privacy',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
