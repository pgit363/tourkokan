import Link from 'next/link'
import { findPlaceByName } from '@/lib/publicPlaces'
import { PLAY_STORE_URL, pageMetadata } from '@/lib/seo'

/**
 * A free guide for people searching "Konkan tour" / "tour Konkan": routes for
 * two, three and five days, how to get here and when to come. Places are named,
 * not numbered, and looked up in the build's places list (ids differ between
 * servers); a stop the list does not have is shown without a link.
 */

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://tourkokan.com'
const PATH = '/konkan-tour'

export const metadata = pageMetadata({
  title: 'Plan your own Konkan tour: 2, 3 and 5-day Sindhudurg routes',
  description:
    'Free day-by-day routes to plan your own Konkan tour of Sindhudurg: Malvan, Tarkarli, Devgad, Vijaydurg, Vengurla and Amboli, with trains, buses and the best time to visit.',
  path: PATH,
})

interface Day {
  title: string
  base: string
  stops: string[]
  note: string
}

interface Itinerary {
  id: string
  name: string
  summary: string
  days: Day[]
  /** The shorter plan whose days this one starts with; those days are shown once, there. */
  extends?: string
}

const MALVAN: Day[] = [
  {
    title: 'Sindhudurg Fort and Malvan town',
    base: 'Malvan',
    stops: ['Sindhudurg Fort', 'Shivrajeshwar Temple, Sindhudurg Fort', 'Rajkot Fort', 'Sarjekot Fort', 'Chivla Beach'],
    note: 'Take the morning boat from Malvan jetty to the sea fort, then the two smaller forts on the shore. Sunset at Chivla, dinner in Malvan for its fish curry.',
  },
  {
    title: 'Tarkarli and Devbag',
    base: 'Malvan',
    stops: ['Tarkarli Beach', 'Devbag Beach (Sangam)', 'Shri Dev Rameshwar Temple'],
    note: 'Snorkelling or a boat ride off Tarkarli in the morning, then south to Devbag, where the Karli river meets the sea.',
  },
]

const DEVGAD: Day = {
  title: 'Devgad, Kunkeshwar and Vijaydurg',
  base: 'Devgad',
  stops: ['Kunkeshwar Beach', 'Shree Dev Kunkeshwar Mandir', 'Devgad Fort', 'Devgad Beach', 'Vijaydurg Fort'],
  note: 'North along the coast road. Kunkeshwar’s temple stands right on the beach; Vijaydurg, the Maratha navy’s sea fort, is the day’s longest stop.',
}

const SOUTH: Day[] = [
  {
    title: 'Vengurla and Redi',
    base: 'Vengurla',
    stops: ['Sagareshwar Beach', 'Vengurla Beach (Ubhadanda)', 'Shri Ganapati Temple, Redi', 'Yashwantgad Fort, Redi', 'Redi Beach', 'Shiroda Velagar Beach'],
    note: 'Quieter beaches towards the Goa border. Redi’s Ganapati temple and Yashwantgad fort are a short drive apart.',
  },
  {
    title: 'Amboli hill station',
    base: 'Sawantwadi or Amboli',
    stops: ['Amboli Waterfall', 'Nangartas Waterfall', 'Mahadevgad'],
    note: 'Up the ghat from Sawantwadi, about 700 m above the sea. The falls run fullest in the monsoon; Mahadevgad point looks out over the Konkan below.',
  },
]

const ITINERARIES: Itinerary[] = [
  {
    id: 'two-days',
    name: 'Konkan tour in 2 days: Malvan and Tarkarli',
    summary: 'The classic short trip: the sea fort, the beaches and Malvani food, all from one base.',
    days: MALVAN,
  },
  {
    id: 'three-days',
    name: 'Konkan tour in 3 days: Malvan, Devgad and Vijaydurg',
    summary: 'Add the northern coast: Kunkeshwar’s beach temple and the Vijaydurg sea fort.',
    days: [...MALVAN, DEVGAD],
    extends: 'two-days',
  },
  {
    id: 'five-days',
    name: 'Konkan tour in 5 days: the whole Sindhudurg coast and Amboli',
    summary: 'North to Vijaydurg, south to the Goa border, then up into the Sahyadri hills.',
    days: [...MALVAN, DEVGAD, ...SOUTH],
    extends: 'three-days',
  },
]

