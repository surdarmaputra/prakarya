import type { Vec3 } from '~/ideas/types'
import { formatSize } from '~/lib/format'

export type PartsRow = { id: string; label: string; qty: number; size: Vec3; layers: number; notes: string[]; needsLargeSheet?: boolean }

/** Part list for one piece of cardboard stock: what to cut, how many, and at what size. */
export function PartsTable({ rows }: { rows: PartsRow[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[18rem] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-line text-ink-soft">
            <th scope="col" className="py-2 pr-2 font-medium">
              Bagian
            </th>
            <th scope="col" className="px-2 py-2 text-right font-medium">
              Jumlah
            </th>
            <th scope="col" className="py-2 pl-2 text-right font-medium">
              Ukuran (mm)
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b border-line last:border-0">
              <td className="py-2 pr-2 text-ink">
                {row.label}
                {row.needsLargeSheet && (
                  <span className="ml-2 inline-block whitespace-nowrap rounded bg-sun-100 px-1.5 py-0.5 text-xs font-medium text-sun-800">
                    perlu kardus besar
                  </span>
                )}
                {row.layers > 1 && (
                  <span className="ml-2 inline-block whitespace-nowrap rounded bg-kraft-100 px-1.5 py-0.5 text-xs font-medium text-kraft-700">
                    {`${row.layers} lapis`}
                  </span>
                )}
                {row.notes.length > 0 && (
                  <ul className="mt-1 space-y-0.5 text-xs text-ink-soft">
                    {row.notes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                )}
              </td>
              <td className="px-2 py-2 text-right text-ink-soft">{row.qty}</td>
              <td className="whitespace-nowrap py-2 pl-2 text-right text-ink-soft tabular-nums">
                {formatSize(row.size)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
