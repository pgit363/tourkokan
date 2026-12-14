import { pageMetadata } from '@/lib/seo'

// The page is a client component, so it cannot export metadata itself.
export const metadata = pageMetadata({
  title: 'Contact us',
  description:
    'Questions or feedback about Tourkokan? Email support@tourkokan.com, or write to us in Devgad, Sindhudurg.',
  path: '/contact',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
