/**
 * Whether this browser can create a WebGL context. Probes a throwaway canvas
 * because the viewer's own canvas only exists after its chunk loads; a browser
 * with WebGL disabled returns `null` here and the page falls back to the drawing.
 */
export function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'))
  } catch {
    return false
  }
}
