#!/usr/bin/env node
/**
 * Saves the public places list for the build: the place pages, the
 * Destinations directory and the sitemap are all built from it.
 *
 * Runs before `next build` and `next dev` (npm's prebuild / predev). It reads
 * the API named by NEXT_PUBLIC_API_URL, the same one the site talks to.
 *
 * If the API cannot be reached the build still goes ahead, with no place
 * pages: each place then opens as before, loading in the browser. That keeps
 * a backend outage from blocking a website deploy, so the warning below is
 * loud. A deploy made while it shows has no place pages in Google.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'generated', 'places.json')
const API = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000').replace(/\/+$/, '')
const PER_PAGE = 500

/** The fields the pages use: the Marathi description stays with the app, to keep the worker small. */
function slim(p) {
  return {
    id: p.id,
    name: p.name,
    mr_name: p.mr_name || null,
    tag_line: p.tag_line || null,
    description: p.description || null,
    latitude: p.latitude,
    longitude: p.longitude,
    image: p.image,
    photos: p.photos.map((ph) => ph.path),
    categories: p.categories,
    parent: p.parent,
    rating: p.rating,
    rating_count: p.rating_count,
    updated_at: p.updated_at,
  }
}

async function fetchAll() {
  const places = []
  for (let page = 1; ; page++) {
    const res = await fetch(`${API}/api/v2/publicPlaces?per_page=${PER_PAGE}&page=${page}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(60_000),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status} on page ${page}`)
    const body = await res.json()
    if (!body.success) throw new Error(body.message || `refused on page ${page}`)
    places.push(...body.data.data.map(slim))
    if (page >= body.data.last_page) return places
  }
}

let places = []
try {
  places = await fetchAll()
  process.stdout.write(`fetch-places: ${places.length} places from ${API}\n`)
} catch (err) {
  process.stderr.write(
    `\n  ⚠  fetch-places: could not read ${API}/api/v2/publicPlaces (${err.message}).\n` +
      `     Building WITHOUT place pages: they load in the browser and Google cannot index them.\n\n`,
  )
}

mkdirSync(dirname(OUT), { recursive: true })
writeFileSync(OUT, JSON.stringify(places))
