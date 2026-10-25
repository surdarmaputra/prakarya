import { Resvg } from '@resvg/resvg-js'
import { fileURLToPath } from 'node:url'
import { fit } from '../fit/fit'
import { defaultParams } from '../ideas/index'
import type { Idea } from '../ideas/types'
import { DEFAULT_STOCK } from '../stock/store'
import { drawingPolygons, isometricDrawing } from '../viewer/drawing'
import { OG_HEIGHT, OG_WIDTH } from './size'

const FONT_PATH = fileURLToPath(new URL('./fonts/NotoSans-Bold.ttf', import.meta.url))

const PANEL_WIDTH = 540
const BACKGROUND = '#f5efe6'
const PANEL = '#8b5e3c'

function escapeXml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/** The Idea at default Params and default Stock, drawn into the right panel, in SVG units. */
function ideaDrawing(idea: Idea): string {
  const { pieces } = fit(idea, defaultParams(idea), DEFAULT_STOCK)
  return drawingPolygons(
    isometricDrawing(pieces, {
      width: OG_WIDTH - PANEL_WIDTH,
      height: OG_HEIGHT,
      padding: 56,
    }),
  )
}

/** The 1200 × 630 preview card for one Idea: name and brand on the left, its drawing on the right. */
export function ogImageSvg(idea: Idea): string {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${OG_WIDTH} ${OG_HEIGHT}" width="${OG_WIDTH}" height="${OG_HEIGHT}">`,
    `<rect width="${OG_WIDTH}" height="${OG_HEIGHT}" fill="${BACKGROUND}"/>`,
    `<rect width="${PANEL_WIDTH}" height="${OG_HEIGHT}" fill="${PANEL}"/>`,
    `<text x="64" y="300" font-family="Noto Sans" font-weight="700" font-size="56" fill="#ffffff">${escapeXml(idea.name)}</text>`,
    `<text x="64" y="364" font-family="Noto Sans" font-weight="700" font-size="32" fill="${BACKGROUND}">Prakarya</text>`,
    `<g transform="translate(${PANEL_WIDTH} 0)">${ideaDrawing(idea)}</g>`,
    '</svg>',
  ].join('')
}

/**
 * Rasterises the Idea's SVG card to a 1200 × 630 PNG. The committed font file
 * is the only font available, so the bytes do not depend on the build machine.
 */
export function renderOgImage(idea: Idea): Buffer {
  const resvg = new Resvg(ogImageSvg(idea), {
    font: {
      fontFiles: [FONT_PATH],
      loadSystemFonts: false,
      defaultFontFamily: 'Noto Sans',
    },
  })
  return resvg.render().asPng()
}
