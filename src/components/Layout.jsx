import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { departments } from '../data/departments'
import { GROUP_NAME, SCHOOL_NAME, studentFullName } from '../data/group'
import { useCurrentMember } from '../lib/useCurrentMember'
import { useSupabaseTable } from '../lib/useSupabaseTable'
import { Icon } from './Icon'

const reflectionLinks = [
  { to: '/studio/case-reflections', label: 'Selected Case Reflections', icon: 'bookmark' },
  { to: '/studio/case-presentation', label: 'Case Presentation', icon: 'presentation' },
  { to: '/studio/clinical-skills', label: 'Clinical Skills & Readiness', icon: 'activity' },
  { to: '/studio/feedback-action-plan', label: 'Feedback & Action Plan', icon: 'message' },
  { to: '/studio/group-reflections', label: 'Group Reflections', icon: 'refresh' },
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

/** Hover-on-desktop / click-on-touch dropdown, same mechanics as the public
 * shell's (src/components/PortfolioLayout.jsx) — duplicated rather than
 * shared so Studio's chrome can change independently of the public site's. */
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
  const onDept = pathname.startsWith('/studio/departments')
  const onReflection = reflectionLinks.some((l) => pathname === l.to)

  return (
    <nav className="hidden lg:flex items-center gap-1">
      <NavLink to="/studio" end className={topLinkClass}>Home</NavLink>
      <NavLink to="/studio/rotation-overview" className={topLinkClass}>Rotation Overview</NavLink>
      <NavLink to="/studio/case-log-census" className={topLinkClass}>Case Log</NavLink>
      <NavDropdown label="Departments" active={onDept}>
        {departments.map((d) => (
          <DropdownLink key={d.slug} to={`/studio/departments/${d.slug}`} icon="layers">{d.name}</DropdownLink>
        ))}
      </NavDropdown>
      <NavDropdown label="Reflections & Growth" active={onReflection}>
        {reflectionLinks.map((l) => (
          <DropdownLink key={l.to} to={l.to} icon={l.icon}>{l.label}</DropdownLink>
        ))}
      </NavDropdown>
      <NavLink to="/studio/individual-contribution" className={topLinkClass}>Individual Contribution</NavLink>
    </nav>
  )
}

/** Collapses the "who's editing" identity strip (avatar, full name, Exit)
 * plus the "View Public" link into one avatar button + dropdown — those
 * five separate pieces were competing with the nav links for space on the
 * same row and wrapping the header at in-between widths. Click-based (not
 * hover, unlike NavDropdown) since it sits right next to the identity photo
 * and a stray mouseover shouldn't pop it open. */
