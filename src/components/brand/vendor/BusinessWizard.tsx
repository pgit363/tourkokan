'use client'

/**
 * The business form, step by step — shared by first-time registration
 * (`mode="onboard"`, /vendor/register → vendorOnboard, with an optional first
 * listing) and adding another business from the dashboard (`mode="add"`,
 * /vendor/businesses/new → addSite).
 *
 * Every problem is shown under the field it belongs to. A format problem
 * appears as soon as the vendor leaves the field; a missing required field is
 * flagged when they press Next. Whatever the server still refuses on Submit is
 * placed back on its field, and the form returns to that field's step — it
 * used to be one joined-up line on the review step, with no way to tell which
 * step to go back to.
 */

import ProductAttributeFields from '@/components/brand/ProductAttributeFields'
import { useAuth } from '@/context/AuthContext'
import { useLang } from '@/context/LanguageContext'
import type { Translations } from '@/i18n/translations'
import { ApiError, BusinessCategory, ProductCategoryOption, Town, vendorApi } from '@/lib/api'
import ButtonPrimary from '@/shared/ButtonPrimary'
import ButtonSecondary from '@/shared/ButtonSecondary'
import Input from '@/shared/Input'
import Textarea from '@/shared/Textarea'
import { ExclamationCircleIcon, PhotoIcon } from '@heroicons/react/24/outline'
import Link from 'next/link'
import TownPicker from './TownPicker'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  BusinessForm,
  DOC_TYPES,
  EMPTY_BUSINESS_FORM,
  FieldErrors,
  IMAGE_TYPES,
  RegType,
  StepKey,
  buildFormData,
  fieldsOf,
  fill,
  serverFieldErrors,
  stepOf,
  validateField,
  validateStep,
} from './businessForm'

/** The red edge a field with a problem gets, on top of the shared Input styles. */
const ERR = 'border-red-400 focus:border-red-500 focus:ring-red-200/60 dark:border-red-500/80'

const CHIP_ON = 'border-primary-600 bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
const CHIP_OFF =
  'border-neutral-200 text-neutral-600 hover:border-neutral-400 dark:border-neutral-700 dark:text-neutral-300'

/** Files are checked the moment they are picked — there is nothing to "leave". */
const LIVE_FIELDS = new Set(['image', 'logo', 'regDoc'])

type Mode = 'onboard' | 'add'

interface Props {
  mode: Mode
  /** Sends the form. Any refusal is thrown as an ApiError and placed by the wizard. */
  submit: (body: FormData) => Promise<unknown>
  /** Gets whatever `submit` resolved with — the new business, for the dashboard. */
  onSuccess: (result: unknown) => void
}

