import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { departments } from '../data/departments'
import { GROUP_NAME, SCHOOL_NAME } from '../data/group'
import { Icon } from './Icon'
import ConfidentialityNotice from './ConfidentialityNotice'

const reflectionLinks = [
  { to: '/case-reflections', label: 'Selected Case Reflections', icon: 'bookmark' },
  { to: '/case-presentation', label: 'Case Presentation', icon: 'presentation' },
  { to: '/clinical-skills', label: 'Clinical Skills & Readiness', icon: 'activity' },
  { to: '/feedback-action-plan', label: 'Feedback & Action Plan', icon: 'message' },
  { to: '/group-reflections', label: 'Group Reflections', icon: 'refresh' },
]

function LogoMark() {
  return (
    <div className="shrink-0 grid place-items-center w-8 h-8 rounded-lg bg-gradient-to-br from-brand-600 to-brand-800 shadow-sm shadow-brand-900/20">
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
        <path d="M12 5v14M5 12h14" />
      </svg>
    </div>
  )
}

/** Hover-on-desktop / click-on-touch dropdown used for "Departments" and
 * "Reflections & Growth" in the top nav — collapses several routes into one
 * menu so the bar stays a single row instead of nine separate links. */
function NavDropdown({ label, active, children }) {
  const [open, setOpen] = useState(false)
  const closeTimer = useRef(null)
  const location = useLocation()

  useEffect(() => setOpen(false), [location.pathname])

  function scheduleClose() {
    closeTimer.current = window.setTimeout(() => setOpen(false), 120)
  }
  function cancelClose() {
    window.clearTimeout(closeTimer.current)
  }

  return (
    <div className="relative" onMouseEnter={() => { cancelClose(); setOpen(true) }} onMouseLeave={scheduleClose}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`nav-underline inline-flex items-center gap-1 px-2 py-1.5 text-[13.5px] font-medium transition-colors ${
          active ? 'active text-ink-900' : 'text-ink-600 hover:text-ink-900'
        }`}
        aria-expanded={open}
      >
        {label}
        <Icon name="chevron" className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-90' : ''}`} />
      </button>
      {open && (
        <div className="dropdown-panel absolute left-1/2 -translate-x-1/2 top-full pt-3 z-40">
          <div className="w-64 rounded-xl border border-ink-200 bg-white shadow-xl shadow-ink-900/10 p-2">
            {children}
          </div>
        </div>
      )}
    </div>
  )
}

function DropdownLink({ to, icon, children }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
          isActive ? 'bg-brand-50 text-brand-800 font-medium' : 'text-ink-600 hover:bg-ink-50 hover:text-ink-900'
        }`
      }
    >
      <Icon name={icon} className="w-4 h-4 shrink-0 opacity-70" />
      {children}
    </NavLink>
  )
}

const topLinkClass = ({ isActive }) =>
  `nav-underline px-2 py-1.5 text-[13.5px] font-medium transition-colors ${
    isActive ? 'active text-ink-900' : 'text-ink-600 hover:text-ink-900'
  }`

function DesktopNav() {
  const { pathname } = useLocation()
  const onDept = pathname.startsWith('/departments')
  const onReflection = reflectionLinks.some((l) => pathname === l.to)

  return (
    <nav className="hidden lg:flex items-center gap-1">
      <NavLink to="/" end className={topLinkClass}>Home</NavLink>
      <NavLink to="/rotation-overview" className={topLinkClass}>Rotation Overview</NavLink>
      <NavLink to="/case-log-census" className={topLinkClass}>Case Log</NavLink>
      <NavDropdown label="Departments" active={onDept}>
        {departments.map((d) => (
          <DropdownLink key={d.slug} to={`/departments/${d.slug}`} icon="layers">{d.name}</DropdownLink>
        ))}
      </NavDropdown>
      <NavDropdown label="Reflections & Growth" active={onReflection}>
        {reflectionLinks.map((l) => (
          <DropdownLink key={l.to} to={l.to} icon={l.icon}>{l.label}</DropdownLink>
        ))}
      </NavDropdown>
      <NavLink to="/individual-contribution" className={topLinkClass}>Individual Contribution</NavLink>
    </nav>
  )
}

const mobileLinkClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] font-medium transition-colors ${
    isActive ? 'bg-brand-50 text-brand-800' : 'text-ink-700 hover:bg-ink-50'
  }`

