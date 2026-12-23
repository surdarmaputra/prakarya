import { ListOrdered } from 'lucide-react'
import { SPLICE_OVERLAP_MM } from '~/fit/fit'
import type { Fit } from '~/fit/types'
import { JOINT_TERMS, jointMethodsOf, jointsOfStep } from '~/ideas/joints'
import type { JointTerm } from '~/ideas/joints'
import type { Idea } from '~/ideas/types'
import { ideaMessages } from '~/i18n/messages/idea'
import { useLocale } from '~/i18n/useLocale'
import JointLine from '~/viewer/JointLine'

/**
 * "Assembly" under the Parts list: the terms this Fit needs, with a picture
 * each, then every Step with the Joints made in it. Prerendered, no JS.
 */
export function AssemblySteps({ idea, fit }: { idea: Idea; fit: Fit }) {
  const locale = useLocale()
  const m = ideaMessages[locale]
  const termsByKey = JOINT_TERMS[locale]
  const terms: { key: string; term: JointTerm; overlapMm: number }[] = [
    ...jointMethodsOf(idea.joints).map((method) => ({ key: method, term: termsByKey[method], overlapMm: 0 })),
    ...(fit.pieces.some((piece) => piece.layers > 1)
      ? [{ key: 'layers', term: termsByKey.layers, overlapMm: 0 }]
      : []),
    ...(fit.splices.length > 0
      ? [{ key: 'splice', term: termsByKey.splice, overlapMm: SPLICE_OVERLAP_MM }]
      : []),
  ]

  return (
    <section className="mt-8">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
        <ListOrdered size={18} className="text-brand-600" />
        {m.assembly}
      </h2>
      {terms.length > 0 ? (
        <>
          <h3 className="mt-4 text-sm font-semibold text-ink-soft">{m.terms}</h3>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {terms.map(({ key, term, overlapMm }) => (
              <figure key={key} className="rounded-lg border border-line bg-kraft-50 p-3">
                <img
                  src={term.picture}
                  alt={term.label}
                  width={160}
                  height={100}
                  loading="lazy"
                  className="rounded-md bg-card"
                />
                <figcaption className="mt-2 text-sm text-ink-soft">
                  <strong className="font-semibold text-ink">{term.label}</strong>{' '}
                  {term.definition(overlapMm)}
                </figcaption>
              </figure>
            ))}
          </div>
        </>
      ) : null}
      <ol className="mt-4 space-y-4">
        {idea.steps.map((step) => {
          const stepJoints = jointsOfStep(idea.joints, step.n)
          return (
            <li key={step.n}>
              <p className="font-semibold text-ink">{step.title}</p>
              <p className="mt-1 text-sm text-ink-soft">{step.text}</p>
              {stepJoints.length > 0 ? (
                <div className="mt-2 space-y-2">
                  {stepJoints.map((joint) => (
                    <JointLine key={joint.id} joint={joint} />
                  ))}
                </div>
              ) : null}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
