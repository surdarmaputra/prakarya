import * as Popover from '@radix-ui/react-popover'
import { Check, Package } from 'lucide-react'
import { useState } from 'react'
import type { ButtonHTMLAttributes, FormEvent } from 'react'
import { Drawer } from 'vaul'
import type { Stock } from '~/fit/types'
import { stockMessages } from '~/i18n/messages/stock'
import { useLocale } from '~/i18n/useLocale'
import { useMediaQuery } from '~/lib/useMediaQuery'
import { useStock } from '~/stock/store'
import { validateStock } from '~/stock/validate'
import type { StockErrors, StockField } from '~/stock/validate'

type Draft = Record<StockField, string>

function toDraft(stock: Stock): Draft {
  return {
    minW: String(stock.minSheet[0]),
    minH: String(stock.minSheet[1]),
    maxW: String(stock.maxSheet[0]),
    maxH: String(stock.maxSheet[1]),
    thickness: String(stock.thickness),
  }
}

/** Empty or decimal input becomes NaN/0/5.5, which `validateStock` rejects. */
function fromDraft(draft: Draft): Stock {
  return {
    minSheet: [Number(draft.minW), Number(draft.minH)],
    maxSheet: [Number(draft.maxW), Number(draft.maxH)],
    thickness: Number(draft.thickness),
  }
}

type NumberFieldProps = {
  id: string
  label: string
  value: string
  error?: string
  onChange: (value: string) => void
  min?: number
  max?: number
}

function NumberField({ id, label, value, error, onChange, min, max }: NumberFieldProps) {
  return (
    <div className="min-w-0 flex-1">
      <label htmlFor={id} className="block text-xs text-ink-soft">
        {label}
      </label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        step={1}
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="mt-1 w-full rounded-lg border border-line bg-card px-2 py-1.5 text-sm text-ink focus-visible:outline-2 focus-visible:outline-brand-500"
      />
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-xs text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  )
}

function Trigger({ label, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button {...props} type="button" className="btn btn-secondary">
      <Package size={16} />
      {label}
    </button>
  )
}

export function StockForm() {
  const locale = useLocale()
  const m = stockMessages[locale]
  const stock = useStock((state) => state.stock)
  const setStock = useStock((state) => state.setStock)
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<Draft>(() => toDraft(stock))
  const [errors, setErrors] = useState<StockErrors>({})
  const [errorsLocale, setErrorsLocale] = useState(locale)

  // Error messages are sentences in the locale that produced them; a language switch drops them.
  if (errorsLocale !== locale) {
    setErrorsLocale(locale)
    setErrors({})
  }

  const handleOpenChange = (next: boolean) => {
    if (next) {
      setDraft(toDraft(stock))
      setErrors({})
    }
    setOpen(next)
  }

  const change = (field: StockField) => (value: string) => {
    setDraft((current) => ({ ...current, [field]: value }))
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const result = validateStock(fromDraft(draft), locale)
    if (!result.ok) {
      setErrors(result.errors)
      return
    }
    setStock(result.stock)
    setErrors({})
    setOpen(false)
  }

  const form = (
    <form onSubmit={submit} noValidate className="space-y-4">
      <fieldset>
        <legend className="text-sm font-medium text-ink">{m.smallest}</legend>
        <div className="mt-2 flex items-start gap-2">
          <NumberField
            id="stock-min-w"
            label={m.width}
            value={draft.minW}
            error={errors.minW}
            onChange={change('minW')}
          />
          <span aria-hidden className="mt-6 text-sm text-ink-soft">
            ×
          </span>
          <NumberField
            id="stock-min-h"
            label={m.height}
            value={draft.minH}
            error={errors.minH}
            onChange={change('minH')}
          />
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-medium text-ink">{m.largest}</legend>
        <div className="mt-2 flex items-start gap-2">
          <NumberField
            id="stock-max-w"
            label={m.width}
            value={draft.maxW}
            error={errors.maxW}
            onChange={change('maxW')}
          />
          <span aria-hidden className="mt-6 text-sm text-ink-soft">
            ×
          </span>
          <NumberField
            id="stock-max-h"
            label={m.height}
            value={draft.maxH}
            error={errors.maxH}
            onChange={change('maxH')}
          />
        </div>
      </fieldset>

      <NumberField
        id="stock-thickness"
        label={m.thickness}
        value={draft.thickness}
        error={errors.thickness}
        onChange={change('thickness')}
        min={2}
        max={15}
      />

      <button type="submit" className="btn btn-primary w-full">
        <Check size={16} />
        {m.save}
      </button>
    </form>
  )

  if (isDesktop) {
    return (
      <Popover.Root open={open} onOpenChange={handleOpenChange}>
        <Popover.Trigger asChild>
          <Trigger label={m.title} />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            sideOffset={8}
            align="end"
            collisionPadding={8}
            className="z-50 w-80 origin-[var(--radix-popover-content-transform-origin)] rounded-2xl border border-line bg-card p-4 shadow-pop data-[state=open]:animate-pop-in data-[state=closed]:animate-pop-out"
          >
            {form}
            <Popover.Arrow width={12} height={6} className="fill-card" />
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    )
  }

  return (
    <Drawer.Root open={open} onOpenChange={handleOpenChange}>
      <Drawer.Trigger asChild>
        <Trigger label={m.title} />
      </Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Overlay className="overlay" />
        <Drawer.Content className="sheet max-h-[90dvh] overflow-y-auto">
          <div aria-hidden className="grab-bar mb-3" />
          <Drawer.Title className="text-base font-semibold text-ink">{m.title}</Drawer.Title>
          <Drawer.Description className="mt-1 text-sm text-ink-soft">
            {m.description}
          </Drawer.Description>
          <div className="mt-4">{form}</div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
