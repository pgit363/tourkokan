import type { Metadata } from 'next'

/**
 * What a public page tells search engines and link previews about itself.
 *
 * Next merges metadata one key deep: a page that sets `openGraph` replaces the
 * whole of its parent's, and one that sets nothing inherits it whole. Pages
 * that set nothing were therefore all described as the homepage — its share
 * title, its URL, and a canonical link telling search engines that /about,
 * /contact and every other page were copies of the homepage. `pageMetadata`
 * gives a page all of these at once, built on the site-wide parts below
 * (which the root layout uses too).
 */

export const SITE_NAME = 'Tourkokan'

/** Every page's title is its own name followed by this. */
export const TITLE_TEMPLATE = `%s — ${SITE_NAME}`

/** The share image. Shared, so supplying the file fixes every page at once. */
export const SHARE_IMAGE = {
  url: '/og-image.png',
  width: 1200,
  height: 630,
  alt: 'Tourkokan — Konkan travel guide: beaches, forts, temples and bus timetables across Sindhudurg',
}

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://tourkokan.com'

/** The app's Play Store listing. */
export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.tourkokan'

/** Our accounts elsewhere: they tell search engines these all belong to one brand. */
export const SOCIAL_PROFILES = [
  'https://www.instagram.com/tour_kokan/',
  'https://www.facebook.com/tour_kokan',
  PLAY_STORE_URL,
]

/**
 * Who we are, for search engines: the organisation, the website and the app,
 * linked to each other. "Tour Kokan" is how the logo spells it and how many
 * people type it; "Tour Konkan" and "TourKonkan" are the region's usual
 * spelling, which people use for the name too. No rating here: a rating in structured data has to match
 * real reviews, and Google penalises one it cannot verify.
 */
export const SITE_JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: SITE_NAME,
      alternateName: ['Tour Kokan', 'TourKokan', 'Tour Konkan', 'TourKonkan'],
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
      email: 'support@tourkokan.com',
      areaServed: 'Sindhudurg, Konkan, Maharashtra, India',
      sameAs: SOCIAL_PROFILES,
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: SITE_NAME,
      alternateName: ['Tour Kokan', 'TourKokan', 'Tour Konkan', 'TourKonkan'],
      url: SITE_URL,
      inLanguage: ['en-IN', 'mr-IN'],
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@type': 'MobileApplication',
      name: SITE_NAME,
      operatingSystem: 'Android',
      applicationCategory: 'TravelApplication',
      installUrl: PLAY_STORE_URL,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
  ],
}

/** Everything a link preview carries besides the page's own words. */
export const OPEN_GRAPH_BASE = {
  type: 'website',
  locale: 'en_IN',
  siteName: SITE_NAME,
  images: [SHARE_IMAGE],
} satisfies Metadata['openGraph']

export const TWITTER_BASE = {
  card: 'summary_large_image',
  images: [SHARE_IMAGE.url],
  creator: '@Tourkokan',
} satisfies Metadata['twitter']

interface PageInfo {
  /** The page's own name. The root layout adds " — Tourkokan". */
  title: string
  description: string
  /**
   * The page's own address, as its canonical link and share URL. Leave it out
   * where one prerendered page answers many addresses (a place, an event): a
   * canonical there would point every one of them at the same URL.
   */
  path?: string
  /** False for pages that have no business in search results. */
  index?: boolean
}

export function pageMetadata({ title, description, path, index = true }: PageInfo): Metadata {
  // The tab's title, word for word: a preview does not get the template.
  const shareTitle = TITLE_TEMPLATE.replace('%s', title)
  return {
    // Handed on as a template too: a plain-string title stops the template at
    // this segment, and the pages inside one (a place under Destinations)
    // would have lost their " — Tourkokan".
    title: { default: title, template: TITLE_TEMPLATE },
    description,
    // Always set, even when empty: left out, a page would inherit its parent's.
    alternates: path ? { canonical: path } : {},
    openGraph: { ...OPEN_GRAPH_BASE, title: shareTitle, description, ...(path ? { url: path } : {}) },
    twitter: { ...TWITTER_BASE, title: shareTitle, description },
    ...(index ? {} : { robots: { index: false, follow: false } }),
  }
}

/** For the template's demo pages that are still reachable by URL: kept out of search. */
export const NOT_FOR_SEARCH: Metadata = {
  robots: { index: false, follow: false },
  // Not the homepage's canonical, which they would otherwise inherit.
  alternates: {},
}
