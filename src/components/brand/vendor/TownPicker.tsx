'use client'

import type { Town } from '@/lib/api'
import { Combobox, ComboboxButton, ComboboxInput, ComboboxOption, ComboboxOptions } from '@headlessui/react'
import { CheckIcon, ChevronUpDownIcon } from '@heroicons/react/20/solid'
import { useEffect, useMemo, useRef, useState } from 'react'

type Lang = 'en' | 'mr'

const nameOf = (town: Town, lang: Lang) => (lang === 'mr' && town.mr_name ? town.mr_name : town.name)
const areaOf = (town: Town, lang: Lang) => (lang === 'mr' && town.mr_area ? town.mr_area : (town.area ?? ''))

/**
 * The town or village a business is in, searched by name in either language.
 *
 * Some 770 towns, so the list is virtual and filtered as the vendor types; a
 * village shows the taluka it is in. Built on Headless UI directly rather than
 * shared/combobox so the input takes the form's own id, ARIA and look.
 */
export default function TownPicker({
  towns,
  value,
  onChange,
  lang,
  placeholder,
  loadingText,
  noneText,
  className = '',
  inputProps,
}: {
  /** null while loading */
  towns: Town[] | null
  value: number | ''
  onChange: (id: number | '') => void
  lang: Lang
  placeholder: string
  loadingText: string
  /** "No town matches “{q}”" — `{q}` is replaced. */
  noneText: string
  className?: string
  inputProps: {
    id: string
    'aria-invalid'?: boolean
    'aria-describedby'?: string
    onBlur: () => void
  }
}) {
  const [query, setQuery] = useState('')
  const selected = useMemo(() => towns?.find((t) => t.id === value) ?? null, [towns, value])

  // Headless UI sets the input's aria-describedby itself (from its own
  // <Description>s), over the one passed in, so the field's error would not be
  // read out with it. Set on the element instead; React leaves it alone, since
  // as far as React knows the prop never changes.
  const inputRef = useRef<HTMLInputElement>(null)
  const { 'aria-describedby': describedBy, ...restInputProps } = inputProps
  useEffect(() => {
    const input = inputRef.current
    if (!input) return
    if (describedBy) input.setAttribute('aria-describedby', describedBy)
    else input.removeAttribute('aria-describedby')
  }, [describedBy])

  // Names that start with what was typed first, then the rest that contain it.
  const filtered = useMemo(() => {
    const all = towns ?? []
    const q = query.trim().toLowerCase()
    if (!q) return all
    const starts: Town[] = []
    const contains: Town[] = []
    for (const town of all) {
      const names = [town.name, town.mr_name ?? ''].map((n) => n.toLowerCase())
      if (names.some((n) => n.startsWith(q))) starts.push(town)
      else if (names.some((n) => n.includes(q)) || (town.area ?? '').toLowerCase().startsWith(q)) contains.push(town)
    }
    return [...starts, ...contains]
  }, [towns, query])

  return (
    <div>
      <Combobox
        value={selected}
        by="id"
        onChange={(town: Town | null) => onChange(town ? town.id : '')}
        onClose={() => setQuery('')}
        virtual={{ options: filtered }}
        immediate
        disabled={towns === null}
      >
        <div className="relative">
          <ComboboxInput
            {...restInputProps}
            ref={inputRef}
            autoComplete="off"
            className={`block h-11 w-full rounded-2xl border-neutral-200 bg-white py-3 pr-10 pl-4 font-normal focus:border-primary-300 focus:ring-3 focus:ring-primary-200/50 disabled:opacity-60 sm:text-sm dark:border-neutral-700 dark:bg-neutral-900 dark:focus:ring-primary-600/25 ${className}`}
            placeholder={towns === null ? loadingText : placeholder}
            displayValue={(town: Town | null) => (town ? nameOf(town, lang) : '')}
            onChange={(e) => setQuery(e.target.value)}
          />
          <ComboboxButton className="absolute inset-y-0 right-0 flex items-center px-3 text-neutral-400">
            <ChevronUpDownIcon className="h-5 w-5" aria-hidden="true" />
          </ComboboxButton>
        </div>
        <ComboboxOptions
          anchor="bottom start"
          className="z-50 max-h-72 w-(--input-width) overflow-y-auto rounded-2xl border border-neutral-200 bg-white p-1 shadow-lg [--anchor-gap:--spacing(1.5)] empty:invisible dark:border-neutral-700 dark:bg-neutral-900"
        >
          {({ option: town }: { option: Town }) => (
            <ComboboxOption
              value={town}
              className="group flex w-full cursor-default items-center gap-2 rounded-xl px-3 py-2 text-sm text-neutral-800 data-focus:bg-primary-50 dark:text-neutral-100 dark:data-focus:bg-neutral-800"
            >
              <CheckIcon
                className="invisible h-4 w-4 shrink-0 text-primary-600 group-data-selected:visible"
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1 truncate">{nameOf(town, lang)}</span>
              {areaOf(town, lang) && <span className="shrink-0 text-xs text-neutral-500">{areaOf(town, lang)}</span>}
            </ComboboxOption>
          )}
        </ComboboxOptions>
      </Combobox>
      {query.trim() && towns && filtered.length === 0 && (
        <p className="mt-1.5 text-xs text-neutral-500">{noneText.replace('{q}', query.trim())}</p>
      )}
    </div>
  )
}
