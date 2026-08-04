import { Link } from 'react-router-dom'
import Reveal from './Reveal'
import { Icon } from './Icon'

/** Department card used on Home and Rotation Overview (both the public
 * showcase and Studio's editor): a bordered white tile with a photo strip
 * up top (not a full-bleed image with text overlaid on it), an index
 * badge, and an explicit "View department" link. `excerpt` lets Rotation
 * Overview show a department's own objective text in place of the generic
 * blurb from src/data/departments.js. `basePath` switches the link between
 * the public route and Studio's `/studio`-prefixed one. */
export default function DepartmentTile({ dept, index, delay = 0, excerpt, basePath = '/departments' }) {
  return (
    <Reveal delay={delay} className="h-full">
      <Link
        to={`${basePath}/${dept.slug}`}
        className="group flex flex-col h-full rounded-2xl border border-ink-200 bg-white overflow-hidden card-shadow-hover"
      >
        <div className="relative h-32 shrink-0 overflow-hidden">
          <img
            src={dept.image}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.05]"
          />
          <span className="absolute top-3 left-3 grid place-items-center w-8 h-8 rounded-lg bg-white/90 backdrop-blur text-xs font-display font-semibold text-brand-700 shadow-sm">
            {String(index + 1).padStart(2, '0')}
          </span>
        </div>
        <div className="flex-1 flex flex-col p-4 sm:p-5">
          <p className="font-display text-base font-semibold text-ink-900">{dept.name}</p>
          <p className="text-sm text-ink-500 mt-1.5 leading-relaxed line-clamp-3">{excerpt || dept.blurb}</p>
          <span className="mt-auto pt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 group-hover:gap-2.5 transition-all">
            View department <Icon name="arrowRight" className="w-3.5 h-3.5" />
          </span>
        </div>
      </Link>
    </Reveal>
  )
}
