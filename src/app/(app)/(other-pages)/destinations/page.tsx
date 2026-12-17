import Link from 'next/link'
import { allPlaces, isForSearch, type PublicPlace } from '@/lib/publicPlaces'
import DestinationsBrowser from './DestinationsBrowser'

/**
 * The interactive browser (filters, search; loads in the browser), then every
 * place with a page, listed in the HTML. The list is what lets search engines
 * find each place's page; visitors can use it as an index too.
 */

const TOWN_CODES = new Set(['village', 'city'])

function byName(a: PublicPlace, b: PublicPlace) {
  return a.name.localeCompare(b.name)
}

/** Places to visit, by their first kind (Beach, Fort, Temple…). */
function sightsByKind(places: PublicPlace[]) {
  const groups = new Map<string, PublicPlace[]>()
  for (const p of places) {
    const kind = p.categories[0]?.name ?? 'Other'
    groups.set(kind, [...(groups.get(kind) ?? []), p])
  }
  return [...groups.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
}

/** Villages and towns, by the taluka they sit under. */
function townsByTaluka(places: PublicPlace[]) {
  const groups = new Map<string, PublicPlace[]>()
  for (const p of places) {
    const taluka = p.parent?.name ?? 'Sindhudurg'
    groups.set(taluka, [...(groups.get(taluka) ?? []), p])
  }
  return [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0]))
}

function PlaceLinks({ places }: { places: PublicPlace[] }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
      {[...places].sort(byName).map((p) => (
        <li key={p.id}>
          <Link href={`/destinations/${p.id}`} className="text-neutral-700 hover:text-primary-600 hover:underline dark:text-neutral-300">
            {p.name}
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default function DestinationsPage() {
  const listed = allPlaces().filter(isForSearch)
  const sights = listed.filter((p) => !p.categories.some((c) => TOWN_CODES.has(c.code)))
  const towns = listed.filter((p) => p.categories.some((c) => TOWN_CODES.has(c.code)))

  return (
    <>
      <DestinationsBrowser />

      {listed.length > 0 && (
        <section aria-labelledby="all-places" className="container border-t border-neutral-100 py-14 dark:border-neutral-800">
          <h2 id="all-places" className="text-2xl font-semibold text-neutral-900 dark:text-white">
            All places in Sindhudurg on Tourkokan
          </h2>
          <p className="mt-2 max-w-2xl text-neutral-600 dark:text-neutral-400">
            Beaches, forts, temples and the villages of the Konkan coast — {listed.length} places, each with its own page.
          </p>

          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            <div>
              <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">Places to visit</h3>
              {sightsByKind(sights).map(([kind, places]) => (
                <div key={kind} className="mt-6">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">{kind}</h4>
                  <PlaceLinks places={places} />
                </div>
              ))}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">Villages and towns by taluka</h3>
              {townsByTaluka(towns).map(([taluka, places]) => (
                <div key={taluka} className="mt-6">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">{taluka}</h4>
                  <PlaceLinks places={places} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
