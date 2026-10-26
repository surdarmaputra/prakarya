/** "Ketebalan dari tautan": the link's `t` overrides the Stock thickness until cleared. */
import { RotateCcw } from 'lucide-react'

type ThicknessFromLinkProps = { t: number; onClear: () => void }

export function ThicknessFromLink({ t, onClear }: ThicknessFromLinkProps) {
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-kraft-50 px-3 py-2 text-sm text-ink-soft">
      <span>{`Ketebalan dari tautan: ${t} mm`}</span>
      <button type="button" onClick={onClear} className="btn btn-secondary">
        <RotateCcw size={16} />
        Pakai kardusku
      </button>
    </div>
  )
}
