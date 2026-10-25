import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold">Prakarya</h1>
      <p>Panduan kerajinan kardus buatan sendiri akan segera hadir.</p>
    </main>
  )
}
