import { MetadataRoute } from 'next'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://tourkokan.com'

/**
 * Set by deploy:test. Crawling stays allowed so search engines can see the
 * noindex header (next.config.mjs); the sitemap is left out so the test site
 * advertises nothing.
 */
const NOINDEX = process.env.SITE_NOINDEX === '1'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/account/',
          '/checkout/',
          '/pay-done/',
          '/add-listing/',
          '/api/',
        ],
      },
    ],
    ...(NOINDEX ? {} : { sitemap: `${SITE_URL}/sitemap.xml` }),
  }
}
