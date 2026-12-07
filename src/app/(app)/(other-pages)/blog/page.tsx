import BgGlassmorphism from '@/components/BgGlassmorphism'
import SectionAds from '@/components/blog/SectionAds'
import SectionGridPosts from '@/components/blog/SectionGridPosts'
import SectionMagazine5 from '@/components/blog/SectionMagazine5'
import SectionOurFeatures from '@/components/SectionOurFeatures'
import { getBlogPosts } from '@/data/data'
import { Metadata } from 'next'
import React from 'react'
import { NOT_FOR_SEARCH } from '@/lib/seo'

// The purchased template's demo blog (placeholder posts), not Tourkokan's.
export const metadata: Metadata = { title: 'Blog', ...NOT_FOR_SEARCH }

const BlogPage: React.FC = async () => {
  const blogPosts = await getBlogPosts()

  return (
    <div>
      <BgGlassmorphism />
      <div className="relative container">
        <div className="pt-12 pb-16 lg:pb-28">
          <SectionMagazine5 posts={blogPosts} />
        </div>
        <SectionAds />
        <SectionGridPosts posts={blogPosts} className="py-16 lg:py-28" />
        <SectionOurFeatures className="mt-16 pb-16 lg:pb-28" />
      </div>
    </div>
  )
}

export default BlogPage
