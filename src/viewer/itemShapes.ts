import type { ItemKind, Vec3 } from '~/ideas/types'

export type PieceGeometry = 'box' | 'cylinder' | 'sphere' | 'torus'
export type PieceMaterial = 'accent' | 'paper' | 'metal' | 'ink' | 'coffee' | 'cookie' | 'chocolate'
/** Item-local mm: `size` scales the unit geometry, `pos` is the piece's centre. */
export type ItemPiece = { geometry: PieceGeometry; size: Vec3; pos: Vec3; rot: Vec3; material: PieceMaterial }

/** Bounding box of each unit geometry: box, cylinder (⌀ 1, height 1, y axis), sphere (⌀ 1) = 1 × 1 × 1; torus (ring in the xy plane) = 1 × 1 × 0.2. */
export const UNIT_BOUNDS: Record<PieceGeometry, Vec3> = {
  box: [1, 1, 1],
  cylinder: [1, 1, 1],
  sphere: [1, 1, 1],
  torus: [1, 1, 0.2],
}

const ZERO: Vec3 = [0, 0, 0]

function piece(
  geometry: PieceGeometry,
  size: Vec3,
  pos: Vec3,
  material: PieceMaterial,
  rot: Vec3 = ZERO,
): ItemPiece {
  return { geometry, size, pos, rot, material }
}

// Every number is either a fraction of `size`, or a mm detail clamped against `size`, so a
// quarter-size Item still fits: `Math.min` for a detail, `Math.max(1, …)` for a thickness.

/** [thickness, height, depth], spine on +z: two covers and a spine around a page block, with a label across the spine. */
function book([t, h, d]: Vec3): ItemPiece[] {
  const pageThickness = Math.min(4, t / 2)
  const pageHeight = Math.min(6, h / 2)
  const pageDepth = Math.min(5, d / 2)
  return [
    piece('box', [2, h, d], [t / 2 - 1, 0, 0], 'accent'),
    piece('box', [2, h, d], [-(t / 2 - 1), 0, 0], 'accent'),
    // The spine ends 0.5 mm behind the label's face instead of sharing it: coplanar faces z-fight.
    piece('box', [t, h, 2], [0, 0, d / 2 - 1.5], 'accent'),
    piece('box', [t - pageThickness, h - pageHeight, d - pageDepth], [0, 0, -0.5], 'paper'),
    piece('box', [t * 0.7, h * 0.12, 1], [0, h * 0.17, d / 2 - 0.5], 'paper'),
  ]
}

/** [body ⌀ + handle reach, height, body ⌀], handle on +x. */
function mug([w, h, m]: Vec3): ItemPiece[] {
  const bodyX = -(w - m) / 2
  const coffee = m - Math.min(8, m - 1)
  return [
    // The body stops 1 mm under the rim so its cap does not share the coffee disc's plane.
    piece('cylinder', [m, h - 1, m], [bodyX, -0.5, 0], 'accent'),
    piece('cylinder', [coffee, 2, coffee], [bodyX, h / 2 - 1, 0], 'coffee'),
    piece('torus', [2 * (w - m), h * 0.6, Math.min(40, m * 5)], [w / 2 - (w - m), 0, 0], 'accent'),
  ]
}

/** [length, height, thickness], tab on top: two covers, paper sheets standing proud between them, and a tab. */
function folder([l, h, t]: Vec3): ItemPiece[] {
  const coverHeight = Math.max(1, h - 15)
  const sheetHeight = Math.max(1, h - 22)
  // The sheets' top sits 7 mm above the covers' top.
  const sheetsY = -h / 2 + coverHeight + 7 - sheetHeight / 2
  return [
    piece('box', [l, coverHeight, 1.5], [0, -h / 2 + coverHeight / 2, t / 2 - 0.75], 'accent'),
    piece('box', [l, coverHeight, 1.5], [0, -h / 2 + coverHeight / 2, -(t / 2 - 0.75)], 'accent'),
    piece('box', [Math.max(1, l - 10), sheetHeight, Math.max(1, t - 3)], [0, sheetsY, 0], 'paper'),
    piece('box', [l * 0.25, Math.min(15, h), 1.5], [l * 0.25, h / 2 - Math.min(15, h) / 2, t / 2 - 0.75], 'accent'),
  ]
}

/**
 * [width, height, thickness]: a chip bag. The body is a tube along x with an elliptic cross-section,
 * so it bulges front and back and thins to an edge at top and bottom, where the flat crimped seals
 * overlap it by 2 mm. A flat label sits on the front. A stretched sphere read as an egg.
 */
function snackBag([w, h, t]: Vec3): ItemPiece[] {
  const sealHeight = Math.min(10, h / 4)
  const sealDepth = Math.min(3, t)
  const bodyHeight = Math.max(1, Math.min(h, h - 2 * sealHeight + 4))
  // The body is 1 mm thinner than the bag, so the label's face stands proud of its bulge.
  const bodyDepth = Math.max(1, t - 1)
  return [
    // A cylinder turned to lie along x: its own [⌀, length, ⌀] is [body height, width, thickness].
    piece('cylinder', [bodyHeight, w, bodyDepth], ZERO, 'accent', [0, 0, Math.PI / 2]),
    piece('box', [w, sealHeight, sealDepth], [0, h / 2 - sealHeight / 2, 0], 'accent'),
    piece('box', [w, sealHeight, sealDepth], [0, -(h / 2 - sealHeight / 2), 0], 'accent'),
    piece('box', [w * 0.55, bodyHeight * 0.38, Math.min(1, t / 2)], [0, 0, t / 2 - Math.min(1, t / 2) / 2], 'paper'),
  ]
}

