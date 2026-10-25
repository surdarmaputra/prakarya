import * as Popover from '@radix-ui/react-popover'
import { useState } from 'react'
import type { ButtonHTMLAttributes, FormEvent } from 'react'
import { Drawer } from 'vaul'
import type { Stock } from '~/fit/types'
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
      <label htmlFor={id} className="block text-xs text-neutral-600">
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
        className="mt-1 w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm text-neutral-900"
      />
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-xs text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  )
}

function Trigger(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      type="button"
      className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-900 hover:bg-neutral-100"
    >
      Kardus saya
    </button>
  )
}

export function StockForm() {
  const stock = useStock((state) => state.stock)
  const setStock = useStock((state) => state.setStock)
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<Draft>(() => toDraft(stock))
  const [errors, setErrors] = useState<StockErrors>({})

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
    const result = validateStock(fromDraft(draft))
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
        <legend className="text-sm font-medium text-neutral-900">Kardus terkecil</legend>
        <div className="mt-2 flex items-start gap-2">
          <NumberField
            id="stock-min-w"
            label="Lebar (mm)"
            value={draft.minW}
            error={errors.minW}
            onChange={change('minW')}
          />
          <span aria-hidden className="mt-6 text-sm text-neutral-500">
            ×
          </span>
          <NumberField
            id="stock-min-h"
            label="Tinggi (mm)"
            value={draft.minH}
            error={errors.minH}
            onChange={change('minH')}
          />
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-medium text-neutral-900">Kardus terbesar</legend>
        <div className="mt-2 flex items-start gap-2">
          <NumberField
            id="stock-max-w"
            label="Lebar (mm)"
            value={draft.maxW}
            error={errors.maxW}
            onChange={change('maxW')}
          />
          <span aria-hidden className="mt-6 text-sm text-neutral-500">
            ×
          </span>
          <NumberField
            id="stock-max-h"
            label="Tinggi (mm)"
            value={draft.maxH}
            error={errors.maxH}
            onChange={change('maxH')}
          />
        </div>
      </fieldset>

      <NumberField
        id="stock-thickness"
        label="Tebal (mm)"
        value={draft.thickness}
        error={errors.thickness}
        onChange={change('thickness')}
        min={2}
        max={15}
      />

      <button
        type="submit"
        className="w-full rounded-md bg-neutral-900 px-3 py-2 text-sm font-medium text-white hover:bg-neutral-700"
      >
        Simpan
      </button>
    </form>
  )

  if (isDesktop) {
    return (
      <Popover.Root open={open} onOpenChange={handleOpenChange}>
        <Popover.Trigger asChild>
          <Trigger />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            sideOffset={8}
            align="end"
            collisionPadding={8}
            className="z-50 w-80 rounded-xl border border-neutral-200 bg-white p-4 shadow-xl"
          >
            {form}
            <Popover.Arrow width={12} height={6} className="fill-white" />
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    )
  }

  return (
    <Drawer.Root open={open} onOpenChange={handleOpenChange}>
      <Drawer.Trigger asChild>
        <Trigger />
      </Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-40 bg-black/40" />
        <Drawer.Content className="fixed inset-x-0 bottom-0 z-50 max-h-[90dvh] overflow-y-auto rounded-t-2xl bg-white p-4 pb-8">
          <div aria-hidden className="mx-auto mb-3 h-1 w-10 rounded-full bg-neutral-300" />
          <Drawer.Title className="text-base font-semibold text-neutral-900">Kardus saya</Drawer.Title>
          <Drawer.Description className="mt-1 text-sm text-neutral-600">
            Ukuran kardus yang Anda punya.
          </Drawer.Description>
          <div className="mt-4">{form}</div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
