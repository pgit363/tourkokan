/**
 * The business form's rules, in one place for both of its homes: first-time
 * registration (/vendor/register → vendorOnboard) and adding another business
 * from the dashboard (/vendor/businesses/new → addSite).
 *
 * Every rule here mirrors one the backend enforces (SiteController::submitSite,
 * VendorOnboardController::store), so a form that passes these is a form the
 * server accepts. They used to be checked only by the server, on the final
 * Submit, and every error came back as one line on the review step.
 */

import type { Translations } from '@/i18n/translations'
import type { ProductAttributeSpec } from '@/lib/api'

type V = Translations['vendor']

export type RegType = '' | 'udyam' | 'gstin' | 'shop_act'
export type AttrValue = string | string[] | boolean
export type AttrSchema = Record<string, ProductAttributeSpec> | null | undefined

export interface BusinessForm {
  name: string
  description: string
  tagLine: string
  categoryIds: number[]
  /** The town it is in (a /v2/towns id) — sent as parent_id. */
  townId: number | ''
  mapsUrl: string
  latitude: string
  longitude: string
  pinCode: string
  phone: string
  whatsapp: string
  website: string
  image: File | null
  logo: File | null
  regType: RegType
  regNumber: string
  regDoc: File | null
  consent: boolean
  productCategoryId: number | ''
  productName: string
  productPrice: string
  productDesc: string
  /** Values for the chosen product category's attribute_schema, keyed by attribute name. */
  productAttributes: Record<string, AttrValue>
}

export const EMPTY_BUSINESS_FORM: BusinessForm = {
  name: '',
  description: '',
  tagLine: '',
  categoryIds: [],
  townId: '',
  mapsUrl: '',
  latitude: '',
  longitude: '',
  pinCode: '',
  phone: '',
  whatsapp: '',
  website: '',
  image: null,
  logo: null,
  regType: '',
  regNumber: '',
  regDoc: null,
  consent: false,
  productCategoryId: '',
  productName: '',
  productPrice: '',
  productDesc: '',
  productAttributes: {},
}

export type StepKey = 'business' | 'photos' | 'location' | 'contact' | 'verify' | 'product' | 'review'

/** Field → message. Attributes are keyed `attr:<name>`; `_form` is an error no field owns. */
export type FieldErrors = Partial<Record<string, string>>

const STEP_FIELDS: Record<Exclude<StepKey, 'review'>, string[]> = {
  business: ['name', 'description', 'tagLine', 'categoryIds'],
  photos: ['image', 'logo'],
  location: ['townId', 'mapsUrl', 'latitude', 'longitude', 'pinCode'],
  contact: ['phone', 'whatsapp', 'website'],
  verify: ['regNumber', 'regDoc', 'consent'],
  product: ['productCategoryId', 'productName', 'productPrice', 'productDesc'],
}

/** The step a field lives on — where an error sends the vendor back to. */
export const stepOf = (field: string): StepKey | null => {
  if (field.startsWith('attr:')) return 'product'
  const hit = Object.entries(STEP_FIELDS).find(([, fields]) => fields.includes(field))
  return hit ? (hit[0] as StepKey) : null
}

export const fieldsOf = (step: StepKey, schema: AttrSchema): string[] => {
  if (step === 'review') return []
  const base = STEP_FIELDS[step]
  return step === 'product' ? [...base, ...Object.keys(schema ?? {}).map((k) => `attr:${k}`)] : base
}

export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const DOC_TYPES = [...IMAGE_TYPES, 'application/pdf']
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024
export const MAX_DOC_BYTES = 4 * 1024 * 1024

/** "{n}"-style placeholders, as the rest of the site's copy uses them. */
export const fill = (text: string, vars: Record<string, string | number>) =>
  Object.entries(vars).reduce((acc, [k, val]) => acc.split(`{${k}}`).join(String(val)), text)

