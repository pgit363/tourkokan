import { pageMetadata } from '@/lib/seo'

// The page is a client component, so it cannot export metadata itself. It
// used to show as the homepage, canonical link included; a sign-in form has
// no place in search results.
export const metadata = pageMetadata({
  title: 'Sign in',
  description: 'Sign in to your Tourkokan account.',
  path: '/login',
  index: false,
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
