import { defineCloudflareConfig } from '@opennextjs/cloudflare'
import staticAssetsIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache'

// Pages built at deploy time (every place page, the directory, the sitemap)
// are served from Workers static assets instead of being rendered again on
// each visit. Read-only: the site never revalidates, it is rebuilt on deploy.
// Cache interception answers those pages before the page code loads, which
// keeps each request well inside the Worker's CPU limit.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
})