const STATIONS = ['Vaibhavwadi Road', 'Nandgaon Road', 'Kankavli', 'Sindhudurg (Oros)', 'Kudal', 'Zarap', 'Sawantwadi Road']

const TALUKAS = ['Devgad', 'Vaibhavwadi', 'Kankavli', 'Malvan', 'Kudal', 'Vengurla', 'Sawantwadi', 'Dodamarg']

const SEASONS = [
  {
    months: 'October to February',
    label: 'Best for most trips',
    text: 'Clear skies, a calm sea and pleasant days. Boats to Sindhudurg Fort and water sports at Tarkarli run, and beaches are at their best.',
  },
  {
    months: 'March to May',
    label: 'Hot, and mango season',
    text: 'Warm and humid on the coast, but this is when Devgad’s Alphonso mangoes (hapus) and the fruit markets are at their peak.',
  },
  {
    months: 'June to September',
    label: 'Monsoon',
    text: 'Heavy rain and a rough sea: boats to the sea forts and water sports usually stop. Amboli’s waterfalls and the green hills are at their finest.',
  },
]

const QUESTIONS = [
  {
    q: 'How many days do I need for a Konkan tour of Sindhudurg?',
    a: 'Two days cover Malvan, Sindhudurg Fort and Tarkarli. Three days add Devgad and Vijaydurg. Five days let you see the whole coast down to Redi and the Amboli hills.',
  },
  {
    q: 'Where should I stay?',
    a: 'Malvan and Tarkarli have the most homestays and hotels and are central for the coast. Devgad suits the northern forts, Vengurla the southern beaches, and Sawantwadi or Amboli the hills.',
  },
  {
    q: 'Can I tour the Konkan by public bus?',
    a: 'Yes. MSRTC (ST) buses link every taluka and most villages. Tourkokan has their timetables, so you can see the next bus from any stop.',
  },
  {
    q: 'Is Tourkokan a tour operator?',
    a: 'No. Tourkokan is a free travel guide for the Konkan: places, bus timetables and trip plans. You travel on your own and book stays directly.',
  },
]

/** How many opening days an itinerary shares with the plan it extends. */
function sharedDays(it: Itinerary): number {
  return ITINERARIES.find((o) => o.id === it.extends)?.days.length ?? 0
}

function Stop({ name }: { name: string }) {
  const place = findPlaceByName(name)
  if (!place) return <span className="text-neutral-700 dark:text-neutral-300">{name}</span>
  return (
    <Link
      href={`/destinations/${place.id}`}
      className="text-primary-700 underline decoration-primary-200 underline-offset-2 hover:decoration-primary-600 dark:text-primary-400 dark:decoration-primary-800"
    >
      {name}
    </Link>
  )
}

/** Each itinerary as a trip with its stops, for search engines. */
function jsonLd() {
  const trips = ITINERARIES.map((it) => ({
    '@type': 'TouristTrip',
    name: it.name,
    description: it.summary,
    touristType: 'Independent travellers',
    url: `${SITE_URL}${PATH}#${it.id}`,
    itinerary: {
      '@type': 'ItemList',
      itemListElement: it.days.map((day, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: `Day ${i + 1}: ${day.title}`,
        item: {
          '@type': 'ItemList',
          itemListElement: day.stops.map((name, j) => {
            const place = findPlaceByName(name)
            return {
              '@type': 'ListItem',
              position: j + 1,
              item: { '@type': 'TouristAttraction', name, ...(place ? { url: `${SITE_URL}/destinations/${place.id}` } : {}) },
            }
          }),
        },
      })),
    },
  }))
  return {
    '@context': 'https://schema.org',
    '@graph': [
      ...trips,
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Plan a Konkan trip', item: `${SITE_URL}${PATH}` },
        ],
      },
    ],
  }
}

