import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PageHero from '../../components/PageHero'
import CaseLogTable from '../../components/CaseLogTable'
import { Icon } from '../../components/Icon'
import { LoadState, Notice } from '../../components/ui'
import { DepartmentReflectionCard } from '../../components/DepartmentReflectionCard'
import { useSupabaseTable } from '../../lib/useSupabaseTable'
import { useIndividualCases } from '../../lib/useIndividualCases'
import { departments } from '../../data/departments'
import { GROUP_MEMBERS, studentFullName } from '../../data/group'

/** Top-left back navigation, above the page's own title — same placement
 * convention as the Case Study detail page's BackLink. */
function BackLink() {
  return (
    <Link
      to="/individual-contribution"
      className="inline-flex items-center gap-1.5 mb-4 text-sm font-medium text-ink-500 hover:text-brand-700 transition-colors"
    >
      <Icon name="chevron" className="w-4 h-4 rotate-180" />
      Back to Individual Contribution
    </Link>
  )
}

export default function IndividualContributionDetail() {
  const { surname } = useParams()
  const { rows, status, error } = useSupabaseTable('individual_contributions', { orderBy: 'created_at', ascending: true })
  const { rows: reflectionRows, status: reflectionsStatus } = useSupabaseTable('individual_contribution_reflections', { orderBy: 'department', ascending: true })
  const [openDept, setOpenDept] = useState(null)
  const isMember = GROUP_MEMBERS.includes(surname)
  const row = rows.find((r) => r.student_name === surname)
  const { cases } = useIndividualCases(surname)
  const reflections = row ? reflectionRows.filter((r) => r.contribution_id === row.id) : []

  return (
    <div>
      <BackLink />
      <LoadState status={status} error={error}>
        {!isMember ? (
          <Notice tone="amber" title="Student not found">
            This student's contribution card may have been removed, or the link is incorrect.
          </Notice>
        ) : (
          <>
            <PageHero
              eyebrow="Individual Contribution"
              title={studentFullName(surname)}
              description={row?.year_level_section || undefined}
              image={row?.photo_url || undefined}
              imageMinH="min-h-[280px] sm:min-h-[360px]"
              imagePosition="50% 25%"
            />

            <div className="space-y-6">
              {cases.length > 0 ? (
                <CaseLogTable rows={cases} title={`Case Logs (${cases.length} ${cases.length === 1 ? 'entry' : 'entries'})`} />
              ) : (
                <p className="text-sm text-ink-400 italic">No cases logged for this student yet.</p>
              )}

              <div className="rounded-2xl border border-ink-200/70 bg-white card-shadow p-5 sm:p-6 space-y-4">
                <p className="font-display text-base font-semibold text-ink-900">Student Reflection</p>
                {reflectionsStatus === 'loading' ? (
                  <p className="text-sm text-ink-400 animate-pulse">Loading…</p>
                ) : (
                  <div className="space-y-2">
                    {departments.map((dept) => (
                      <DepartmentReflectionCard
                        key={dept.slug}
                        dept={dept}
                        reflection={reflections.find((r) => r.department === dept.slug)}
                        editable={false}
                        open={openDept === dept.slug}
                        onToggle={() => setOpenDept(openDept === dept.slug ? null : dept.slug)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </LoadState>
    </div>
  )
}