export default function BusinessWizard({ mode, submit, onSuccess }: Props) {
  const { t, lang } = useLang()
  const v = t.vendor
  const { refreshUser } = useAuth()

  const steps: StepKey[] =
    mode === 'onboard'
      ? ['business', 'photos', 'location', 'contact', 'verify', 'product', 'review']
      : ['business', 'photos', 'location', 'contact', 'verify', 'review']
  const labels: Record<StepKey, string> = {
    business: v.stepBusiness,
    photos: v.stepPhotos,
    location: v.stepLocation,
    contact: v.stepContact,
    verify: v.stepVerify,
    product: v.stepProduct,
    review: v.stepReview,
  }

  const [index, setIndex] = useState(0)
  const step = steps[index]
  const [form, setForm] = useState<BusinessForm>(EMPTY_BUSINESS_FORM)
  const [errors, setErrors] = useState<FieldErrors>({})
  /** The line by the buttons, by key so it follows a change of language. */
  const [summary, setSummary] = useState<'' | 'fixFields' | 'fixFieldsServer'>('')
  /** A refusal no field owns. */
  const [formError, setFormError] = useState('')
  /** The plan's business limit, which comes with a way to raise it. */
  const [planLimit, setPlanLimit] = useState('')
  const [busy, setBusy] = useState(false)
  const [parsing, setParsing] = useState(false)
  const [focusField, setFocusField] = useState<string | null>(null)

  const [categories, setCategories] = useState<BusinessCategory[]>([])
  /** null while loading */
  const [towns, setTowns] = useState<Town[] | null>(null)
  const [productCats, setProductCats] = useState<ProductCategoryOption[] | null>(null)

  // The contact gate: the server asks for an email or mobile before a vendor
  // can sell, and says which. Asked for here, then the submission is retried.
  const [gateFields, setGateFields] = useState<string[] | null>(null)
  const [gateEmail, setGateEmail] = useState('')
  const [gateMobile, setGateMobile] = useState('')
  const [gateErrors, setGateErrors] = useState<FieldErrors>({})

  useEffect(() => {
    vendorApi.businessCategories().then(
      (res) => setCategories(res.data ?? []),
      () => setCategories([])
    )
    vendorApi.towns().then(
      (res) => setTowns(res.data ?? []),
      () => setTowns([])
    )
  }, [])

  const town = towns?.find((x) => x.id === form.townId)
  const townName = town ? (lang === 'mr' && town.mr_name ? town.mr_name : town.name) : ''

  // Listing categories follow the business categories chosen on step one.
  useEffect(() => {
    if (step !== 'product') return
    setProductCats(null)
    vendorApi.allowedProductCategories(form.categoryIds).then(
      (res) => setProductCats(res.data ?? []),
      () => setProductCats([])
    )
  }, [step, form.categoryIds])

  const schema = productCats?.find((pc) => pc.id === form.productCategoryId)?.attribute_schema ?? null

  const categoryNames = useMemo(() => {
    const names = new Map<number, string>()
    for (const parent of categories) {
      names.set(parent.id, parent.name)
      for (const sub of parent.sub_categories ?? parent.subCategories ?? []) names.set(sub.id, sub.name)
    }
    return names
  }, [categories])

  // A new step starts at its own heading. Done after it has rendered: scrolling
  // as the button is pressed raced the page getting shorter — the first step
  // is a long list of categories — and was cut off, leaving the next step
  // opened at the footer. When there is a problem to show, the effect below
  // scrolls to that instead.
  const top = useRef<HTMLDivElement>(null)
  const shownIndex = useRef(index)
  useEffect(() => {
    if (shownIndex.current === index) return
    shownIndex.current = index
    if (focusField) return
    const el = top.current
    if (el && el.getBoundingClientRect().top < 96) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [index, focusField])

  // A problem is a sentence in the reader's language, so switching language
  // says again, in the new one, each problem the form found itself — they
  // stayed in the old language under freshly translated labels. What the
  // server said is kept as it was sent.
  const shownIn = useRef(v)
  useEffect(() => {
    if (shownIn.current === v) return
    shownIn.current = v
    setErrors((prev) => {
      const out: FieldErrors = {}
      for (const [field, message] of Object.entries(prev)) out[field] = validateField(field, form, v, schema) || message
      return out
    })
    setGateErrors((prev) => {
      const again = contactProblems(gateFields, gateEmail, gateMobile, v)
      const out = { ...prev }
      for (const field of Object.keys(prev)) if (again[field]) out[field] = again[field]
      return out
    })
  }, [v, form, schema, gateFields, gateEmail, gateMobile])

  // "Fix the highlighted fields" goes once nothing is highlighted: it stayed
  // up after every field had been put right, still asking for a fix.
  useEffect(() => {
    if (summary && Object.keys(errors).length === 0) setSummary('')
  }, [errors, summary])

  // The contact request replaces the whole form, which was scrolled to its
  // Submit button: without this it opens below the fold.
  useEffect(() => {
    if (gateFields) window.scrollTo({ top: 0 })
  }, [gateFields])

  // The first problem, scrolled into view once the step it is on has rendered.
  useEffect(() => {
    if (!focusField) return
    document.getElementById(`field-${focusField}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    // A row of choices has no single control: its first choice takes the focus.
    const control =
      document.getElementById(`in-${focusField}`) ??
      document.querySelector<HTMLElement>(`#field-${CSS.escape(focusField)} :is(input, textarea, select, button)`)
    control?.focus({ preventScroll: true })
    setFocusField(null)
  }, [focusField, index])

  /** Re-check fields against a form, keeping only those already showing a problem (or `force`d). */
  const recheck = (fields: string[], next: BusinessForm, force = false) =>
    setErrors((prev) => {
      const out = { ...prev }
      let changed = false
      for (const field of fields) {
        if (!force && out[field] === undefined && !LIVE_FIELDS.has(field)) continue
        const message = validateField(field, next, v, schema)
        if ((out[field] ?? '') !== message) {
          changed = true
          if (message) out[field] = message
          else delete out[field]
        }
      }
      return changed ? out : prev
    })

  /** Change one field. A field showing a problem is re-checked as it is being fixed. */
  const update = <K extends keyof BusinessForm>(key: K, value: BusinessForm[K], alsoCheck: string[] = []) => {
    const next = { ...form, [key]: value }
    setForm(next)
    recheck([key as string, ...alsoCheck], next)
  }

  /** Leaving a field shows a format problem straight away; "required" waits for Next. */
  const leave = (field: string) => {
    // The link's rule is about the coordinates, which "Get coordinates" fills
    // in — leaving the box to press that button is not a mistake to flag.
    if (field === 'mapsUrl') return
    const value = form[field as keyof BusinessForm]
    const filled = typeof value === 'string' ? value.trim() !== '' : value != null
    if (filled || errors[field] !== undefined) recheck([field], form, true)
  }

  const without = (from: FieldErrors, fields: string[]) => {
    const out = { ...from }
    fields.forEach((f) => delete out[f])
    return out
  }

  const goTo = (i: number) => {
    setIndex(i)
    setSummary('')
    setFormError('')
  }

  const next = () => {
    const found = validateStep(step, form, v, schema)
    const fields = fieldsOf(step, schema)
    if (Object.keys(found).length) {
      setErrors((e) => ({ ...without(e, fields), ...found }))
      setSummary('fixFields')
      setFocusField(Object.keys(found)[0])
      return
    }
    setErrors((e) => without(e, fields))
    goTo(Math.min(index + 1, steps.length - 1))
  }

  const send = async () => {
    // Every step again: a later answer can invalidate an earlier one.
    for (let i = 0; i < steps.length; i++) {
      const found = validateStep(steps[i], form, v, schema)
      if (Object.keys(found).length) {
        setErrors(found)
        setIndex(i)
        setSummary('fixFields')
        setFocusField(Object.keys(found)[0])
        return
      }
    }

    setBusy(true)
    setFormError('')
    setPlanLimit('')
    setSummary('')
    try {
      const result = await submit(buildFormData(form, { includeProduct: mode === 'onboard', schema }))
      onSuccess(result)
    } catch (e) {
      placeFailure(e)
    } finally {
      setBusy(false)
    }
  }

  /** Put a refusal where it belongs: the gate, the plan, the field, or the form. */
  const placeFailure = (e: unknown) => {
    const err = e instanceof ApiError ? e : null
    const body = (err?.body ?? null) as {
      data?: { missing_profile_fields?: string[]; limit?: unknown }
      message?: unknown
    } | null

    const missing = body?.data?.missing_profile_fields
    if (err?.status === 403 && missing?.length) {
      setGateFields(missing)
      return
    }

    if (body?.data && 'limit' in body.data) {
      setPlanLimit(typeof body.message === 'string' ? body.message : v.errorGeneric)
      return
    }

    const { _form, ...perField } = serverFieldErrors(err?.errors ?? body?.message)
    const first = Object.keys(perField).find((f) => stepOf(f) && steps.includes(stepOf(f) as StepKey))
    if (first) {
      setErrors(perField)
      setIndex(steps.indexOf(stepOf(first) as StepKey))
      setSummary('fixFieldsServer')
      setFocusField(first)
    }
    if (_form || !first) {
      setFormError(_form || (typeof body?.message === 'string' ? body.message : '') || v.errorGeneric)
    }
  }

  const saveGate = async () => {
    const found = contactProblems(gateFields, gateEmail, gateMobile, v)
    setGateErrors(found)
    const firstProblem = Object.keys(found)[0]
    if (firstProblem) {
      document.getElementById(`in-${firstProblem}`)?.focus()
      return
    }

    setBusy(true)
    setFormError('')
    try {
      const payload: { email?: string; mobile?: string } = {}
      if (gateFields?.includes('email')) payload.email = gateEmail.trim()
      if (gateFields?.includes('mobile')) payload.mobile = gateMobile.trim()
      await vendorApi.updateProfile(payload)
      await refreshUser()
      setGateFields(null)
    } catch (e) {
      const err = e instanceof ApiError ? e : null
      const bag = (err?.errors ?? (err?.body as { message?: unknown } | undefined)?.message) as
        | Record<string, string[]>
        | undefined
      const placed: FieldErrors = {}
      if (bag && typeof bag === 'object') {
        if (bag.email?.[0]) placed.email = bag.email[0]
        if (bag.mobile?.[0]) placed.mobile = bag.mobile[0]
      }
      if (Object.keys(placed).length) setGateErrors(placed)
      else setFormError(err?.message || v.errorGeneric)
      setBusy(false)
      return
    }
    setBusy(false)
    await send()
  }

  // ── pieces ────────────────────────────────────────────────────────────────

  /** id, ARIA and blur wiring for one field's control. */
  const ctl = (field: string) => ({
    id: `in-${field}`,
    'aria-invalid': errors[field] ? true : undefined,
    'aria-describedby': errors[field] ? `err-${field}` : undefined,
    onBlur: () => leave(field),
  })
  const edge = (field: string) => (errors[field] ? ERR : '')

  const attrErrors = Object.fromEntries(
    Object.entries(errors)
      .filter(([k]) => k.startsWith('attr:'))
      .map(([k, message]) => [k.slice(5), message])
  )

  // ── contact gate ──────────────────────────────────────────────────────────
  if (gateFields) {
    return (
      <div className="max-w-md">
        <h2 className="text-2xl font-semibold">{v.gateTitle}</h2>
        <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300">{v.gateDesc}</p>
        <div className="mt-6 space-y-5">
          {gateFields.includes('email') && (
            <Field id="email" label={v.email} error={gateErrors.email}>
              <Input
                id="in-email"
                type="email"
                autoComplete="email"
                placeholder={v.emailPh}
                value={gateEmail}
                aria-invalid={gateErrors.email ? true : undefined}
                className={gateErrors.email ? ERR : ''}
                onChange={(e) => setGateEmail(e.target.value)}
              />
            </Field>
          )}
          {gateFields.includes('mobile') && (
            <Field id="mobile" label={v.mobile} hint={v.mobileHint} error={gateErrors.mobile}>
              <Input
                id="in-mobile"
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={10}
                placeholder={v.mobilePh}
                value={gateMobile}
                aria-invalid={gateErrors.mobile ? true : undefined}
                className={gateErrors.mobile ? ERR : ''}
                onChange={(e) => setGateMobile(e.target.value.replace(/[^0-9]/g, ''))}
              />
            </Field>
          )}
          {formError && <Alert>{formError}</Alert>}
          <ButtonPrimary type="button" onClick={saveGate} disabled={busy}>
            {busy ? t.common.saving : v.gateSave}
          </ButtonPrimary>
        </div>
      </div>
    )
  }

  // ── steps ─────────────────────────────────────────────────────────────────
  return (
    <div>
      <div ref={top} className="scroll-mt-24">
        <span className="text-5xl font-semibold">{index + 1}</span>
        <span className="text-lg text-neutral-500 dark:text-neutral-400"> /{steps.length}</span>
        <h2 className="mt-2 text-2xl font-semibold">{labels[step]}</h2>
      </div>

      <div className="mt-8 space-y-6">
        {step === 'business' && (
          <>
            <Field id="name" label={v.bizName} error={errors.name}>
              <Input
                {...ctl('name')}
                className={edge('name')}
                value={form.name}
                maxLength={100}
                placeholder={v.bizNamePh}
                onChange={(e) => update('name', e.target.value)}
              />
            </Field>
            <Field
              id="description"
              label={v.bizDesc}
              error={errors.description}
              hint={`${form.description.trim().length}/20+`}
            >
              <Textarea
                {...ctl('description')}
                className={edge('description')}
                rows={4}
                value={form.description}
                placeholder={v.bizDescPh}
                onChange={(e) => update('description', e.target.value)}
              />
            </Field>
            <Field id="tagLine" label={v.bizTagline} error={errors.tagLine}>
              <Input
                {...ctl('tagLine')}
                className={edge('tagLine')}
                value={form.tagLine}
                maxLength={100}
                placeholder={v.bizTaglinePh}
                onChange={(e) => update('tagLine', e.target.value)}
              />
            </Field>
            <Field id="categoryIds" label={v.bizCategories} hint={v.bizCategoriesHint} error={errors.categoryIds}>
              <div
                className="space-y-4"
                role="group"
                aria-label={v.bizCategories}
                aria-describedby={errors.categoryIds ? 'err-categoryIds' : undefined}
              >
                {categories.map((parent) => {
                  const subs = parent.sub_categories ?? parent.subCategories ?? []
                  const options = subs.length ? subs : [parent]
                  return (
                    <div key={parent.id}>
                      <p className="text-sm font-medium text-neutral-700 dark:text-neutral-200">{parent.name}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {options.map((c) => {
                          const on = form.categoryIds.includes(c.id)
                          return (
                            <button
                              key={c.id}
                              type="button"
                              aria-pressed={on}
                              onClick={() =>
                                update(
                                  'categoryIds',
                                  on ? form.categoryIds.filter((id) => id !== c.id) : [...form.categoryIds, c.id]
                                )
                              }
                              className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${on ? CHIP_ON : CHIP_OFF}`}
                            >
                              {c.name}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
                {categories.length === 0 && <p className="text-sm text-neutral-500">{t.common.loading}</p>}
              </div>
            </Field>
          </>
        )}

        {step === 'photos' && (
          <>
            <div>
              <h3 className="text-lg font-semibold">{v.photoTitle}</h3>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">{v.photoSub}</p>
            </div>
            <PhotoPicker
              id="image"
              label={v.bizImage}
              hint={v.bizImageHint}
              file={form.image}
              error={errors.image}
              wide
              labels={{ choose: v.choosePhoto, change: v.changePhoto, remove: v.removePhoto }}
              onPick={(file) => update('image', file)}
            />
            <PhotoPicker
              id="logo"
              label={v.bizLogo}
              hint={v.bizLogoHint}
              file={form.logo}
              error={errors.logo}
              labels={{ choose: v.choosePhoto, change: v.changePhoto, remove: v.removePhoto }}
              onPick={(file) => update('logo', file)}
            />
          </>
        )}

        {step === 'location' && (
          <>
            <Field id="townId" label={v.town} hint={v.townHint} error={errors.townId}>
              <TownPicker
                towns={towns}
                value={form.townId}
                onChange={(id) => update('townId', id)}
                lang={lang}
                placeholder={v.townPh}
                loadingText={t.common.loading}
                noneText={v.townNone}
                className={edge('townId')}
                inputProps={ctl('townId')}
              />
            </Field>
            <Field id="mapsUrl" label={v.mapsUrl} error={errors.mapsUrl}>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  {...ctl('mapsUrl')}
                  className={`flex-1 ${edge('mapsUrl')}`}
                  value={form.mapsUrl}
                  placeholder={v.mapsUrlPh}
                  onChange={(e) => update('mapsUrl', e.target.value)}
                />
                <ButtonSecondary
                  type="button"
                  disabled={parsing || !form.mapsUrl.trim()}
                  onClick={async () => {
                    setParsing(true)
                    try {
                      const res = await vendorApi.parseMapUrl(form.mapsUrl.trim())
                      setForm((f) => ({
                        ...f,
                        latitude: String(res.data.latitude),
                        longitude: String(res.data.longitude),
                      }))
                      setErrors((e) => without(e, ['mapsUrl', 'latitude', 'longitude']))
                    } catch (e) {
                      // "Could not read that link" comes as a sentence; a
                      // validation failure as a map, whose ApiError message
                      // would read "[object Object]".
                      const said = (e instanceof ApiError ? e.body : null) as { message?: unknown } | null
                      const text =
                        typeof said?.message === 'string' ? said.message : serverFieldErrors(said?.message)._form
                      setErrors((er) => ({ ...er, mapsUrl: text || v.errorGeneric }))
                    } finally {
                      setParsing(false)
                    }
                  }}
                >
                  {parsing ? t.common.loading : v.mapsParse}
                </ButtonSecondary>
              </div>
            </Field>
            <div>
              <div className="grid grid-cols-2 gap-4">
                <Field id="latitude" label={v.latitude} error={errors.latitude}>
                  <Input
                    {...ctl('latitude')}
                    className={edge('latitude')}
                    inputMode="decimal"
                    placeholder={v.latitudePh}
                    value={form.latitude}
                    onChange={(e) => update('latitude', e.target.value, ['longitude', 'mapsUrl'])}
                  />
                </Field>
                <Field id="longitude" label={v.longitude} error={errors.longitude}>
                  <Input
                    {...ctl('longitude')}
                    className={edge('longitude')}
                    inputMode="decimal"
                    placeholder={v.longitudePh}
                    value={form.longitude}
                    onChange={(e) => update('longitude', e.target.value, ['latitude', 'mapsUrl'])}
                  />
                </Field>
              </div>
              <p className="mt-1.5 text-xs text-neutral-500">{fill(v.latLngHint, { btn: v.mapsParse })}</p>
            </div>
            <Field id="pinCode" label={v.pinCode} error={errors.pinCode}>
              <Input
                {...ctl('pinCode')}
                className={edge('pinCode')}
                inputMode="numeric"
                maxLength={6}
                placeholder={v.pinCodePh}
                value={form.pinCode}
                onChange={(e) => update('pinCode', e.target.value.replace(/[^0-9]/g, ''))}
              />
            </Field>
          </>
        )}

        {step === 'contact' && (
          <>
            <Field id="phone" label={v.phone} hint={v.phoneHint} error={errors.phone}>
              <Input
                {...ctl('phone')}
                className={edge('phone')}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                maxLength={20}
                placeholder={v.phonePh}
                value={form.phone}
                onChange={(e) => update('phone', e.target.value)}
              />
            </Field>
            <Field id="whatsapp" label={v.whatsapp} hint={v.whatsappHint} error={errors.whatsapp}>
              <Input
                {...ctl('whatsapp')}
                className={edge('whatsapp')}
                type="tel"
                inputMode="tel"
                maxLength={20}
                placeholder={v.whatsappPh}
                value={form.whatsapp}
                onChange={(e) => update('whatsapp', e.target.value)}
              />
            </Field>
            <Field id="website" label={v.website} error={errors.website}>
              <Input
                {...ctl('website')}
                className={edge('website')}
                type="url"
                inputMode="url"
                placeholder={v.websitePh}
                value={form.website}
                onChange={(e) => update('website', e.target.value)}
              />
            </Field>
          </>
        )}

        {step === 'verify' && (
          <>
            <div>
              <h3 className="text-lg font-semibold">{v.verifTitle}</h3>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">{v.verifSub}</p>
            </div>
            <Field id="regType" label={v.regType}>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ['', v.regTypeNone],
                    ['udyam', 'Udyam'],
                    ['gstin', 'GSTIN'],
                    ['shop_act', 'Shop Act'],
                  ] as [RegType, string][]
                ).map(([code, label]) => (
                  <button
                    key={code || 'none'}
                    type="button"
                    aria-pressed={form.regType === code}
                    onClick={() => update('regType', code, ['regNumber', 'regDoc', 'consent'])}
                    className={`rounded-full border px-4 py-1.5 text-sm ${form.regType === code ? CHIP_ON : CHIP_OFF}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </Field>
            {form.regType && (
              <>
                <Field id="regNumber" label={v.regNumber} error={errors.regNumber}>
                  <Input
                    {...ctl('regNumber')}
                    className={edge('regNumber')}
                    maxLength={30}
                    placeholder={v.regNumberPh}
                    value={form.regNumber}
                    onChange={(e) => update('regNumber', e.target.value.toUpperCase().replace(/[^A-Z0-9/-]/g, ''))}
                  />
                </Field>
                <Field id="regDoc" label={v.regDoc} error={errors.regDoc}>
                  <input
                    id="in-regDoc"
                    type="file"
                    accept={DOC_TYPES.join(',')}
                    aria-invalid={errors.regDoc ? true : undefined}
                    onChange={(e) => update('regDoc', e.target.files?.[0] ?? null)}
                    className="block w-full text-sm text-neutral-600 file:mr-4 file:rounded-full file:border-0 file:bg-primary-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-primary-700 dark:text-neutral-300"
                  />
                </Field>
                <Field id="consent" label="" error={errors.consent}>
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      id="in-consent"
                      type="checkbox"
                      checked={form.consent}
                      aria-invalid={errors.consent ? true : undefined}
                      onChange={(e) => update('consent', e.target.checked)}
                      className={`mt-1 h-4 w-4 rounded-sm ${errors.consent ? 'border-red-500' : 'border-neutral-300'}`}
                    />
                    <span className="text-xs leading-5 text-neutral-600 dark:text-neutral-300">
                      {v.consentPlaceholder}
                    </span>
                  </label>
                </Field>
              </>
            )}
          </>
        )}

        {step === 'product' && (
          <>
            <div>
              <h3 className="text-lg font-semibold">{v.productTitle}</h3>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">{v.productSub}</p>
            </div>
            {productCats === null ? (
              <p className="text-sm text-neutral-500">{t.common.loading}</p>
            ) : productCats.length === 0 ? (
              <p className="text-sm text-neutral-500">{v.productNone}</p>
            ) : (
              <>
                <Field id="productCategoryId" label={v.productCategory} error={errors.productCategoryId}>
                  <div className="flex flex-wrap gap-2">
                    {productCats.map((pc) => (
                      <button
                        key={pc.id}
                        type="button"
                        aria-pressed={form.productCategoryId === pc.id}
                        onClick={() => {
                          // Attributes belong to a category: the old pick's values
                          // would be rejected as unknown keys.
                          const picked: number | '' = form.productCategoryId === pc.id ? '' : pc.id
                          const next: BusinessForm = { ...form, productCategoryId: picked, productAttributes: {} }
                          setForm(next)
                          setErrors((e) =>
                            without(
                              e,
                              Object.keys(e).filter((k) => k.startsWith('attr:'))
                            )
                          )
                          recheck(['productCategoryId', 'productName'], next)
                        }}
                        className={`rounded-full border px-4 py-1.5 text-sm ${form.productCategoryId === pc.id ? CHIP_ON : CHIP_OFF}`}
                      >
                        {pc.name}
                      </button>
                    ))}
                  </div>
                </Field>
                <Field id="productName" label={v.productName} error={errors.productName}>
                  <Input
                    {...ctl('productName')}
                    className={edge('productName')}
                    maxLength={150}
                    placeholder={v.productNamePh}
                    value={form.productName}
                    onChange={(e) => update('productName', e.target.value, ['productCategoryId'])}
                  />
                </Field>
                <div className="grid grid-cols-2 gap-4">
                  <Field id="productPrice" label={v.productPrice} error={errors.productPrice}>
                    <Input
                      {...ctl('productPrice')}
                      className={edge('productPrice')}
                      inputMode="decimal"
                      placeholder={v.productPricePh}
                      value={form.productPrice}
                      onChange={(e) => update('productPrice', e.target.value.replace(/[^0-9.]/g, ''))}
                    />
                  </Field>
                </div>
                <Field id="productDesc" label={v.productDesc} error={errors.productDesc}>
                  <Textarea
                    {...ctl('productDesc')}
                    className={edge('productDesc')}
                    rows={3}
                    placeholder={v.productDescPh}
                    value={form.productDesc}
                    onChange={(e) => update('productDesc', e.target.value)}
                  />
                </Field>
                <ProductAttributeFields
                  schema={schema}
                  values={form.productAttributes}
                  errors={attrErrors}
                  onChange={(key, value) => {
                    const next = { ...form, productAttributes: { ...form.productAttributes, [key]: value } }
                    setForm(next)
                    recheck([`attr:${key}`], next)
                  }}
                />
              </>
            )}
          </>
        )}

        {step === 'review' && (
          <dl className="divide-y divide-neutral-200 dark:divide-neutral-700">
            <ReviewRow
              label={v.reviewBusiness}
              value={form.name}
              onEdit={() => goTo(steps.indexOf('business'))}
              edit={v.edit}
            />
            <ReviewRow
              label={v.reviewCategories}
              value={form.categoryIds.map((id) => categoryNames.get(id) ?? `#${id}`).join(', ')}
              onEdit={() => goTo(steps.indexOf('business'))}
              edit={v.edit}
            />
            <ReviewRow
              label={v.reviewDescription}
              value={
                form.description.trim().length > 140
                  ? `${form.description.trim().slice(0, 140)}…`
                  : form.description.trim()
              }
              onEdit={() => goTo(steps.indexOf('business'))}
              edit={v.edit}
            />
            <ReviewRow
              label={v.reviewTagline}
              value={form.tagLine.trim()}
              onEdit={() => goTo(steps.indexOf('business'))}
              edit={v.edit}
            />
            <ReviewRow
              label={v.reviewPhotos}
              value={[form.image && v.bizImage, form.logo && v.bizLogo].filter(Boolean).join(', ')}
              onEdit={() => goTo(steps.indexOf('photos'))}
              edit={v.edit}
            />
            <ReviewRow
              label={v.town}
              value={townName}
              onEdit={() => goTo(steps.indexOf('location'))}
              edit={v.edit}
            />
            <ReviewRow
              label={v.reviewLocation}
              value={form.latitude && form.longitude ? `${form.latitude}, ${form.longitude}` : ''}
              onEdit={() => goTo(steps.indexOf('location'))}
              edit={v.edit}
            />
            <ReviewRow
              label={v.reviewPin}
              value={form.pinCode}
              onEdit={() => goTo(steps.indexOf('location'))}
              edit={v.edit}
            />
            <ReviewRow
              label={v.reviewContact}
              value={[form.phone, form.whatsapp, form.website]
                .map((s) => s.trim())
                .filter(Boolean)
                .join(' · ')}
              onEdit={() => goTo(steps.indexOf('contact'))}
              edit={v.edit}
            />
            <ReviewRow
              label={v.reviewVerification}
              value={form.regType ? `${form.regType.toUpperCase()} · ${form.regNumber}` : ''}
              onEdit={() => goTo(steps.indexOf('verify'))}
              edit={v.edit}
            />
            {mode === 'onboard' && (
              <ReviewRow
                label={v.reviewProduct}
                value={form.productName.trim()}
                onEdit={() => goTo(steps.indexOf('product'))}
                edit={v.edit}
              />
            )}
          </dl>
        )}
      </div>

      {(planLimit || formError || summary) && (
        <div className="mt-6">
          <Alert>
            {planLimit || formError || (summary && v[summary])}
            {planLimit && (
              <>
                {' '}
                <Link href="/vendor/plan" className="font-semibold underline">
                  {t.vendorDash.seePlans}
                </Link>
              </>
            )}
          </Alert>
        </div>
      )}

      <div className="mt-8 flex items-center justify-between">
        <ButtonSecondary type="button" disabled={index === 0 || busy} onClick={() => goTo(Math.max(0, index - 1))}>
          {v.back}
        </ButtonSecondary>
        {step !== 'review' ? (
          <ButtonPrimary type="button" onClick={next}>
            {v.next}
          </ButtonPrimary>
        ) : (
          <ButtonPrimary type="button" disabled={busy} onClick={send}>
            {busy ? v.submitting : v.submit}
          </ButtonPrimary>
        )}
      </div>
    </div>
  )
}

// ── small pieces ────────────────────────────────────────────────────────────

/** What the contact request still needs, for the fields the server asked for. */
function contactProblems(
  fields: string[] | null,
  email: string,
  mobile: string,
  v: Translations['vendor']
): FieldErrors {
  const found: FieldErrors = {}
  if (fields?.includes('email') && !/^\S+@\S+\.\S+$/.test(email.trim())) found.email = v.errEmail
  if (fields?.includes('mobile') && !/^\d{10}$/.test(mobile)) found.mobile = v.errMobile
  return found
}

/**
 * A labelled field with its problem underneath. The label is tied to the
 * control (`in-<id>`), and the wrapper (`field-<id>`) is what the form scrolls
 * to when it sends the vendor back to fix something.
 */
function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string
  label: string
  hint?: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div id={`field-${id}`} className="scroll-mt-24">
      {label && (
        <label htmlFor={`in-${id}`} className="mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-200">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p
          id={`err-${id}`}
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-red-600 dark:text-red-400"
        >
          <ExclamationCircleIcon className="mt-px h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : (
        hint && <p className="mt-1 text-xs text-neutral-500">{hint}</p>
      )}
    </div>
  )
}

function Alert({ children }: { children: React.ReactNode }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
    >
      <ExclamationCircleIcon className="mt-px h-5 w-5 shrink-0" aria-hidden="true" />
      <div>{children}</div>
    </div>
  )
}

function ReviewRow({ label, value, onEdit, edit }: { label: string; value: string; onEdit: () => void; edit: string }) {
  return (
    <div className="flex items-start justify-between gap-6 py-3 text-sm">
      <dt className="shrink-0 text-neutral-500">{label}</dt>
      <dd className="flex min-w-0 items-start gap-4 text-right">
        <span className="min-w-0 font-medium break-words text-neutral-800 dark:text-neutral-100">{value || '—'}</span>
        <button
          type="button"
          onClick={onEdit}
          className="shrink-0 text-primary-600 hover:underline dark:text-primary-400"
        >
          {edit}
        </button>
      </dd>
    </div>
  )
}

/** One image, picked and previewed. The type and size are checked as soon as it is chosen. */
function PhotoPicker({
  id,
  label,
  hint,
  file,
  error,
  wide = false,
  labels,
  onPick,
}: {
  id: string
  label: string
  hint: string
  file: File | null
  error?: string
  wide?: boolean
  labels: { choose: string; change: string; remove: string }
  onPick: (file: File | null) => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)

  useEffect(() => {
    if (!file) {
      setPreview(null)
      return
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <div className="flex items-center gap-4">
        <div
          className={`flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-dashed bg-neutral-50 dark:bg-neutral-800 ${
            wide ? 'h-28 w-44' : 'h-28 w-28'
          } ${error ? 'border-red-400' : 'border-neutral-300 dark:border-neutral-600'}`}
        >
          {preview && !error ? (
            // eslint-disable-next-line @next/next/no-img-element -- a local blob preview, not a remote image
            <img src={preview} alt="" className="h-full w-full object-cover" />
          ) : (
            <PhotoIcon className="h-8 w-8 text-neutral-400" aria-hidden="true" />
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
          <ButtonSecondary type="button" onClick={() => input.current?.click()}>
            {file ? labels.change : labels.choose}
          </ButtonSecondary>
          {file && (
            <>
              {/* Bounded by the column, not a fixed width: on a phone a 14rem
                  name ran off the edge of the screen. */}
              <span className="block max-w-full truncate text-xs text-neutral-500" title={file.name}>
                {file.name}
              </span>
              <button
                type="button"
                onClick={() => onPick(null)}
                className="text-sm text-red-600 hover:underline dark:text-red-400"
              >
                {labels.remove}
              </button>
            </>
          )}
        </div>
        <input
          ref={input}
          id={`in-${id}`}
          type="file"
          accept={IMAGE_TYPES.join(',')}
          aria-invalid={error ? true : undefined}
          className="sr-only"
          onChange={(e) => {
            onPick(e.target.files?.[0] ?? null)
            // Picking the same file again after removing it must still fire.
            e.target.value = ''
          }}
        />
      </div>
    </Field>
  )
}