const fileSize = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.ceil(bytes / 1024)} KB`

const fileError = (file: File | null, types: string[], max: number, typeMsg: string, sizeMsg: string) => {
  if (!file) return ''
  if (file.type && !types.includes(file.type)) return typeMsg
  if (file.size > max) return fill(sizeMsg, { size: fileSize(file.size) })
  return ''
}

// The backend allows digits, +, - and spaces, up to 20 characters. It sets no
// minimum, but a number a customer cannot dial is no use to the vendor.
const PHONE_CHARS = /^[0-9+\-\s]+$/
const digitCount = (s: string) => s.replace(/\D/g, '').length

const isWebUrl = (s: string) => {
  try {
    const url = new URL(s)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

/** True once the vendor has started on the optional first listing. */
export const wantsProduct = (form: BusinessForm) => !!(form.productName.trim() || form.productCategoryId)

/** One field's problem, or '' when it is fine. */
export function validateField(field: string, form: BusinessForm, v: V, schema?: AttrSchema): string {
  switch (field) {
    case 'name': {
      const n = form.name.trim().length
      if (n < 2) return v.errName
      return n > 100 ? v.errNameLong : ''
    }
    case 'description': {
      const n = form.description.trim().length
      return n < 20 ? fill(v.errDesc, { n }) : ''
    }
    case 'tagLine':
      return form.tagLine.trim().length > 100 ? v.errTagline : ''
    case 'categoryIds':
      return form.categoryIds.length ? '' : v.errCategories
    case 'image':
    case 'logo':
      return fileError(form[field], IMAGE_TYPES, MAX_IMAGE_BYTES, v.errImageType, v.errImageSize)
    case 'townId':
      return form.townId ? '' : v.errTown
    case 'mapsUrl':
      // No location at all is one problem, said once, under the link — the
      // usual way to give one. Under the latitude it was squeezed into half
      // the width on a phone.
      return !form.latitude.trim() && !form.longitude.trim() ? v.errLocation : ''
    case 'latitude': {
      if (!form.latitude.trim() && !form.longitude.trim()) return ''
      const x = Number(form.latitude)
      return form.latitude.trim() && Number.isFinite(x) && x >= -90 && x <= 90 ? '' : v.errLatitude
    }
    case 'longitude': {
      if (!form.latitude.trim() && !form.longitude.trim()) return ''
      const x = Number(form.longitude)
      return form.longitude.trim() && Number.isFinite(x) && x >= -180 && x <= 180 ? '' : v.errLongitude
    }
    case 'pinCode':
      return form.pinCode && !/^\d{6}$/.test(form.pinCode) ? v.errPin : ''
    case 'phone':
    case 'whatsapp': {
      const s = form[field].trim()
      if (!s) return ''
      const n = digitCount(s)
      return PHONE_CHARS.test(s) && s.length <= 20 && n >= 10 && n <= 15 ? '' : v.errPhone
    }
    case 'website': {
      const s = form.website.trim()
      return !s || isWebUrl(s) ? '' : v.errWebsite
    }
    case 'regNumber':
      if (!form.regType) return ''
      if (!form.regNumber.trim()) return fill(v.errRegNumber, { skip: v.regTypeNone })
      // The server's own rule; the field strips anything else as it is typed,
      // so this only catches a pasted-in value.
      return /^[A-Za-z0-9/-]+$/.test(form.regNumber.trim()) ? '' : v.errRegNumberFormat
    case 'regDoc':
      return form.regType ? fileError(form.regDoc, DOC_TYPES, MAX_DOC_BYTES, v.errDocType, v.errDocSize) : ''
    case 'consent':
      return form.regType && !form.consent ? v.consentRequired : ''
    case 'productCategoryId':
      return wantsProduct(form) && !form.productCategoryId ? v.errProductCategory : ''
    case 'productName':
      return wantsProduct(form) && form.productName.trim().length < 2 ? v.errProductName : ''
    case 'productPrice': {
      const s = form.productPrice.trim()
      return s && !(Number.isFinite(Number(s)) && Number(s) >= 0) ? v.errProductPrice : ''
    }
  }

  if (field.startsWith('attr:')) {
    const key = field.slice(5)
    const spec = schema?.[key]
    if (!spec?.required || !wantsProduct(form)) return ''
    const value = form.productAttributes[key]
    const empty =
      spec.type === 'bool'
        ? false // an unchecked box is a valid "false"
        : spec.type === 'multi'
          ? !Array.isArray(value) || value.length === 0
          : typeof value !== 'string' || !value.trim()
    return empty ? fill(v.errAttribute, { label: spec.label }) : ''
  }

  return ''
}

/** Every problem on one step. */
export function validateStep(step: StepKey, form: BusinessForm, v: V, schema?: AttrSchema): FieldErrors {
  const out: FieldErrors = {}
  for (const field of fieldsOf(step, schema)) {
    const message = validateField(field, form, v, schema)
    if (message) out[field] = message
  }
  return out
}

/** The server's key for each field, read the other way to place its errors. */
const SERVER_FIELD: Record<string, string> = {
  name: 'name',
  description: 'description',
  tag_line: 'tagLine',
  categories: 'categoryIds',
  parent_id: 'townId',
  domain_name: 'website',
  phone: 'phone',
  whatsapp: 'whatsapp',
  image: 'image',
  logo: 'logo',
  latitude: 'latitude',
  longitude: 'longitude',
  pin_code: 'pinCode',
  reg_type: 'regNumber',
  reg_number: 'regNumber',
  reg_doc: 'regDoc',
  consent: 'consent',
  product: 'productName',
  'product.name': 'productName',
  'product.product_category_id': 'productCategoryId',
  'product.base_price': 'productPrice',
  'product.description': 'productDesc',
}

/**
 * The server's validation bag (`{ field: [messages] }`), placed on the fields
 * that show them — first message each. Keys no field owns go to `_form`.
 */
export function serverFieldErrors(raw: unknown): FieldErrors {
  if (!raw || typeof raw !== 'object') return {}
  const out: FieldErrors = {}
  for (const [key, messages] of Object.entries(raw as Record<string, unknown>)) {
    const first = Array.isArray(messages)
      ? messages.find((m): m is string => typeof m === 'string' && m.trim().length > 0)
      : typeof messages === 'string'
        ? messages
        : undefined
    if (!first) continue
    const field = key.startsWith('categories.')
      ? 'categoryIds'
      : key.startsWith('product.attributes.')
        ? `attr:${key.split('.')[2]}`
        : (SERVER_FIELD[key] ?? '_form')
    if (!out[field]) out[field] = first
  }
  return out
}

/** The multipart body both endpoints read. The product part is registration-only. */
export function buildFormData(form: BusinessForm, opts: { includeProduct: boolean; schema?: AttrSchema }): FormData {
  const fd = new FormData()
  fd.append('name', form.name.trim())
  fd.append('description', form.description.trim())
  fd.append('latitude', form.latitude.trim())
  fd.append('longitude', form.longitude.trim())
  if (form.townId) fd.append('parent_id', String(form.townId))
  if (form.tagLine.trim()) fd.append('tag_line', form.tagLine.trim())
  if (form.pinCode.trim()) fd.append('pin_code', form.pinCode.trim())
  if (form.phone.trim()) fd.append('phone', form.phone.trim())
  if (form.whatsapp.trim()) fd.append('whatsapp', form.whatsapp.trim())
  if (form.website.trim()) fd.append('domain_name', form.website.trim())
  form.categoryIds.forEach((id) => fd.append('categories[]', String(id)))
  if (form.image) fd.append('image', form.image)
  if (form.logo) fd.append('logo', form.logo)

  if (form.regType && form.regNumber.trim()) {
    fd.append('reg_type', form.regType)
    fd.append('reg_number', form.regNumber.trim())
    fd.append('consent', '1')
    if (form.regDoc) fd.append('reg_doc', form.regDoc)
  }

  if (opts.includeProduct && form.productName.trim() && form.productCategoryId) {
    fd.append('product[name]', form.productName.trim())
    fd.append('product[product_category_id]', String(form.productCategoryId))
    if (form.productPrice.trim()) fd.append('product[base_price]', form.productPrice.trim())
    if (form.productDesc.trim()) fd.append('product[description]', form.productDesc.trim())

    // Only what the category's schema declares — the backend rejects unknown
    // keys — and blanks skipped so an empty optional attribute does not fail
    // its type rule.
    for (const [key, spec] of Object.entries(opts.schema ?? {})) {
      const value = form.productAttributes[key]
      if (spec.type === 'bool') {
        fd.append(`product[attributes][${key}]`, value ? '1' : '0')
      } else if (spec.type === 'multi') {
        const picked = Array.isArray(value) ? value : []
        // An empty required multi is still sent, as an empty array, or it
        // looks absent rather than empty.
        if (picked.length === 0) {
          if (spec.required) fd.append(`product[attributes][${key}][]`, '')
        } else {
          picked.forEach((item) => fd.append(`product[attributes][${key}][]`, item))
        }
      } else if (typeof value === 'string' && value.trim()) {
        fd.append(`product[attributes][${key}]`, value.trim())
      }
    }
  }

  return fd
}
