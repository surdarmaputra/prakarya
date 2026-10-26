import { ListOrdered } from 'lucide-react'
import { JOINT_TERMS, jointMethodsOf, jointsOfStep } from '~/ideas/joints'
import type { Idea } from '~/ideas/types'
import JointLine from '~/viewer/JointLine'

/**
 * "Cara merakit" under the Parts list: the terms this Idea's Joints use, with a
 * picture each, then every Step with the Joints made in it. Prerendered, no JS.
 */
export function AssemblySteps({ idea }: { idea: Idea }) {
  const methods = jointMethodsOf(idea.joints)

  return (
    <section className="mt-8">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
        <ListOrdered size={18} className="text-brand-600" />
        Cara merakit
      </h2>
      {methods.length > 0 ? (
        <>
          <h3 className="mt-4 text-sm font-semibold text-ink-soft">Istilah</h3>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {methods.map((method) => {
              const term = JOINT_TERMS[method]
              return (
                <figure key={method} className="rounded-lg border border-line bg-kraft-50 p-3">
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
                    {term.definition(0)}
                  </figcaption>
                </figure>
              )
            })}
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
