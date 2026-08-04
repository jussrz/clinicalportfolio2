const TEXT_PAD = {
  compact: 'p-5 sm:p-7',
  default: 'p-6 sm:p-9',
  xl: 'p-6 sm:p-10 lg:p-14',
}
const IMAGE_MIN_H = {
  compact: 'min-h-[180px]',
  default: 'min-h-[220px]',
  xl: 'min-h-[280px] lg:min-h-[420px]',
}

/** Right-hand pane of the split (image) hero. `gallery` (2–3 photos) renders
 * a small mosaic instead of one full-bleed banner — used on Home so the
 * page opens on a collage rather than a single stock photo. Falls back to a
 * single `image` for pages (department banners) that only have one photo.
 * `imagePosition` (CSS object-position, e.g. '50% 30%') lets a caller with a
 * portrait photo (a face) bias the crop upward instead of the default dead
 * center — this banner is much wider than tall, so a portrait source image
 * gets a large vertical crop and centering on the torso instead of the face
 * is the common failure mode. */
function HeroImagePane({ image, gallery, minH, imagePosition }) {
  if (gallery && gallery.length >= 2) {
    const [first, second, third] = gallery
    return (
      <div className={`relative ${minH} p-3 sm:p-5 bg-gradient-to-br from-brand-50 to-accent-50`}>
        <div className="grid grid-cols-2 grid-rows-2 gap-2.5 sm:gap-3 h-full">
          <img
            src={first}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="col-span-1 row-span-2 rounded-xl object-cover w-full h-full shadow-md shadow-ink-900/10"
          />
          <img src={second} alt="" aria-hidden="true" loading="lazy" className="rounded-xl object-cover w-full h-full shadow-md shadow-ink-900/10" />
          {third ? (
            <img src={third} alt="" aria-hidden="true" loading="lazy" className="rounded-xl object-cover w-full h-full shadow-md shadow-ink-900/10" />
          ) : (
            <div className="rounded-xl bg-brand-100/60" />
          )}
        </div>
      </div>
    )
  }
  return (
    <div className={`relative ${minH}`}>
      <img
        src={image}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover"
        style={imagePosition ? { objectPosition: imagePosition } : undefined}
      />
    </div>
  )
}

/** Page banner used at the top of every page — an editorial masthead rather
 * than a full-bleed dark photo band. Two shapes, chosen automatically:
 *
 * - `image` (or `gallery`) present → a split card: text on one side, a
 *   photo (or small mosaic) on the other, on a plain white surface.
 * - no image → a light "masthead" band: a paper-toned surface with a
 *   left accent rule, used on data/reflection pages.
 *
 * `actions` (Studio's edit pencil / export button) renders top-right of the
 * text pane in both shapes — department pages in Studio pass both `image`
 * and `actions` together (see DepartmentPage.jsx). `imageMinH` / `imagePosition`
 * let a caller override the banner's height and crop focal point — see
 * HeroImagePane above for why a portrait photo needs that.
 */
export default function PageHero({ eyebrow, title, description, image, gallery, imageMinH, imagePosition, actions, children, size = 'default' }) {
  const textPad = TEXT_PAD[size]
  const hasImage = Boolean(image || gallery)

  if (hasImage) {
    return (
      <div className="relative rounded-2xl border border-ink-200 bg-white overflow-hidden mb-6 shadow-sm shadow-ink-900/5">
        {actions && <div className="absolute top-4 right-4 z-10 flex gap-2">{actions}</div>}
        <div className="grid lg:grid-cols-[1.15fr_1fr]">
          <div className={`${textPad} flex flex-col justify-center`}>
            {eyebrow && (
              <div className="inline-flex items-center gap-2 self-start rounded-full bg-accent-50 border border-accent-200 px-3 py-1 mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-accent-600" />
                <p className="text-xs font-semibold uppercase tracking-widest text-accent-700">{eyebrow}</p>
              </div>
            )}
            <h1 className={`font-display font-semibold text-ink-900 tracking-tight ${size === 'xl' ? 'text-3xl sm:text-5xl' : 'text-2xl sm:text-3xl'}`}>
              {title}
            </h1>
            {description && (
              <p className={`mt-3 leading-relaxed text-ink-500 max-w-lg ${size === 'xl' ? 'text-base sm:text-lg' : 'text-[15px]'}`}>
                {description}
              </p>
            )}
            {children}
          </div>
          <HeroImagePane image={image} gallery={gallery} minH={imageMinH || IMAGE_MIN_H[size]} imagePosition={imagePosition} />
        </div>
      </div>
    )
  }

  return (
    <div className={`relative rounded-2xl border border-ink-200 bg-white overflow-hidden mb-6 ${textPad}`}>
      <span className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-accent-500 via-brand-500 to-brand-700" />
      <div className="relative pl-4 sm:pl-6 flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          {eyebrow && (
            <div className="inline-flex items-center gap-2 rounded-full bg-accent-50 border border-accent-200 px-3 py-1 mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-600" />
              <p className="text-xs font-semibold uppercase tracking-widest text-accent-700">{eyebrow}</p>
            </div>
          )}
          <h1 className={`font-display font-semibold text-ink-900 tracking-tight max-w-2xl ${size === 'xl' ? 'text-3xl sm:text-5xl' : 'text-2xl sm:text-3xl'}`}>
            {title}
          </h1>
          {description && <p className="mt-2 max-w-2xl leading-relaxed text-ink-500 text-[15px]">{description}</p>}
          {children}
        </div>
        {actions && <div className="flex gap-2 shrink-0">{actions}</div>}
      </div>
    </div>
  )
}