function UserMenu({ member, photoUrl, onLogout }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const location = useLocation()

  useEffect(() => setOpen(false), [location.pathname])

  useEffect(() => {
    if (!open) return
    function handleClickOutside(e) {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  return (
    <div className="relative hidden sm:block" ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Account menu"
        className="flex items-center gap-1 rounded-full py-1 pl-1 pr-1.5 hover:bg-ink-100 transition-colors"
      >
        <span className="w-7 h-7 rounded-full overflow-hidden grid place-items-center bg-brand-100 text-brand-700 text-xs font-semibold shrink-0">
          {photoUrl ? <img src={photoUrl} alt="" className="w-full h-full object-cover" /> : member?.[0]?.toUpperCase()}
        </span>
        <Icon name="chevron" className={`w-3.5 h-3.5 text-ink-400 transition-transform ${open ? 'rotate-90' : ''}`} />
      </button>
      {open && (
        <div className="dropdown-panel absolute right-0 top-full pt-2 z-40">
          <div className="w-60 rounded-xl border border-ink-200 bg-white shadow-xl shadow-ink-900/10 p-2">
            <div className="px-3 py-2 mb-1 border-b border-ink-100">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-ink-400">Editing as</p>
              <p className="text-sm font-semibold text-ink-900 truncate">{studentFullName(member)}</p>
            </div>
            <Link
              to="/"
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink-600 hover:bg-ink-50 hover:text-ink-900 transition-colors"
            >
              <Icon name="arrowRight" className="w-4 h-4 shrink-0 opacity-70" /> View Public Portfolio
            </Link>
            <button
              type="button"
              onClick={onLogout}
              className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-left text-ink-600 hover:bg-ink-50 hover:text-ink-900 transition-colors"
            >
              <Icon name="close" className="w-4 h-4 shrink-0 opacity-70" /> Exit Edit Mode
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

const mobileLinkClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] font-medium transition-colors ${
    isActive ? 'bg-brand-50 text-brand-800' : 'text-ink-700 hover:bg-ink-50'
  }`

function MobileMenu({ onClose, member, photoUrl, onLogout }) {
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
          <NavLink to="/studio" end className={mobileLinkClass}><Icon name="home" />Home</NavLink>
          <NavLink to="/studio/rotation-overview" className={mobileLinkClass}><Icon name="compass" />Rotation Overview</NavLink>
          <NavLink to="/studio/case-log-census" className={mobileLinkClass}><Icon name="table" />Case Log</NavLink>

          <button type="button" onClick={() => setDeptOpen((v) => !v)} className={`w-full ${mobileLinkClass({ isActive: false })}`}>
            <Icon name="layers" />
            <span className="flex-1 text-left">Departments</span>
            <Icon name="chevron" className={`w-4 h-4 transition-transform ${deptOpen ? 'rotate-90' : ''}`} />
          </button>
          {deptOpen && (
            <div className="ml-4 pl-4 border-l border-ink-200 space-y-1">
              {departments.map((d) => (
                <NavLink key={d.slug} to={`/studio/departments/${d.slug}`} className={mobileLinkClass}>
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

          <NavLink to="/studio/individual-contribution" className={mobileLinkClass}><Icon name="users" />Individual Contribution</NavLink>
        </nav>
        <div className="px-4 py-4 border-t border-ink-200 space-y-2">
          <div className="flex items-center justify-between gap-2 text-sm">
            <div className="flex items-center gap-2 min-w-0">
              <span className="shrink-0 w-6 h-6 rounded-full overflow-hidden grid place-items-center bg-brand-100 text-brand-700 text-[11px] font-semibold">
                {photoUrl ? <img src={photoUrl} alt="" className="w-full h-full object-cover" /> : member?.[0]?.toUpperCase()}
              </span>
              <p className="text-ink-600 truncate">Editing as <span className="font-semibold text-ink-900">{studentFullName(member)}</span></p>
            </div>
            <button type="button" onClick={onLogout} className="shrink-0 text-xs font-medium text-ink-500 hover:text-brand-700">Exit</button>
          </div>
          <Link to="/" className="flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-brand-700">
            <Icon name="arrowRight" className="w-3.5 h-3.5" /> View Public Portfolio
          </Link>
        </div>
      </aside>
    </div>
  )
}

/** Blocks Studio access until a roster surname is typed in. This is an
 * identity gate, not real authentication — it exists to remember who's
 * editing and label their entries, not to lock anyone out. */
function MemberGate({ onSubmit }) {
  const [value, setValue] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    const matched = onSubmit(value)
    if (!matched) setError('Surname not recognized. Check the spelling and try again.')
  }

  return (
    <div className="min-h-screen grid place-items-center px-4 bg-paper-50">
      <div className="w-full max-w-sm relative rounded-2xl border border-ink-200 bg-white overflow-hidden shadow-sm shadow-ink-900/5 p-6 sm:p-8 space-y-4">
        <span className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-accent-500 via-brand-500 to-brand-700" />
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent-700 mb-2">Edit Mode</p>
          <p className="font-display text-lg font-semibold text-ink-900">Who's editing?</p>
          <p className="text-sm text-ink-500 mt-1">
            Type your surname to edit the portfolio with your own answers and findings.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            autoFocus
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              setError('')
            }}
            placeholder="e.g. Suarez"
            className="field-input"
          />
          {error && <p className="text-xs text-red-600">{error}</p>}
          <button
            type="submit"
            className="w-full rounded-lg bg-gradient-to-b from-brand-600 to-brand-700 text-white text-sm font-medium py-2 hover:from-brand-700 hover:to-brand-800 transition-colors"
          >
            Continue
          </button>
        </form>
        <Link to="/" className="block text-center text-xs text-ink-400 hover:text-ink-600">
          ← Back to Public Portfolio
        </Link>
      </div>
    </div>
  )
}

/** Shell for Studio (the edit tool): a light, sticky editorial top nav —
 * the same shape as the public shell's (src/components/PortfolioLayout.jsx)
 * — rather than a dark sidebar, so neither shell reads as a straight reskin
 * of the other group's fork. Kept as its own file, deliberately duplicating
 * the nav/dropdown pattern instead of sharing it, so Studio can keep
 * changing without risking the public site. */
export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { member, login, logout } = useCurrentMember()
  const { rows: contributionRows } = useSupabaseTable('individual_contributions', { orderBy: 'student_name', ascending: true })

  if (!member) {
    return <MemberGate onSubmit={login} />
  }

  const photoUrl = contributionRows.find((r) => r.student_name === member)?.photo_url

  return (
    <div className="min-h-screen flex flex-col">
      <header className="site-nav no-print sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/studio" className="flex items-center gap-2.5 min-w-0 shrink-0">
            <LogoMark />
            <div className="leading-tight min-w-0">
              <p className="font-display font-semibold text-[15px] text-ink-900 whitespace-nowrap">Clinical Portfolio</p>
              <p className="text-[11px] text-ink-400 truncate max-w-[10rem]">{GROUP_NAME} · Edit Mode</p>
            </div>
          </Link>

          <DesktopNav />

          <div className="flex items-center gap-2 shrink-0">
            <UserMenu member={member} photoUrl={photoUrl} onLogout={logout} />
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

      {mobileOpen && <MobileMenu onClose={() => setMobileOpen(false)} member={member} photoUrl={photoUrl} onLogout={logout} />}

      <main className="flex-1 min-w-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
          <Outlet />
        </div>
      </main>

      <footer className="border-t border-ink-200 mt-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 text-xs text-ink-400">
          {SCHOOL_NAME}
        </div>
      </footer>
    </div>
  )
}
