'use client'

import { ProductAttributeSpec } from '@/lib/api'
import Input from '@/shared/Input'
import Textarea from '@/shared/Textarea'
import { ExclamationCircleIcon } from '@heroicons/react/24/outline'
import React from 'react'

/** The red edge a control with a problem gets — the same as the business form's. */
const ERR = 'border-red-400 focus:border-red-500 focus:ring-red-200/60 dark:border-red-500/80'

function Field({
  label,
  hint,
  error,
  anchor,
  group = false,
  children,
}: {
  label: string
  hint?: string
  error?: string
  anchor?: string
  /**
   * A row of choices rather than one control. Not wrapped in a <label>: a
   * click on a label's text is passed to the first control inside it, so
   * clicking "Items included" ticked whichever choice came first.
   */
  group?: boolean
  children: React.ReactNode
}) {
  const Wrapper = group ? 'div' : 'label'
  return (
    <Wrapper className="block scroll-mt-24" id={anchor} role={group ? 'group' : undefined}>
      <span className="text-sm font-medium text-neutral-800 dark:text-neutral-200">{label}</span>
      <div className="mt-1.5">{children}</div>
      {/* The problem, under the field it belongs to, in place of the hint. */}
      {error ? (
        <span
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-red-600 dark:text-red-400"
        >
          <ExclamationCircleIcon className="mt-px h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </span>
      ) : (
        hint && <span className="mt-1 block text-xs text-neutral-500">{hint}</span>
      )}
    </Wrapper>
  )
}

/**
 * Renders one input per entry of a product category's attribute_schema.
 *
 * The backend validates submitted attributes against this schema and rejects
 * unknown keys, so the form is generated from it rather than hard-coded — every
 * category brings its own set, and twelve of them have required attributes.
 */
export default function ProductAttributeFields({
  schema,
  values,
  onChange,
  errors,
}: {
  schema: Record<string, ProductAttributeSpec> | null
  values: Record<string, string | string[] | boolean>
  onChange: (key: string, value: string | string[] | boolean) => void
  /** Problems by attribute key, shown under each field. Anchored `field-attr:<key>`. */
  errors?: Partial<Record<string, string>>
}) {
  if (!schema || Object.keys(schema).length === 0) return null

  return (
    <>
      {Object.entries(schema).map(([key, spec]) => {
        const value = values[key]
        const label = spec.required ? `${spec.label} *` : spec.label
        const error = errors?.[key]
        const invalid = error ? true : undefined

        if (spec.type === 'bool') {
          return (
            <label key={key} className="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300">
              <input type="checkbox" checked={value === true} onChange={(e) => onChange(key, e.target.checked)} />
              {spec.label}
            </label>
          )
        }

        if (spec.type === 'enum') {
          return (
            <Field key={key} label={label} error={error} anchor={`field-attr:${key}`}>
              <select
                aria-invalid={invalid}
                value={typeof value === 'string' ? value : ''}
                onChange={(e) => onChange(key, e.target.value)}
                // Matches Input. color-scheme matters: the dropdown list is drawn
                // by the OS, so without it a light page shows a dark list on a
                // machine set to dark mode.
                className={`block h-11 w-full rounded-2xl border-neutral-200 bg-white px-4 text-sm font-normal text-neutral-900 [color-scheme:light] focus:border-primary-300 focus:ring-3 focus:ring-primary-200/50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white dark:[color-scheme:dark] dark:focus:ring-primary-600/25 ${error ? ERR : ''}`}
              >
                <option value="">—</option>
                {(spec.options ?? []).map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </Field>
          )
        }

        if (spec.type === 'multi') {
          const picked = Array.isArray(value) ? value : []
          return (
            <Field key={key} label={label} error={error} anchor={`field-attr:${key}`} group>
              <div className="flex flex-wrap gap-2">
                {(spec.options ?? []).map((opt) => {
                  const on = picked.includes(opt)
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => onChange(key, on ? picked.filter((o) => o !== opt) : [...picked, opt])}
                      className={`rounded-full border px-3 py-1 text-sm ${
                        on
                          ? 'border-primary-600 bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                          : 'border-neutral-200 text-neutral-600 hover:border-neutral-400 dark:border-neutral-700 dark:text-neutral-300'
                      }`}
                    >
                      {opt}
                    </button>
                  )
                })}
              </div>
            </Field>
          )
        }

        const hint = [
          spec.min !== undefined ? `min ${spec.min}` : null,
          spec.max !== undefined ? `max ${spec.max}` : null,
        ]
          .filter(Boolean)
          .join(' · ')

        if (spec.type === 'text') {
          return (
            <Field key={key} label={label} error={error} anchor={`field-attr:${key}`} hint={hint || undefined}>
              <Textarea
                rows={3}
                aria-invalid={invalid}
                className={error ? ERR : ''}
                value={typeof value === 'string' ? value : ''}
                onChange={(e) => onChange(key, e.target.value)}
              />
            </Field>
          )
        }

        const numeric = spec.type === 'int' || spec.type === 'decimal'
        return (
          <Field key={key} label={label} error={error} anchor={`field-attr:${key}`} hint={hint || undefined}>
            <Input
              aria-invalid={invalid}
              className={error ? ERR : ''}
              type={spec.type === 'date' ? 'date' : spec.type === 'time' ? 'time' : 'text'}
              inputMode={numeric ? (spec.type === 'int' ? 'numeric' : 'decimal') : undefined}
              value={typeof value === 'string' ? value : ''}
              onChange={(e) =>
                onChange(
                  key,
                  spec.type === 'int'
                    ? e.target.value.replace(/[^0-9]/g, '')
                    : spec.type === 'decimal'
                      ? e.target.value.replace(/[^0-9.]/g, '')
                      : e.target.value
                )
              }
            />
          </Field>
        )
      })}
    </>
  )
}

