'use client'

import { useAuth } from '@/context/AuthContext'
import { useLang } from '@/context/LanguageContext'
import { VendorSite, vendorApi } from '@/lib/api'
import ButtonPrimary from '@/shared/ButtonPrimary'
import { usePathname, useRouter } from 'next/navigation'
import { Loading } from './Loaders'
import { DASHBOARD_TITLE } from './titles'
import { useEffect, useState } from 'react'

/**
 * Who may see `/vendor/*`.
 *
 * The gate has to be client-side: the JWT lives in `localStorage`, so there is no
 * `middleware.ts` that could read it, and a server component cannot know who is
 * asking. The one rule that matters is waiting for `isLoading` before deciding —
 * every account page in this app skips that and flashes its signed-out state on
 * first paint, which here would mean briefly telling a vendor they are not one.
 *
 * Roles come from `AuthContext`, which gets them from `/v2/user-profile` (the
 * backend's `PreMiddleware` eager-loads them). A guest is never a vendor, so a
 * guest session is sent to sign in properly rather than to the onboarding wizard.
 */
export default function VendorGuard({ children }: { children: React.ReactNode }) {
  const { t } = useLang()
  const d = t.vendorDash
  const router = useRouter()
  const pathname = usePathname()
  const { isLoading, isRealUser, isVendor } = useAuth()

  useEffect(() => {
    if (isLoading) return
    if (!isRealUser) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`)
    }
  }, [isLoading, isRealUser, pathname, router])

  if (isLoading) {
    return (
      <>
        <HeldHead />
        <Loading label={d.checking} />
      </>
    )
  }

  // The redirect above is in flight; render nothing rather than the dashboard.
  if (!isRealUser) return <HeldHead />

  if (!isVendor) {
    return (
      <>
        <HeldHead />
        <NotVendorYet />
      </>
    )
  }

  // The page's own title comes with it, from its section's layout. Until
  // then — every branch above — the page is held back and its title with it.
  return <>{children}</>
}

/**
 * What the held-back page would have put in <head> (see titles.ts): the tab's
 * name, and that a dashboard is not for search engines. React moves both
 * into <head> from here.
 */
function HeldHead() {
  return (
    <>
      <title>{DASHBOARD_TITLE}</title>
      <meta name="robots" content="noindex, nofollow" />
    </>
  )
}

/**
 * Signed in, but not a vendor. Not a redirect: being told why, with a way
 * forward, beats being bounced into a wizard with no explanation.
 *
 * "No business yet" was said to everyone, including someone whose
 * registration is in and waiting to be checked (the role is granted on
 * approval), and the way forward it offered was a registration the server
 * refuses them. Their submissions say which it is.
 */
function NotVendorYet() {
  const { t } = useLang()
  const d = t.vendorDash
  const v = t.vendor
  const [sites, setSites] = useState<VendorSite[] | null>(null)

  useEffect(() => {
    let cancelled = false
    vendorApi.mySubmissions().then(
      (res) => !cancelled && setSites(res.data?.data ?? []),
      () => !cancelled && setSites([])
    )
    return () => {
      cancelled = true
    }
  }, [])

  if (sites === null) return <Loading label={d.checking} />

  if (sites.length) {
    const rejected = sites.filter((s) => s.submission_status === 'rejected')
    const allRejected = rejected.length === sites.length
    return (
      <div className="max-w-xl">
        <h1 className="text-2xl font-semibold">{allRejected ? v.rejectedTitle : v.pendingTitle}</h1>
        {allRejected && rejected[0]?.rejection_reason && (
          <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-300">
            <span className="font-medium">{v.rejectedReason}:</span> {rejected[0].rejection_reason}
          </p>
        )}
        <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-300">
          {allRejected ? v.rejectedBody : v.pendingBody}
        </p>
        {allRejected && (
          <ButtonPrimary href="/contact" className="mt-6">
            {v.contactUs}
          </ButtonPrimary>
        )}
      </div>
    )
  }

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-semibold">{d.notVendorTitle}</h1>
      <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-300">{d.notVendorBody}</p>
      <ButtonPrimary href="/vendor/register" className="mt-6">
        {d.notVendorCta}
      </ButtonPrimary>
    </div>
  )
}
