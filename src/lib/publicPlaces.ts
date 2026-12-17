import data from '@/generated/places.json'

/**
 * The public places, as saved by scripts/fetch-places.mjs at build time. The
 * place pages, the Destinations directory and the sitemap all read this, so
 * they always agree with one another.
 */
export interface PublicPlace {
  id: number
  name: string
  mr_name: string | null
  tag_line: string | null
  description: string | null
  latitude: number | null
  longitude: number | null
  image: string | null
  photos: string[]
  categories: { name: string; mr_name: string | null; code: string }[]
  parent: { id: number; name: string; mr_name: string | null } | null
  rating: number | null
  rating_count: number
  updated_at: string | null
}

const PLACES = data as PublicPlace[]
const BY_ID = new Map(PLACES.map((p) => [p.id, p]))

/**
 * Kinds that make no page of their own in search: a gram panchayat repeats
 * its village, and the district/state/country entries are only containers.
 */
const NOT_FOR_SEARCH = new Set(['grampanchayat', 'district', 'state', 'country'])

/** Shorter than this, a description says too little for a page to rank. */
const MIN_DESCRIPTION = 40

export function allPlaces(): PublicPlace[] {
  return PLACES
}

export function findPlace(id: string | number): PublicPlace | undefined {
  return BY_ID.get(Number(id))
}

/** Whether a place's page is worth a search result (and a sitemap entry). */
export function isForSearch(p: PublicPlace): boolean {
  if (p.categories.some((c) => NOT_FOR_SEARCH.has(c.code))) return false
  return (p.description?.trim().length ?? 0) >= MIN_DESCRIPTION
}

/** Other places under the same town or taluka, for "More in …" links. */
export function placesNear(p: PublicPlace, limit = 8): PublicPlace[] {
  if (!p.parent) return []
  return PLACES.filter((o) => o.id !== p.id && o.parent?.id === p.parent!.id && isForSearch(o)).slice(0, limit)
}

/** The first sentence-ish of a description, for meta descriptions (≤ 155 characters). */
export function summary(p: PublicPlace): string {
  const kind = p.categories[0]?.name
  const where = p.parent ? `${p.parent.name}, Sindhudurg` : 'Sindhudurg'
  const lead = (p.tag_line || p.description || '').replace(/\s+/g, ' ').trim()
  const base = lead || `${kind ?? 'A place'} in ${where} on the Konkan coast.`
  const text = lead ? `${base} — ${kind ? `${kind}, ` : ''}${where}.` : base
  return text.length <= 155 ? text : `${text.slice(0, 152).replace(/\s+\S*$/, '')}…`
}

const BY_NAME = new Map(PLACES.map((p) => [p.name.trim().toLowerCase(), p]))

/**
 * A place by its exact name. Hand-written pages (the Konkan tour guide) name
 * places this way, because ids differ between the test and live servers.
 */
export function findPlaceByName(name: string): PublicPlace | undefined {
  return BY_NAME.get(name.trim().toLowerCase())
}
