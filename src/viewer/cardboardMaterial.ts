import { CanvasTexture, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace } from 'three'
import type { ItemColor } from '~/ideas/types'
import type { PieceMaterial } from './itemShapes'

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

// The Item colours, copied from `src/styles.css`: three cannot read CSS variables.
const ITEM_COLORS: Record<ItemColor, string> = {
  brand: '#e8622c',
  leaf: '#1f9d87',
  sun: '#f4b82c',
  plum: '#8e4fb8',
  ink: '#2a211b',
  kraft: '#b98a55',
}

const itemMaterials = new Map<ItemColor, MeshStandardMaterial>()

/**
 * The one flat material Items of a colour share, so a box of Items costs one material
 * per colour. Created on first use, like the cardboard and joint materials.
 */
export function getItemMaterial(color: ItemColor): MeshStandardMaterial {
  let material = itemMaterials.get(color)
  if (!material) {
    material = new MeshStandardMaterial({ color: ITEM_COLORS[color], roughness: 0.8, metalness: 0 })
    itemMaterials.set(color, material)
  }
  return material
}

// The fixed colours of the real things, not design tokens: a page reads as paper and a shaft
// as metal whatever the brand colours are. `accent` is the Item's own colour, not in here.
const PIECE_COLORS: Record<
  Exclude<PieceMaterial, 'accent'>,
  { color: string; roughness: number; metalness: number }
> = {
  paper: { color: '#fbf7f1', roughness: 0.95, metalness: 0 },
  ink: { color: '#2a211b', roughness: 0.8, metalness: 0 },
  coffee: { color: '#3b2416', roughness: 0.8, metalness: 0 },
  cookie: { color: '#c98d4e', roughness: 0.8, metalness: 0 },
  chocolate: { color: '#4a2c1a', roughness: 0.8, metalness: 0 },
  metal: { color: '#a9b0b6', roughness: 0.35, metalness: 0.7 },
}

const pieceMaterials = new Map<Exclude<PieceMaterial, 'accent'>, MeshStandardMaterial>()

/**
 * The one material every piece of a detail material shares, so all the drawings of an Item
 * kind cost one material per detail. Created on first use, like the Item materials.
 */
export function getPieceMaterial(key: Exclude<PieceMaterial, 'accent'>): MeshStandardMaterial {
  let material = pieceMaterials.get(key)
  if (!material) {
    const { color, roughness, metalness } = PIECE_COLORS[key]
    material = new MeshStandardMaterial({ color, roughness, metalness })
    pieceMaterials.set(key, material)
  }
  return material
}
