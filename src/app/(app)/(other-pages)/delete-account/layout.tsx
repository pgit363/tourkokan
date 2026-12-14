import { pageMetadata } from '@/lib/seo'

// The page is a client component, so it cannot export metadata itself.
export const metadata = pageMetadata({
  title: 'Delete your account',
  description: 'How to permanently delete your Tourkokan account, and what is deleted with it.',
  path: '/delete-account',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
