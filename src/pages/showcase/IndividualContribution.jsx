import { Link } from 'react-router-dom'
import PageHero from '../../components/PageHero'
import Reveal from '../../components/Reveal'
import { LoadState } from '../../components/ui'
import { useSupabaseTable } from '../../lib/useSupabaseTable'
import { GROUP_MEMBERS, GROUP_NAME, studentFullName } from '../../data/group'

/** Cards only show a name and photo — the actual contribution content (cases
 * logged plus any written reflection) lives on that student's own detail
 * page, same click-through-to-a-page pattern as Selected Case Reflections.
 * Photos come from the member_photos table, uploaded from each member's
 * own card on Studio's Individual Contribution page. */
function MemberCard({ name, photoUrl, to }) {
  return (
    <Link
      to={to}
      className="w-full text-left rounded-2xl border border-ink-200/70 bg-white card-shadow card-shadow-hover p-5 sm:p-6 block"
    >
      <div className="flex items-center gap-3">
        {photoUrl ? (
          <img src={photoUrl} alt="" className="shrink-0 w-11 h-11 rounded-full object-cover" />
        ) : (
          <div className="shrink-0 w-11 h-11 grid place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white font-display font-semibold">
            {name?.[0]?.toUpperCase()}
          </div>
        )}
        <p className="font-display text-base font-semibold text-ink-900">{name}</p>
      </div>
    </Link>
  )
}

// One card per roster member (GROUP_MEMBERS is already surname-alphabetical),
// not per individual_contributions row — otherwise a student who hasn't
// submitted a reflection yet would be missing from this page entirely.
export default function IndividualContribution() {
  const { rows: photoRows, status, error } = useSupabaseTable('member_photos', { orderBy: 'member_name', ascending: true })
  const photoByName = Object.fromEntries(photoRows.map((r) => [r.member_name, r.photo_url]))

  return (
    <div>
      <PageHero
        eyebrow="Individual Contribution"
        title="Individual Contribution"
        description={`What each student in ${GROUP_NAME} contributed to this rotation.`}
      />

      <LoadState status={status} error={error}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {GROUP_MEMBERS.map((surname, i) => (
            <Reveal key={surname} delay={i * 50}>
              <MemberCard
                name={studentFullName(surname)}
                photoUrl={photoByName[surname]}
                to={`/individual-contribution/${encodeURIComponent(surname)}`}
              />
            </Reveal>
          ))}
        </div>
      </LoadState>
    </div>
  )
}
