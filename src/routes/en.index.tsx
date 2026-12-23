import { createFileRoute } from '@tanstack/react-router'
import { HomePage } from '~/components/home/HomePage'
import { homeMeta } from '~/lib/seo'

export const Route = createFileRoute('/en/')({
  head: () => homeMeta('en'),
  component: HomePage,
})
