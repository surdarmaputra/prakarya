import type { Vec3 } from '~/ideas/types'
import { formatSize } from '~/lib/format'

export type PartsRow = { id: string; label: string; qty: number; size: Vec3; needsLargeSheet?: boolean }

/** Part list for one piece of cardboard stock: what to cut, how many, and at what size. */
export function PartsTable({ rows }: { rows: PartsRow[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[18rem] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-neutral-300 text-neutral-500">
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
            <tr key={row.id} className="border-b border-neutral-200 last:border-0">
              <td className="py-2 pr-2 text-neutral-900">
                {row.label}
                {row.needsLargeSheet && (
                  <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-900">
                    perlu kardus besar
                  </span>
                )}
              </td>
              <td className="px-2 py-2 text-right text-neutral-700">{row.qty}</td>
              <td className="py-2 pl-2 text-right text-neutral-700 tabular-nums">
                {formatSize(row.size)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