export default function KonkanTourPage() {
  return (
    <article className="container max-w-4xl py-14 lg:py-20">
      <script
        type="application/ld+json"
        // Our own data, serialised; "<" escaped so no value can close the tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd()).replace(/</g, '\\u003c') }}
      />

      <nav aria-label="Breadcrumb" className="text-sm text-neutral-500">
        <Link href="/" className="hover:underline">
          Home
        </Link>{' '}
        / <span className="text-neutral-700 dark:text-neutral-300">Plan a Konkan trip</span>
      </nav>

      <header className="mt-6">
        <h1 className="text-balance text-3xl font-bold leading-tight text-neutral-900 sm:text-4xl dark:text-white">
          Plan your own Konkan tour: Sindhudurg in 2, 3 or 5 days
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-neutral-600 dark:text-neutral-400">
          Sindhudurg is the southern tip of Maharashtra&rsquo;s Konkan coast: sea forts built for Shivaji&rsquo;s navy,
          long empty beaches, old village temples and Malvani food. This free guide from Tourkokan sets out day-by-day
          routes for a tour of the Konkan, how to get here by train, bus or air, and when to come.
        </p>
        <p className="mt-3 max-w-2xl text-neutral-600 dark:text-neutral-400">
          Tourkokan doesn&rsquo;t sell tours: these are free routes you travel yourself, by car, bus or train.
        </p>
        <ul className="mt-6 flex flex-wrap gap-2 text-sm">
          {ITINERARIES.map((it) => (
            <li key={it.id}>
              <a
                href={`#${it.id}`}
                className="inline-block rounded-full border border-neutral-200 px-4 py-1.5 text-neutral-700 hover:border-primary-500 hover:text-primary-700 dark:border-neutral-700 dark:text-neutral-300"
              >
                {it.days.length} days
              </a>
            </li>
          ))}
          <li>
            <a
              href="#getting-there"
              className="inline-block rounded-full border border-neutral-200 px-4 py-1.5 text-neutral-700 hover:border-primary-500 hover:text-primary-700 dark:border-neutral-700 dark:text-neutral-300"
            >
              Getting there
            </a>
          </li>
          <li>
            <a
              href="#when-to-go"
              className="inline-block rounded-full border border-neutral-200 px-4 py-1.5 text-neutral-700 hover:border-primary-500 hover:text-primary-700 dark:border-neutral-700 dark:text-neutral-300"
            >
              When to go
            </a>
          </li>
        </ul>
      </header>

      {ITINERARIES.map((it) => (
        <section key={it.id} id={it.id} aria-labelledby={`${it.id}-title`} className="mt-16 scroll-mt-24">
          <h2 id={`${it.id}-title`} className="text-2xl font-semibold text-neutral-900 dark:text-white">
            {it.name}
          </h2>
          <p className="mt-2 text-neutral-600 dark:text-neutral-400">{it.summary}</p>
          <ol className="mt-6 flex flex-col gap-4">
            {sharedDays(it) > 0 && (
              <li className="rounded-2xl border border-dashed border-neutral-300 p-5 text-neutral-600 dark:border-neutral-700 dark:text-neutral-400">
                <span className="text-xs font-semibold uppercase tracking-wider text-primary-600 dark:text-primary-400">
                  Days 1&ndash;{sharedDays(it)}
                </span>{' '}
                as in the{' '}
                <a href={`#${it.extends}`} className="text-primary-700 underline underline-offset-2 dark:text-primary-400">
                  {sharedDays(it)}-day plan
                </a>
                , then:
              </li>
            )}
            {it.days.slice(sharedDays(it)).map((day, k) => ({ day, i: k + sharedDays(it) })).map(({ day, i }) => (
              <li
                key={`${it.id}-${i}`}
                className="rounded-2xl border border-neutral-200 p-5 dark:border-neutral-700"
              >
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-primary-600 dark:text-primary-400">
                    Day {i + 1}
                  </span>
                  <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">{day.title}</h3>
                  <span className="text-sm text-neutral-500">Stay: {day.base}</span>
                </div>
                <p className="mt-3 flex flex-wrap gap-x-2 gap-y-1 text-sm">
                  {day.stops.map((name, j) => (
                    <span key={name}>
                      <Stop name={name} />
                      {j < day.stops.length - 1 && <span className="text-neutral-400"> ·</span>}
                    </span>
                  ))}
                </p>
                <p className="mt-3 text-neutral-600 dark:text-neutral-400">{day.note}</p>
              </li>
            ))}
          </ol>
        </section>
      ))}

      <section id="getting-there" aria-labelledby="getting-there-title" className="mt-16 scroll-mt-24">
        <h2 id="getting-there-title" className="text-2xl font-semibold text-neutral-900 dark:text-white">
          Getting to Sindhudurg
        </h2>
        <dl className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <dt className="font-semibold text-neutral-900 dark:text-white">By train</dt>
            <dd className="mt-1 text-neutral-600 dark:text-neutral-400">
              The Konkan Railway from Mumbai and Goa stops at {STATIONS.join(', ')}. Kudal and Kankavli are closest to
              Malvan; Sawantwadi Road to Vengurla and Amboli.
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-neutral-900 dark:text-white">By bus</dt>
            <dd className="mt-1 text-neutral-600 dark:text-neutral-400">
              MSRTC (ST) buses run from Mumbai, Pune and Kolhapur and link all eight talukas. See the{' '}
              <Link href="/bus-routes" className="text-primary-700 underline underline-offset-2 dark:text-primary-400">
                Sindhudurg bus timetables
              </Link>{' '}
              for the next bus from any stop.
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-neutral-900 dark:text-white">By road</dt>
            <dd className="mt-1 text-neutral-600 dark:text-neutral-400">
              The Mumbai&ndash;Goa highway (NH 66) runs through Kankavli, Kudal and Sawantwadi; the beaches and forts
              lie west of it along the coast road.
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-neutral-900 dark:text-white">By air</dt>
            <dd className="mt-1 text-neutral-600 dark:text-neutral-400">
              Sindhudurg Airport at Chipi, near Vengurla, has a few flights. North Goa&rsquo;s Mopa airport is about an
              hour&rsquo;s drive from Sawantwadi.
            </dd>
          </div>
        </dl>
      </section>

      <section id="when-to-go" aria-labelledby="when-to-go-title" className="mt-16 scroll-mt-24">
        <h2 id="when-to-go-title" className="text-2xl font-semibold text-neutral-900 dark:text-white">
          Best time for a Konkan tour
        </h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-3">
          {SEASONS.map((s) => (
            <li key={s.months} className="rounded-2xl border border-neutral-200 p-5 dark:border-neutral-700">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">{s.label}</p>
              <p className="mt-1 font-semibold text-neutral-900 dark:text-white">{s.months}</p>
              <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">{s.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="talukas-title" className="mt-16">
        <h2 id="talukas-title" className="text-2xl font-semibold text-neutral-900 dark:text-white">
          The eight talukas of Sindhudurg
        </h2>
        <p className="mt-3 text-neutral-600 dark:text-neutral-400">
          {TALUKAS.join(', ')}. Every beach, fort, temple and village in them has a page on Tourkokan &mdash; browse them
          all on{' '}
          <Link href="/destinations" className="text-primary-700 underline underline-offset-2 dark:text-primary-400">
            Destinations
          </Link>
          .
        </p>
      </section>

      <section aria-labelledby="questions-title" className="mt-16">
        <h2 id="questions-title" className="text-2xl font-semibold text-neutral-900 dark:text-white">
          Questions about touring the Konkan
        </h2>
        <dl className="mt-6 flex flex-col gap-6">
          {QUESTIONS.map(({ q, a }) => (
            <div key={q}>
              <dt className="font-semibold text-neutral-900 dark:text-white">{q}</dt>
              <dd className="mt-1 text-neutral-600 dark:text-neutral-400">{a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <aside className="mt-16 rounded-2xl bg-primary-50 p-6 sm:p-8 dark:bg-neutral-800">
        <h2 className="text-xl font-semibold text-neutral-900 dark:text-white">Plan your own route in the app</h2>
        <p className="mt-2 max-w-2xl text-neutral-600 dark:text-neutral-400">
          The Tourkokan app builds a day-by-day trip from the places you pick and shows it on a map, with the ST bus
          timetables for getting around. Free on Android.
        </p>
        <a
          href={PLAY_STORE_URL}
          className="mt-5 inline-block rounded-full bg-primary-600 px-6 py-3 text-sm font-semibold text-white hover:bg-primary-700"
        >
          Get Tourkokan on Google Play
        </a>
      </aside>
    </article>
  )
}
