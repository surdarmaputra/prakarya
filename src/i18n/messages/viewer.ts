import type { Localized } from '../locale'

const id = {
  simulate: 'Simulasi pemakaian',
  stopSimulation: 'Hentikan simulasi',
  controls: 'Kontrol 3D',
  explode: 'Urai',
  zoomIn: 'Perbesar',
  zoomOut: 'Perkecil',
  resetView: 'Atur ulang tampilan',
  loading: 'Memuat model 3D',
  webglUnsupported: 'Perangkat ini tidak mendukung tampilan 3D.',
  assemblyDrawing: 'Gambar rakitan',
  previousStep: 'Langkah sebelumnya',
  nextStep: 'Langkah berikutnya',
  allSteps: 'Semua',
  stepOf: (step: number, total: number) => `Langkah ${step} dari ${total}`,
}

const en: typeof id = {
  simulate: 'Usage simulation',
  stopSimulation: 'Stop simulation',
  controls: '3D controls',
  explode: 'Explode',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  resetView: 'Reset view',
  loading: 'Loading 3D model',
  webglUnsupported: 'This device does not support the 3D view.',
  assemblyDrawing: 'Assembly drawing',
  previousStep: 'Previous step',
  nextStep: 'Next step',
  allSteps: 'All',
  stepOf: (step: number, total: number) => `Step ${step} of ${total}`,
}

export const viewerMessages: Localized<typeof id> = { id, en }
