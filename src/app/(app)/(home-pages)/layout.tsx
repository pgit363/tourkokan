import { ApplicationLayout } from '../application-layout'

// The home page's metadata is the page's own (page.tsx). This repeated it,
// with a title that also came out as "… Magic of Tourkokan — Tourkokan".

export default function Layout({ children, params }: { children: React.ReactNode; params: any }) {
  return <ApplicationLayout>{children}</ApplicationLayout>
}
