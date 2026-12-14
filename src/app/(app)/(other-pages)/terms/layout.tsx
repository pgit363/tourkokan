import { pageMetadata } from '@/lib/seo'

// The page is a client component, so it cannot export metadata itself.
export const metadata = pageMetadata({
  title: 'Terms & conditions',
  description: 'The terms that govern your use of the Tourkokan app and website.',
  path: '/terms',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
