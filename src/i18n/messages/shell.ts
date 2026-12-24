import type { Localized } from '../locale'

const id = {
  languageLabel: 'Bahasa',
  startupLoading: 'Menyiapkan proyek…',
  homeTagline: 'Panduan kerajinan kardus bekas buatan sendiri.',
  dockLabel: 'Ide',
  home: 'Beranda',
  share: 'Bagikan',
  shareLink: 'Bagikan tautan',
  shareDescription: 'Penerima melihat ukuran dan bagian yang sama dengan kardusnya sendiri.',
  pageLink: 'Tautan halaman',
  copyLink: 'Salin tautan',
  linkCopied: 'Tautan disalin',
  copyManual: 'Salin manual dari kolom di atas',
  close: 'Tutup',
  notFoundTitle: 'Halaman tidak ditemukan',
  notFoundMessage:
    'Halaman yang kamu cari tidak ada di Prakarya. Mungkin alamatnya salah ketik, atau halamannya sudah dipindah.',
  ideaNotFoundTitle: 'Ide tidak ditemukan',
  ideaNotFoundMessage: 'Ide yang kamu cari belum ada di Prakarya. Lihat ide lain yang sudah siap dibuat.',
  errorCode: 'Ups',
  errorTitle: 'Halaman gagal dimuat',
  errorMessage:
    'Ada yang tidak beres saat memuat halaman ini. Coba lagi; ide-ide Prakarya tidak terpengaruh.',
  tryAgain: 'Coba lagi',
  backHome: 'Kembali ke beranda',
  backToIdeas: 'Kembali ke daftar ide',
}

const en: typeof id = {
  languageLabel: 'Language',
  startupLoading: 'Preparing projects…',
  homeTagline: 'DIY guides for making things from used cardboard.',
  dockLabel: 'Ideas',
  home: 'Home',
  share: 'Share',
  shareLink: 'Share link',
  shareDescription: 'The recipient sees the same size and parts, using their own cardboard.',
  pageLink: 'Page link',
  copyLink: 'Copy link',
  linkCopied: 'Link copied',
  copyManual: 'Copy it manually from the field above',
  close: 'Close',
  notFoundTitle: 'Page not found',
  notFoundMessage:
    'The page you are looking for is not on Prakarya. The address may be mistyped, or the page may have moved.',
  ideaNotFoundTitle: 'Idea not found',
  ideaNotFoundMessage:
    'The idea you are looking for is not on Prakarya yet. See the other ideas that are ready to make.',
  errorCode: 'Oops',
  errorTitle: 'The page failed to load',
  errorMessage:
    "Something went wrong while loading this page. Try again; Prakarya's ideas are not affected.",
  tryAgain: 'Try again',
  backHome: 'Back to home',
  backToIdeas: 'Back to the ideas',
}

export const shellMessages: Localized<typeof id> = { id, en }
