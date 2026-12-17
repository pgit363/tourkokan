import { MetadataRoute } from 'next'
import { allPlaces, isForSearch } from '@/lib/publicPlaces'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://tourkokan.com'

type Entry = [path: string, changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'], priority: number]

/**
 * Pages people search for come first. Account pages (delete-account) and the
 * like are left out: they are reachable, but nobody looks for them in Google.
 */
const PAGES: Entry[] = [
  ['', 'weekly', 1],
  ['/destinations', 'daily', 0.9],
  ['/konkan-tour', 'monthly', 0.9],
  ['/bus-routes', 'weekly', 0.9],
  ['/events', 'daily', 0.8],
  ['/gallery', 'weekly', 0.7],
  ['/about', 'monthly', 0.6],
  ['/advertise', 'monthly', 0.6],
  ['/contact', 'monthly', 0.5],
  ['/help-center', 'monthly', 0.4],
  ['/terms', 'yearly', 0.2],
  ['/privacy', 'yearly', 0.2],
]

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  const pages: MetadataRoute.Sitemap = PAGES.map(([path, changeFrequency, priority]) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  }))

  // Every place with a page worth a search result (see isForSearch), dated by
  // its own last change so search engines re-read only what moved.
  const places: MetadataRoute.Sitemap = allPlaces()
    .filter(isForSearch)
    .map((p) => ({
      url: `${SITE_URL}/destinations/${p.id}`,
      lastModified: p.updated_at ? new Date(p.updated_at) : now,
      changeFrequency: 'monthly',
      priority: p.categories.some((c) => c.code === 'village') ? 0.5 : 0.7,
    }))

  return [...pages, ...places]
}