/** [⌀, thickness, ⌀]: a cookie disc with 5 chocolate chips set into its top. */
function cookie([c, k, c2]: Vec3): ItemPiece[] {
  const chipSize = Math.min(4, k / 2)
  const chips = Array.from({ length: 5 }, (_, index): ItemPiece => {
    const angle = (index * 2 * Math.PI) / 5
    return piece(
      'sphere',
      [c * 0.16, chipSize, c * 0.16],
      [c * 0.25 * Math.cos(angle), k / 2 - chipSize / 2, c2 * 0.25 * Math.sin(angle)],
      'chocolate',
    )
  })
  return [piece('cylinder', [c, Math.max(1, k - 2), c2], [0, -1, 0], 'cookie'), ...chips]
}

/** [⌀, length, ⌀], tip at +y: handle, grip ring, ferrule, shaft, tip. */
function screwdriver([s, l, s2]: Vec3): ItemPiece[] {
  const handleHeight = l * 0.4
  const ringHeight = l * 0.03
  const ferruleHeight = l * 0.05
  const shaftHeight = l * 0.48
  const tipHeight = l * 0.04
  const handleTop = -l / 2 + handleHeight
  const ringTop = handleTop + ringHeight
  const ferruleTop = ringTop + ferruleHeight
  const shaftTop = ferruleTop + shaftHeight
  return [
    piece('cylinder', [s, handleHeight, s2], [0, -l / 2 + handleHeight / 2, 0], 'accent'),
    piece('cylinder', [s, ringHeight, s2], [0, handleTop + ringHeight / 2, 0], 'ink'),
    piece('cylinder', [s * 0.45, ferruleHeight, s2 * 0.45], [0, ringTop + ferruleHeight / 2, 0], 'metal'),
    piece('cylinder', [s * 0.22, shaftHeight, s2 * 0.22], [0, ferruleTop + shaftHeight / 2, 0], 'metal'),
    piece('box', [s * 0.3, tipHeight, 1.5], [0, Math.min(shaftTop + tipHeight / 2, l / 2 - tipHeight / 2), 0], 'metal'),
  ]
}

/** [width, thickness, depth], tape exit on +z: a rounded front, a square back, a label on top and the tape end. */
function tapeMeasure([w, t, d]: Vec3): ItemPiece[] {
  const frontZ = d / 2 - w / 2
  return [
    // Both body pieces stop 1 mm under the top so the label disc sits proud, not coplanar.
    piece('cylinder', [w, t - 1, w], [0, -0.5, frontZ], 'accent'),
    piece('box', [w, t - 1, Math.max(1, d - w / 2)], [0, -0.5, -w / 4], 'accent'),
    piece('cylinder', [w * 0.55, Math.min(1, t / 2), w * 0.55], [0, t / 2 - 0.5, frontZ], 'paper'),
    piece('box', [w * 0.35, Math.min(2, t / 2), 3], [0, -t / 2 + Math.min(4, t / 2), d / 2 - 1.5], 'metal'),
    piece('box', [w * 0.38, Math.min(6, t), 1.5], [0, -t / 2 + Math.min(6, t) / 2, d / 2 - 3.75], 'ink'),
  ]
}

/** [length, thickness, width], jaws at +x: two splayed handles, two jaws and a pivot. */
function pliers([l, t, p]: Vec3): ItemPiece[] {
  return [
    piece('box', [l * 0.6, t * 0.6, p * 0.2], [-l * 0.18, 0, p * 0.24], 'accent', [0, -0.1, 0]),
    piece('box', [l * 0.6, t * 0.6, p * 0.2], [-l * 0.18, 0, -p * 0.24], 'accent', [0, 0.1, 0]),
    piece('box', [l * 0.38, t * 0.5, p * 0.16], [l * 0.3, 0, p * 0.09], 'metal', [0, 0.06, 0]),
    piece('box', [l * 0.38, t * 0.5, p * 0.16], [l * 0.3, 0, -p * 0.09], 'metal', [0, -0.06, 0]),
    piece('cylinder', [p * 0.28, t, p * 0.28], [l * 0.08, 0, 0], 'metal'),
  ]
}

/**
 * [width, height, depth]: a folded shirt. The body is a flat slab, a paper collar band
 * shows on the top face at the front, and an ink placket runs down the front.
 */
function shirt([w, h, d]: Vec3): ItemPiece[] {
  return [
    piece('box', [w, h * 0.88, d * 0.96], [0, -h * 0.06, 0], 'accent'),
    piece('box', [w * 0.32, h * 0.12, d * 0.16], [0, h * 0.44, d * 0.22], 'paper'),
    piece('box', [w * 0.04, h * 0.7, d * 0.03], [0, -h * 0.08, d * 0.465], 'ink'),
  ]
}

const SHAPES: Record<ItemKind, (size: Vec3) => ItemPiece[]> = {
  book,
  mug,
  folder,
  'snack-bag': snackBag,
  cookie,
  screwdriver,
  'tape-measure': tapeMeasure,
  pliers,
  shirt,
}

/** The pieces that draw `kind` inside `size`, in the Item's own frame, centred on the origin. */
export function itemPieces(kind: ItemKind, size: Vec3): ItemPiece[] {
  return SHAPES[kind](size)
}
