/** "Thickness from link": the link's `t` overrides the Stock thickness until cleared. */
import { RotateCcw } from 'lucide-react'
import { ideaMessages } from '~/i18n/messages/idea'
import { useLocale } from '~/i18n/useLocale'

type ThicknessFromLinkProps = { t: number; onClear: () => void }

export function ThicknessFromLink({ t, onClear }: ThicknessFromLinkProps) {
  const m = ideaMessages[useLocale()]
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-kraft-50 px-3 py-2 text-sm text-ink-soft">
      <span>{m.thicknessFromLink(t)}</span>
      <button type="button" onClick={onClear} className="btn btn-secondary">
        <RotateCcw size={16} />
        {m.useMyCardboard}
      </button>
    </div>
  )
}
