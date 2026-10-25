/** "Ketebalan dari tautan": the link's `t` overrides the Stock thickness until cleared. */

type ThicknessFromLinkProps = { t: number; onClear: () => void }

export function ThicknessFromLink({ t, onClear }: ThicknessFromLinkProps) {
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-neutral-100 px-3 py-2 text-sm text-neutral-700">
      <span>{`Ketebalan dari tautan: ${t} mm`}</span>
      <button
        type="button"
        onClick={onClear}
        className="min-h-11 rounded-md border border-neutral-300 bg-white px-3 font-medium text-neutral-900"
      >
        Pakai kardusku
      </button>
    </div>
  )
}
