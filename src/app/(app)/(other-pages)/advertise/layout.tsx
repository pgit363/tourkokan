import { pageMetadata } from '@/lib/seo'

// The page is a client component, so it cannot export metadata itself.
export const metadata = pageMetadata({
  title: 'Advertise with us',
  description:
    'Put your business in front of travellers planning trips to the Kokan coast, with advertising on the Tourkokan app and website.',
  path: '/advertise',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
