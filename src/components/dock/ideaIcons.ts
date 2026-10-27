import type { LucideIcon } from 'lucide-react'
import { BookOpen, Cookie, FileBox, Library, Toolbox } from 'lucide-react'

/** The dock tile of each Idea, by slug; a new Idea adds its line here. */
export const IDEA_ICONS: Record<string, LucideIcon> = {
  'meja-buku': BookOpen,
  'rak-buku': Library,
  'kotak-dokumen': FileBox,
  'kotak-snack': Cookie,
  'kotak-perkakas': Toolbox,
}
