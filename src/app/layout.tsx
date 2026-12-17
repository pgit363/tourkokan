import '@/styles/tailwind.css'
import { Metadata, Viewport } from 'next'
import { Poppins } from 'next/font/google'
import 'rc-slider/assets/index.css'
import ThemeProvider from './theme-provider'
import WhatsAppButton from '@/components/brand/WhatsAppButton'
import { AuthProvider } from '@/context/AuthContext'
import { LanguageProvider } from '@/context/LanguageContext'
import { OPEN_GRAPH_BASE, SITE_JSON_LD, TITLE_TEMPLATE, TWITTER_BASE } from '@/lib/seo'

const poppins = Poppins({
  subsets: ['latin'],
  display: 'swap',
  weight: ['300', '400', '500', '600', '700'],
})

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://tourkokan.com'

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f97316' },
    { media: '(prefers-color-scheme: dark)', color: '#111827' },
  ],
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    template: TITLE_TEMPLATE,
    default: 'Tourkokan — Konkan Travel Guide: Beaches, Forts & Bus Timetables',
  },
  description:
    'Plan your Konkan trip with Tourkokan (Tour Kokan): beaches, forts and temples across Sindhudurg — Malvan, Tarkarli, Devgad, Vengurla — with MSRTC bus timetables. Free on Google Play.',
  keywords: [
    'Konkan',
    'Kokan',
    'Konkan tourism',
    'Sindhudurg',
    'Malvan',
    'Tarkarli',
    'Devgad',
    'Vengurla',
    'Sawantwadi',
    'Kudal',
    'Sindhudurg fort',
    'Konkan beaches',
    'Konkan forts',
    'MSRTC bus timetable Sindhudurg',
    'Tourkokan',
    'Tour Kokan',
  ],
  authors: [{ name: 'Tourkokan', url: SITE_URL }],
  creator: 'Tourkokan',
  publisher: 'Tourkokan',
  category: 'travel',
  applicationName: 'Tourkokan',
  referrer: 'origin-when-cross-origin',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  // The site-wide parts live in lib/seo.ts, shared with every page's own
  // metadata (pageMetadata), so a page's preview cannot drift from these.
  openGraph: {
    ...OPEN_GRAPH_BASE,
    url: SITE_URL,
    title: 'Tourkokan — Konkan Travel Guide: Beaches, Forts & Bus Timetables',
    description: 'Beaches, forts, temples and MSRTC bus timetables across Sindhudurg and the Konkan coast.',
  },
  twitter: {
    ...TWITTER_BASE,
    title: 'Tourkokan — Konkan Travel Guide: Beaches, Forts & Bus Timetables',
    description: 'Beaches, forts, temples and MSRTC bus timetables across Sindhudurg and the Konkan coast.',
  },
  alternates: {
    canonical: SITE_URL,
  },
  manifest: '/manifest.json',
  icons: {
    icon: [{ url: '/logo.png', type: 'image/png' }],
    apple: [{ url: '/logo.png', sizes: '512x512', type: 'image/png' }],
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={poppins.className}>
      <head>
        {/* In the HTML itself, so search engines read it: next/script added it
            only after the page loaded, and crawlers never saw it. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SITE_JSON_LD) }}
        />
      </head>
      <body className="bg-white text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100">
        <AuthProvider>
          <LanguageProvider>
            <ThemeProvider>
              <div>{children}</div>
            </ThemeProvider>
            <WhatsAppButton />
            {/* <ChatBot /> */}
          </LanguageProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
