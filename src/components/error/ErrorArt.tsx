const FACES = ['front', 'back', 'right', 'left', 'top', 'bottom'] as const

/**
 * The error page's cardboard box skeleton, drawn with CSS 3D transforms.
 *
 * Markup and CSS only: no three.js chunk and no image, so an error page paints with the
 * stylesheet the shell already loads (docs/features/error-page.md). Decorative only.
 */
export function ErrorArt() {
  return (
    <div className="error-art" aria-hidden="true">
      <span className="error-ground" />
      <div className="error-stage">
        <div className="error-box">
          {FACES.map((face) => (
            <span key={face} className={`error-face error-face-${face}`} />
          ))}
        </div>
      </div>
      <span className="error-shard error-shard-a" />
      <span className="error-shard error-shard-b" />
    </div>
  )
}
