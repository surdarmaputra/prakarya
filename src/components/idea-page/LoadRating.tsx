import { CircleAlert, Weight } from 'lucide-react'
import { useMemo } from 'react'
import type { Idea, LoadRating as LoadRatingValue, ParamValues } from '~/ideas/types'
import { useLocale } from '~/i18n/useLocale'
import { formatKg } from '~/lib/format'
import { belowTargetLine, checkLines } from './loadRatingLines'

type LoadRatingProps = { idea: Idea; params: ParamValues; rating: LoadRatingValue; t: number }

/**
 * The rating, its load case, a below-target warning and every check that produces it.
 * The list follows the Params and thickness of the same Fit, like the Fit badge; `<details>`
 * keeps it closed without JS and the prerendered HTML carries it.
 */
export function LoadRating({ idea, params, rating, t }: LoadRatingProps) {
  const locale = useLocale()
  const lines = useMemo(
    () => checkLines(rating, idea.parts(params, t), idea.joints, locale),
    [idea, params, rating, t, locale],
  )
  const below = belowTargetLine(rating.kg, idea.targetKg)

  return (
    <div className="mt-4 text-sm text-ink-soft">
      <p className="flex items-center gap-1.5">
        <Weight size={16} className="text-kraft-500" />
        {`Beban maksimal: ${formatKg(rating.kg, locale)}`}
      </p>
      <p className="mt-1">{idea.loadCase}</p>
      {below !== null && (
        <p className="mt-2 flex items-start gap-1.5 rounded-md bg-sun-100 px-2 py-1 text-sun-800">
          <CircleAlert size={16} className="mt-0.5 shrink-0" />
          {below}
        </p>
      )}
      <details className="mt-1">
        <summary className="cursor-pointer">Cara menghitung</summary>
        <ul className="mt-1 list-disc space-y-0.5 pl-5">
          {lines.map((line, index) => (
            <li key={index}>{line}</li>
          ))}
        </ul>
        <p className="mt-1">
          {`Dihitung untuk kardus ${t} mm dari kekuatan kardus gelombang, dengan memperhitungkan udara lembap, beban yang dibiarkan berbulan-bulan dan faktor aman 1,5.`}
        </p>
      </details>
    </div>
  )
}
