import { CanvasTexture, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace } from 'three'

const TEXTURE_SIZE = 256

/**
 * Corrugated cardboard as a canvas texture: a kraft base, vertical fibre grain
 * and the fluting (the wavy middle layer) showing through the liner.
 */
function drawCardboard(context: CanvasRenderingContext2D, size: number): void {
  context.fillStyle = '#c9a97c'
  context.fillRect(0, 0, size, size)

  // Kraft fibre: short, low-contrast strokes in both directions.
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * size
    const y = Math.random() * size
    const length = 3 + Math.random() * 14
    context.strokeStyle = Math.random() < 0.5 ? 'rgba(120, 84, 44, 0.10)' : 'rgba(236, 214, 178, 0.12)'
    context.lineWidth = 1
    context.beginPath()
    if (Math.random() < 0.5) {
      context.moveTo(x, y)
      context.lineTo(x + length, y)
    } else {
      context.moveTo(x, y)
      context.lineTo(x, y + length)
    }
    context.stroke()
  }

  // Flutes: one wave per 16 px, with a shadowed trough and a lit crest.
  const pitch = 16
  const amplitude = 5
  for (const [offset, style] of [
    [0, 'rgba(104, 72, 38, 0.28)'],
    [1.5, 'rgba(240, 219, 185, 0.22)'],
  ] as const) {
    context.strokeStyle = style
    context.lineWidth = 2
    context.beginPath()
    for (let y = -pitch; y <= size + pitch; y += pitch) {
      for (let x = 0; x <= size; x++) {
        const wave = y + Math.sin((x / size) * Math.PI * 4) * amplitude + offset
        if (x === 0) context.moveTo(x, wave)
        else context.lineTo(x, wave)
      }
    }
    context.stroke()
  }
}

function createTexture(): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = TEXTURE_SIZE
  canvas.height = TEXTURE_SIZE
  const context = canvas.getContext('2d')
  if (context) drawCardboard(context, TEXTURE_SIZE)

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  return texture
}

let cardboard: MeshStandardMaterial | undefined

/**
 * The one material every cardboard mesh shares. Created on first use so the
 * texture is drawn once, and never during server rendering.
 */
export function getCardboardMaterial(): MeshStandardMaterial {
  cardboard ??= new MeshStandardMaterial({
    color: '#e8d3b0',
    map: createTexture(),
    roughness: 0.95,
    metalness: 0,
  })
  return cardboard
}

let joint: MeshStandardMaterial | undefined

/**
 * The one material the tabs of a highlighted Joint share: the highlight green at
 * full opacity, so a tab still reads on a faded piece. Created on first use.
 */
export function getJointMaterial(): MeshStandardMaterial {
  joint ??= new MeshStandardMaterial({ color: '#1f9d87', roughness: 0.9, metalness: 0 })
  return joint
}
