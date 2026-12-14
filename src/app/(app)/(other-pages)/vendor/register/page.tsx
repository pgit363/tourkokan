'use client'

/**
 * /vendor/register — first-time vendor onboarding (M5).
 *
 * Sign in (shared `SignInCard`), then one combined submission: business
 * details, photos, optional government verification and an optional first
 * listing, all posted to POST /v2/vendorOnboard. The backend admits that only
 * for an account with no sites at all, so the landing first asks what this
 * account already has:
 *
 * - a vendor → their dashboard, where another business or a listing is added;
 * - a submission still under review → says so, instead of offering a second
 *   registration the server would refuse;
 * - a submission turned down → the reason, and a way to get in touch;
 * - nothing yet → the wizard.
 *
 * The form itself is `BusinessWizard`, shared with the dashboard's
 * /vendor/businesses/new.
 */

import SignInCard from '@/components/brand/SignInCard'
import BusinessWizard from '@/components/brand/vendor/BusinessWizard'
import { useAuth } from '@/context/AuthContext'
import { useLang } from '@/context/LanguageContext'
import { VendorSite, vendorApi } from '@/lib/api'
import ButtonPrimary from '@/shared/ButtonPrimary'
import ButtonSecondary from '@/shared/ButtonSecondary'
import { CheckCircleIcon, ClockIcon, ExclamationTriangleIcon, ShieldCheckIcon } from '@heroicons/react/24/outline'
import Link from 'next/link'
import { useEffect, useState } from 'react'

type Phase = 'landing' | 'auth' | 'wizard' | 'success'

/** What this account already has, as far as registering goes. */
type Standing = { kind: 'new' } | { kind: 'vendor' } | { kind: 'pending' } | { kind: 'rejected'; reason: string | null }

