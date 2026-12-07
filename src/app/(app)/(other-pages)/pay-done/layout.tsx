import { NOT_FOR_SEARCH } from '@/lib/seo'

// A demo page from the purchased template, not part of Tourkokan.
export const metadata = NOT_FOR_SEARCH

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
