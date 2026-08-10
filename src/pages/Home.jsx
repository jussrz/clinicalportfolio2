import { useCaseStats } from '../lib/useCaseStats'
import { formatLongDate } from '../lib/date'
import { departments, HOME_HERO_GALLERY } from '../data/departments'
import { GROUP_NAME, SCHOOL_NAME } from '../data/group'
import ConfidentialityNotice from '../components/ConfidentialityNotice'
import StatTile from '../components/StatTile'
import PageHero from '../components/PageHero'
import DepartmentTile from '../components/DepartmentTile'
import Reveal from '../components/Reveal'
import { Area, EditBar, ListField, LoadState, PageActions, Section } from '../components/ui'
import { useDepartmentNotes } from '../lib/useDepartmentNotes'
import { useEditableFields } from '../lib/useEditableFields'
import { HOME_SECTION_KEYS, parsePurposeItems } from '../data/homeContent'

export default function Home() {
  const stats = useCaseStats()
  const { values, status, saveState, setSection, flush } = useDepartmentNotes('home', HOME_SECTION_KEYS)
  const { editing, draft, start, cancel, set, save, saving } = useEditableFields(values, setSection, flush)
  const current = editing ? draft : values

  const intro1 = current.intro_1 ?? ''
  const intro2 = current.intro_2 ?? ''
  const purposeClosing = current.purpose_closing ?? ''
  const purposeItems = parsePurposeItems(current.purpose_items)

  return (
    <div>
      <PageHero
        size="xl"
        eyebrow="Clinical Rotation Portfolio"
        gallery={HOME_HERO_GALLERY}
        title={
          <>
            Clinical Rotation Portfolio of <em className="font-display italic text-accent-600">{GROUP_NAME}</em>
          </>
        }
        actions={<PageActions editing={editing} onEdit={start} />}
      >
        <p className="mt-4 text-[15px] text-ink-500">{SCHOOL_NAME}</p>
      </PageHero>

      {stats.status === 'ready' && (stats.totalCases > 0 || stats.totalReflections > 0) && (
        <Reveal className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <StatTile label="Cases Logged" value={stats.totalCases} />
          <StatTile label="Reflections Written" value={stats.totalReflections} />
          <StatTile label="Departments Covered" value={`${stats.departmentsCovered}/${stats.totalDepartments}`} />
          <StatTile
            label="Most Recent Case"
            value={stats.lastDate ? formatLongDate(stats.lastDate) : '—'}
            sublabel={stats.firstDate && stats.firstDate !== stats.lastDate ? `Since ${formatLongDate(stats.firstDate)}` : undefined}
          />
        </Reveal>
      )}

      <Reveal>
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-600 mb-3">Explore by Department</p>
      </Reveal>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {departments.map((d, i) => (
          <DepartmentTile key={d.slug} dept={d} index={i} delay={i * 60} basePath="/studio/departments" />
        ))}
      </div>

      <LoadState status={status} error="Couldn't load this page's content.">
        <div className="space-y-6">
          <Reveal>
            <Section variant="showcase" title="About This Portfolio" className="space-y-4">
              {editing ? (
                <div className="space-y-4">
                  <Area label="Intro paragraph 1" value={intro1} onChange={(e) => set('intro_1', e.target.value)} minRows={4} />
                  <Area label="Intro paragraph 2" value={intro2} onChange={(e) => set('intro_2', e.target.value)} minRows={4} />
                </div>
              ) : (
                <>
                  {intro1 && <p className="text-[16px] leading-relaxed text-ink-700">{intro1}</p>}
                  {intro2 && <p className="text-[16px] leading-relaxed text-ink-700">{intro2}</p>}
                </>
              )}
            </Section>
          </Reveal>

          <Reveal>
            <Section variant="showcase" title="Purpose of the Portfolio">
              <p className="text-[15px] leading-relaxed text-ink-500 mb-6">
                This online portfolio serves as a comprehensive record of our clinical education and
                experiences during the rotation. It is designed to:
              </p>
              {editing ? (
                <ListField
                  items={purposeItems}
                  onChange={(items) => set('purpose_items', JSON.stringify(items))}
                  addLabel="Add purpose"
                />
              ) : (
                purposeItems.length > 0 && (
                  <ul className="grid sm:grid-cols-2 gap-3">
                    {purposeItems.map((item, i) => (
                      <li
                        key={i}
                        className="flex gap-3 rounded-xl border border-ink-100 bg-paper-100/60 p-3.5 text-sm leading-relaxed text-ink-700"
                      >
                        <span className="shrink-0 grid place-items-center w-6 h-6 rounded-lg bg-accent-600 text-white text-xs font-semibold">
                          {i + 1}
                        </span>
                        <span className="pt-0.5">{item}</span>
                      </li>
                    ))}
                  </ul>
                )
              )}
              {editing ? (
                <div className="mt-6">
                  <Area
                    label="Closing Statement"
                    value={purposeClosing}
                    onChange={(e) => set('purpose_closing', e.target.value)}
                    minRows={3}
                    placeholder="Write a closing statement about your team's values and commitment to patient-centered care."
                  />
                </div>
              ) : (
                purposeClosing && <p className="text-[15px] leading-relaxed text-ink-700 mt-6">{purposeClosing}</p>
              )}
              <div className="mt-6">
                <EditBar editing={editing} onCancel={cancel} onSave={save} saving={saving} saveState={saveState} />
              </div>
            </Section>
          </Reveal>

          <ConfidentialityNotice />
        </div>
      </LoadState>
    </div>
  )
}