export default function VendorRegisterPage() {
  const { t } = useLang()
  const v = t.vendor
  const { isLoading, isRealUser, isVendor } = useAuth()

  const [phase, setPhase] = useState<Phase>('landing')
  const [standing, setStanding] = useState<Standing | null>(null)
  /** Signed in from "Get started": go straight on once we know there is nothing to manage instead. */
  const [startAfterSignIn, setStartAfterSignIn] = useState(false)

  // mySubmissions needs only a sign-in, unlike mySites, which is for vendors.
  // Asking mySites is what sent someone whose business was still under review
  // back into a registration the server then refused.
  useEffect(() => {
    if (isLoading) return
    if (!isRealUser) {
      setStanding(null)
      return
    }
    if (isVendor) {
      setStanding({ kind: 'vendor' })
      return
    }
    let cancelled = false
    setStanding(null)
    vendorApi.mySubmissions().then(
      (res) => !cancelled && setStanding(standingOf(res.data?.data ?? [])),
      () => !cancelled && setStanding({ kind: 'new' })
    )
    return () => {
      cancelled = true
    }
  }, [isLoading, isRealUser, isVendor])

  useEffect(() => {
    if (!startAfterSignIn || !standing) return
    setStartAfterSignIn(false)
    setPhase(standing.kind === 'new' ? 'wizard' : 'landing')
  }, [startAfterSignIn, standing])

  const start = () => setPhase(isRealUser ? 'wizard' : 'auth')

  // ── auth ───────────────────────────────────────────────────────────────────
  if (phase === 'auth' && !isRealUser) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        {/* The wizard asks for a sign-in for a reason of its own, so it keeps its
            own heading; the form itself is the site-wide one. */}
        <SignInCard
          title={v.signInTitle}
          subtitle={v.signInSub}
          onDone={() => {
            setStartAfterSignIn(true)
            setPhase('landing')
          }}
        />
        <p className="mt-6 text-xs text-neutral-500">
          <Link href="/" className="hover:underline">
            {v.successHome}
          </Link>
        </p>
      </div>
    )
  }

  // ── success ────────────────────────────────────────────────────────────────
  if (phase === 'success') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <CheckCircleIcon className="mx-auto h-14 w-14 text-emerald-600" />
        <h1 className="mt-5 text-3xl font-semibold">{v.successTitle}</h1>
        <p className="mt-4 text-neutral-600 dark:text-neutral-300">{v.successBody}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <ButtonPrimary href="/download">{v.successCta}</ButtonPrimary>
          <ButtonSecondary href="/">{v.successHome}</ButtonSecondary>
        </div>
      </div>
    )
  }

  // ── wizard ─────────────────────────────────────────────────────────────────
  if (phase === 'wizard' && isRealUser) {
    return (
      <div className="mx-auto max-w-3xl px-4 pt-10 pb-24 lg:pt-14">
        <BusinessWizard
          mode="onboard"
          submit={vendorApi.onboard}
          onSuccess={() => {
            setStanding({ kind: 'pending' })
            setPhase('success')
            window.scrollTo({ top: 0 })
          }}
        />
      </div>
    )
  }

  // ── landing ────────────────────────────────────────────────────────────────
  const checking = isLoading || (isRealUser && standing === null)

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 lg:py-24">
      <ShieldCheckIcon className="h-12 w-12 text-primary-600" />
      <h1 className="mt-5 text-4xl font-semibold">{v.landingTitle}</h1>
      <p className="mt-4 text-lg text-neutral-600 dark:text-neutral-300">{v.landingSub}</p>
      <ul className="mt-8 space-y-3">
        {[v.perkListing, v.perkEnquiries, v.perkEarly, v.perkVerified].map((perk) => (
          <li key={perk} className="flex items-start gap-3">
            <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <span className="text-neutral-700 dark:text-neutral-200">{perk}</span>
          </li>
        ))}
      </ul>

      <div className="mt-10">
        {checking ? (
          <p className="text-sm text-neutral-500">{t.vendorDash.checking}</p>
        ) : standing?.kind === 'vendor' ? (
          // Already onboarded: everything from here on happens in the dashboard.
          <>
            <p className="text-sm text-neutral-600 dark:text-neutral-300">{v.existingNote}</p>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <ButtonPrimary href="/vendor">{v.openDashboard}</ButtonPrimary>
              <ButtonSecondary href="/vendor/businesses/new">{v.addAnotherBusiness}</ButtonSecondary>
              <Link
                href="/vendor/products/new"
                className="text-sm font-medium text-primary-600 hover:underline dark:text-primary-400"
              >
                {t.vendorDash.newProduct}
              </Link>
            </div>
          </>
        ) : standing?.kind === 'pending' ? (
          <Notice icon={<ClockIcon className="h-6 w-6 text-amber-600" />} title={v.pendingTitle}>
            <p>{v.pendingBody}</p>
          </Notice>
        ) : standing?.kind === 'rejected' ? (
          <Notice icon={<ExclamationTriangleIcon className="h-6 w-6 text-red-600" />} title={v.rejectedTitle}>
            {standing.reason && (
              <p>
                <span className="font-medium">{v.rejectedReason}:</span> {standing.reason}
              </p>
            )}
            <p>{v.rejectedBody}</p>
            <ButtonSecondary href="/contact" className="mt-4">
              {v.contactUs}
            </ButtonSecondary>
          </Notice>
        ) : (
          <div className="flex flex-wrap items-center gap-4">
            <ButtonPrimary onClick={start}>{v.startCta}</ButtonPrimary>
            {!isRealUser && (
              <span className="text-sm text-neutral-500">
                {v.alreadyListed}{' '}
                <Link
                  href={`/login?next=${encodeURIComponent('/vendor')}`}
                  className="font-medium text-primary-600 hover:underline dark:text-primary-400"
                >
                  {v.alreadyListedLink}
                </Link>
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * Not a vendor yet: anything still being checked counts as under review; only
 * when everything was turned down is there a reason to show.
 */
function standingOf(sites: VendorSite[]): Standing {
  if (sites.length === 0) return { kind: 'new' }
  const rejected = sites.filter((s) => s.submission_status === 'rejected')
  if (rejected.length === sites.length) {
    return { kind: 'rejected', reason: rejected[0]?.rejection_reason ?? null }
  }
  return { kind: 'pending' }
}

function Notice({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-5 dark:border-neutral-700 dark:bg-neutral-800/60">
      <div className="shrink-0">{icon}</div>
      <div className="space-y-2 text-sm text-neutral-600 dark:text-neutral-300">
        <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">{title}</h2>
        {children}
      </div>
    </div>
  )
}
