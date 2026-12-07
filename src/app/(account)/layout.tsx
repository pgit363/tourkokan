import React, { FC } from 'react'
import { ApplicationLayout } from '../(app)/application-layout'
import { PageNavigation } from './PageNavigation'
import { pageMetadata } from '@/lib/seo'

// Someone's own account: not for search, and no copy of the homepage, which
// is what every page here said of itself (title and canonical link included).
export const metadata = pageMetadata({
  title: 'Your account',
  description: 'Your Tourkokan account.',
  index: false,
})

interface Props {
  children?: React.ReactNode
}

const Layout: FC<Props> = ({ children }) => {
  return (
    <ApplicationLayout>
      <div className="bg-neutral-50 dark:bg-neutral-900">
        <div className="border-b border-neutral-200 bg-white pt-12 dark:border-neutral-700 dark:bg-neutral-800">
          <PageNavigation />
        </div>
        <div className="container pt-14 pb-24 sm:pt-16 lg:pb-32">{children}</div>
      </div>
    </ApplicationLayout>
  )
}

export default Layout
