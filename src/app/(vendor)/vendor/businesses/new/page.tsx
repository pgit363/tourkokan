'use client'

import BusinessWizard from '@/components/brand/vendor/BusinessWizard'
import { useLang } from '@/context/LanguageContext'
import { sitesApi } from '@/lib/api'
import ButtonPrimary from '@/shared/ButtonPrimary'
import ButtonSecondary from '@/shared/ButtonSecondary'
import { CheckCircleIcon } from '@heroicons/react/24/outline'
import Link from 'next/link'
import { useState } from 'react'

/**
 * `/vendor/businesses/new` — another outlet, added from inside the dashboard.
 *
 * "Add business" used to link to the public /vendor/register, which left the
 * dashboard for the website and then had nothing for an existing vendor to do:
 * that wizard is first-time only, and the server refuses it to anyone who
 * already has a business. This is the same form, posting to `addSite`, which is
 * the one meant for a vendor's second and later businesses (within their plan).
 */
export default function NewBusinessPage() {
  const { t } = useLang()
  const d = t.vendorDash

  /** The new business once submitted: its id lets "New listing" pick it. */
  const [added, setAdded] = useState<{ id?: number } | null>(null)

  if (added) {
    const listingHref = added.id ? `/vendor/products/new?site=${added.id}` : '/vendor/products/new'
    return (
      <div className="max-w-2xl">
        <CheckCircleIcon className="h-12 w-12 text-emerald-600" />
        <h1 className="mt-4 text-2xl font-semibold">{d.addBusinessDoneTitle}</h1>
        <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-300">{d.addBusinessDoneBody}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonPrimary href={listingHref}>{d.newProduct}</ButtonPrimary>
          <ButtonSecondary href="/vendor/businesses">{d.backToBusinesses}</ButtonSecondary>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl">
      <Link href="/vendor/businesses" className="text-sm text-neutral-500 hover:underline">
        ← {d.backToBusinesses}
      </Link>
      <h1 className="mt-3 text-2xl font-semibold">{d.addBusinessTitle}</h1>
      <p className="mt-2 mb-8 text-sm text-neutral-600 dark:text-neutral-300">{d.addBusinessSub}</p>
      <BusinessWizard
        mode="add"
        submit={sitesApi.addSite}
        onSuccess={(result) => {
          const site = (result as { data?: { id?: number } } | null)?.data
          setAdded({ id: site?.id })
          window.scrollTo({ top: 0 })
        }}
      />
    </div>
  )
}
