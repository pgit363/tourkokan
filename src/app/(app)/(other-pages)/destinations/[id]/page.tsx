import type { Metadata } from 'next'
import Link from 'next/link'
import { ftpUrl } from '@/lib/api'
import { allPlaces, findPlace, isForSearch, placesNear, summary, type PublicPlace } from '@/lib/publicPlaces'
import { pageMetadata } from '@/lib/seo'
import DestinationDetail from './DestinationDetail'

/**
 * A place's page, built once per deploy from the public places list
 * (scripts/fetch-places.mjs), so search engines get its name, description and
 * photos in the HTML. The page then loads the place's live details in the
 * browser as before, for reviews and anything newer than the build.
 *
 * A place added after the build is not in the list: it opens the same page
 * with no data, which loads everything in the browser, as every place used to.
 */
export const dynamicParams = true

export function generateStaticParams() {
  return allPlaces().map((p) => ({ id: String(p.id) }))
}

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const place = findPlace((await params).id)
  if (!place) {
    // Unknown here: no canonical (it would point every such page at one URL),
    // and kept out of search until a build has its details.
    return pageMetadata({
      title: 'Place to visit',
      description: 'A place to visit on the Kokan coast — photos, details and what is nearby, on Tourkokan.',
      index: false,
    })
  }

  const where = place.parent ? `, ${place.parent.name}` : ''
  const meta = pageMetadata({
    title: `${place.name}${where}`,
    description: summary(place),
    path: `/destinations/${place.id}`,
    index: isForSearch(place),
  })
  const photo = ftpUrl(place.photos[0] ?? place.image)
  if (photo && meta.openGraph) meta.openGraph = { ...meta.openGraph, images: [{ url: photo, alt: place.name }] }
  return meta
}

/** Kinds that are somewhere to visit; anything else (a village, an office) is just a place. */
const SIGHT_CODES = new Set([
  'beach', 'fort', 'temple', 'waterfall', 'dams', 'lake', 'river', 'cave', 'garden_park', 'hill_mountain',
  'heritage_site', 'historical_site', 'cultural_site', 'national_park', 'wild_sanctuary', 'zoo',
  'agro_tourism', 'kokan_view', 'scenic_route', 'water_sport', 'tourist_interest', 'destination',
])

/** What a search engine reads about the place: its kind, position, photos and where it is. */
function placeJsonLd(place: PublicPlace) {
  const photos = [place.image, ...place.photos].map((p) => ftpUrl(p)).filter((p): p is string => !!p)
  const isSight = place.categories.some((c) => SIGHT_CODES.has(c.code))
  return {
    '@context': 'https://schema.org',
    '@type': isSight ? 'TouristAttraction' : 'Place',
    name: place.name,
    ...(place.mr_name ? { alternateName: place.mr_name } : {}),
    description: place.description ?? undefined,
    url: `https://tourkokan.com/destinations/${place.id}`,
    ...(photos.length ? { image: photos } : {}),
    ...(place.latitude != null && place.longitude != null
      ? { geo: { '@type': 'GeoCoordinates', latitude: place.latitude, longitude: place.longitude } }
      : {}),
    address: {
      '@type': 'PostalAddress',
      ...(place.parent ? { addressLocality: place.parent.name } : {}),
      addressRegion: 'Maharashtra',
      addressCountry: 'IN',
    },
    ...(place.rating != null && place.rating_count > 0
      ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: place.rating, ratingCount: place.rating_count, bestRating: 5 } }
      : {}),
  }
}

function breadcrumbJsonLd(place: PublicPlace) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Destinations', item: 'https://tourkokan.com/destinations' },
      { '@type': 'ListItem', position: 2, name: place.name, item: `https://tourkokan.com/destinations/${place.id}` },
    ],
  }
}

export default async function DestinationDetailPage({ params }: Props) {
  const place = findPlace((await params).id)
  if (!place) return <DestinationDetail />

  const near = placesNear(place)

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(placeJsonLd(place)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(place)) }} />

      <nav aria-label="Breadcrumb" className="container pt-8 text-sm text-neutral-500 dark:text-neutral-400">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/destinations" className="hover:text-primary-600">Destinations</Link>
          </li>
          {place.parent && (
            <>
              <li aria-hidden="true">›</li>
              <li>{place.parent.name}</li>
            </>
          )}
          <li aria-hidden="true">›</li>
          <li aria-current="page" className="text-neutral-800 dark:text-neutral-200">{place.name}</li>
        </ol>
      </nav>

      <DestinationDetail initial={place} />

      {near.length > 0 && place.parent && (
        <section className="container pb-16" aria-labelledby="more-near">
          <h2 id="more-near" className="mb-4 text-xl font-semibold text-neutral-900 dark:text-white">
            More places in {place.parent.name}
          </h2>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {near.map((o) => (
              <li key={o.id}>
                <Link
                  href={`/destinations/${o.id}`}
                  className="block rounded-2xl border border-neutral-100 bg-white px-4 py-3 transition hover:border-primary-200 hover:bg-primary-50/40 dark:border-neutral-700 dark:bg-neutral-800"
                >
                  <span className="block font-medium text-neutral-900 dark:text-white">{o.name}</span>
                  {o.categories[0] && <span className="text-xs text-neutral-500">{o.categories[0].name}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