function MobileMenu({ onClose }) {
  const [deptOpen, setDeptOpen] = useState(false)
  const [reflOpen, setReflOpen] = useState(false)

  return (
    <div className="lg:hidden fixed inset-0 z-50 flex">
      <div className="absolute inset-0 bg-ink-900/40" onClick={onClose} />
      <aside className="relative ml-auto w-80 max-w-[88vw] h-full bg-paper-50 shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-4 pt-5 pb-3 border-b border-ink-200">
          <div className="flex items-center gap-2.5">
            <LogoMark />
            <p className="font-display font-semibold text-ink-900">Clinical Portfolio</p>
          </div>
          <button onClick={onClose} aria-label="Close menu" className="p-2 text-ink-500">
            <Icon name="close" className="w-5 h-5" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" onClick={(e) => e.target.closest('a') && onClose()}>
          <NavLink to="/" end className={mobileLinkClass}><Icon name="home" />Home</NavLink>
          <NavLink to="/rotation-overview" className={mobileLinkClass}><Icon name="compass" />Rotation Overview</NavLink>
          <NavLink to="/case-log-census" className={mobileLinkClass}><Icon name="table" />Case Log</NavLink>

          <button type="button" onClick={() => setDeptOpen((v) => !v)} className={`w-full ${mobileLinkClass({ isActive: false })}`}>
            <Icon name="layers" />
            <span className="flex-1 text-left">Departments</span>
            <Icon name="chevron" className={`w-4 h-4 transition-transform ${deptOpen ? 'rotate-90' : ''}`} />
          </button>
          {deptOpen && (
            <div className="ml-4 pl-4 border-l border-ink-200 space-y-1">
              {departments.map((d) => (
                <NavLink key={d.slug} to={`/departments/${d.slug}`} className={mobileLinkClass}>
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-500 shrink-0" />{d.name}
                </NavLink>
              ))}
            </div>
          )}

          <button type="button" onClick={() => setReflOpen((v) => !v)} className={`w-full ${mobileLinkClass({ isActive: false })}`}>
            <Icon name="bookmark" />
            <span className="flex-1 text-left">Reflections & Growth</span>
            <Icon name="chevron" className={`w-4 h-4 transition-transform ${reflOpen ? 'rotate-90' : ''}`} />
          </button>
          {reflOpen && (
            <div className="ml-4 pl-4 border-l border-ink-200 space-y-1">
              {reflectionLinks.map((l) => (
                <NavLink key={l.to} to={l.to} className={mobileLinkClass}>
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-500 shrink-0" />{l.label}
                </NavLink>
              ))}
            </div>
          )}

          <NavLink to="/individual-contribution" className={mobileLinkClass}><Icon name="users" />Individual Contribution</NavLink>
        </nav>
        <div className="px-4 py-4 border-t border-ink-200">
          <Link to="/studio" className="flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-brand-700">
            <Icon name="edit" className="w-3.5 h-3.5" /> Studio (edit portfolio)
          </Link>
        </div>
      </aside>
    </div>
  )
}

function SiteFooter() {
  return (
    <footer className="border-t border-ink-200 mt-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        <ConfidentialityNotice compact />
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-ink-400">
          <p>{SCHOOL_NAME} · {GROUP_NAME}</p>
          <Link to="/studio" className="inline-flex items-center gap-1.5 font-medium text-ink-500 hover:text-brand-700 transition-colors">
            <Icon name="edit" className="w-3.5 h-3.5" /> Studio
          </Link>
        </div>
      </div>
    </footer>
  )
}

/** Shell for the public showcase: a light, sticky editorial top nav instead
 * of Studio's dark sidebar (src/components/Layout.jsx), so the public site
 * has its own distinct visual identity rather than mirroring the admin
 * tool's chrome. No edit affordances beyond the low-emphasis "Studio" link
 * in the footer — every page rendered inside here is read-only. */
export default function PortfolioLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="min-h-screen flex flex-col">
      <header className="site-nav no-print sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 min-w-0">
            <LogoMark />
            <div className="leading-tight min-w-0">
              <p className="font-display font-semibold text-[15px] text-ink-900">Clinical Portfolio</p>
              <p className="text-[11px] text-ink-400 truncate max-w-[10rem]">{GROUP_NAME}</p>
            </div>
          </Link>

          <DesktopNav />

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/studio"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-ink-200 px-3 py-1.5 text-xs font-medium text-ink-600 hover:border-brand-300 hover:text-brand-700 transition-colors"
            >
              <Icon name="edit" className="w-3.5 h-3.5" /> Studio
            </Link>
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 -mr-2 text-ink-700"
            >
              <Icon name="menu" className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && <MobileMenu onClose={() => setMobileOpen(false)} />}

      <main className="flex-1 min-w-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
          <Outlet />
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
