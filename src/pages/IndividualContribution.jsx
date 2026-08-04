import { useState } from 'react'
import { Area, Button, Field, LoadState } from '../components/ui'
import PageHero from '../components/PageHero'
import { Icon } from '../components/Icon'
import { useSupabaseTable } from '../lib/useSupabaseTable'
import { useSupabaseRecord } from '../lib/useSupabaseRecord'
import { useCurrentMember } from '../lib/useCurrentMember'
import { useIndividualCases } from '../lib/useIndividualCases'
import { supabase } from '../lib/supabase'
import { underlinedField } from '../lib/pdf'
import { formatDateRange } from '../lib/date'
import { GROUP_MEMBERS, SCHOOL_NAME_SHORT, ROTATION_LABEL, studentFullName } from '../data/group'

const PHOTO_BUCKET = 'member-photos'

const REFLECTION_PROMPTS = [
  ['common_cases', 'Most common cases/conditions encountered'],
  ['skills_observed', 'Skills I was able to observe or practice'],
  ['lesson_learned', 'One clinical lesson I learned from this rotation'],
  ['area_to_improve', 'One area I need to improve before clerkship'],
]

function hasReflection(row) {
  return Boolean(row && (row.year_level_section || row.common_cases || row.skills_observed || row.lesson_learned || row.area_to_improve))
}

// One-page "STUDENT REFLECTION" form per student, matching the paper
// template this replaces: letterhead, underlined header fields, then the
// four reflection questions in full.
async function exportStudentReflectionPdf(row, groupInfo) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const marginX = 54
  const maxWidth = pageWidth - marginX * 2
  let y = 56

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(13)
  doc.text('STUDENT REFLECTION', pageWidth / 2, y, { align: 'center' })
  y += 16
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text(SCHOOL_NAME_SHORT, pageWidth / 2, y, { align: 'center' })
  y += 14
  doc.text(ROTATION_LABEL, pageWidth / 2, y, { align: 'center' })
  y += 30

  doc.setFontSize(10)
  underlinedField(doc, 'Name of Student:', studentFullName(row.student_name), marginX, y, pageWidth - marginX - 40)
  y += 22
  underlinedField(doc, 'Year Level / Section:', row.year_level_section || '', marginX, y, pageWidth - marginX - 40)
  y += 22
  underlinedField(doc, 'Group:', groupInfo.group_name || '', marginX, y, 280)
  y += 22
  underlinedField(doc, 'Rotation Block:', groupInfo.rotation_block || '', marginX, y, 280)
  y += 22
  underlinedField(doc, 'Inclusive Dates:', formatDateRange(groupInfo.inclusive_date_start, groupInfo.inclusive_date_end), marginX, y, 320)
  y += 36

  REFLECTION_PROMPTS.forEach(([key, label]) => {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10.5)
    doc.text(`${label}:`, marginX, y)
    y += 16
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    const lines = doc.splitTextToSize(row[key] || '—', maxWidth)
    doc.text(lines, marginX, y)
    y += lines.length * 14 + 24
  })

  doc.save(`${(row.student_name || 'student').toLowerCase()}_reflection.pdf`)
}

function ContributionAvatar({ name, photoUrl }) {
  if (photoUrl) {
    return <img src={photoUrl} alt="" className="shrink-0 w-11 h-11 rounded-full object-cover" />
  }
  return (
    <div className="shrink-0 w-11 h-11 grid place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white font-display font-semibold">
      {name?.[0]?.toUpperCase()}
    </div>
  )
}

/** Cases a student contributed to aren't typed by hand — they're read live
 * off the Group Case Log Census via student_assigned, keyed by the same
 * roster dropdown value as this card's surname. */
function CasesLoggedList({ studentName }) {
  const { cases } = useIndividualCases(studentName)
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-ink-400 mb-1.5">Cases Logged</p>
      {cases.length > 0 ? (
        <ul className="text-sm text-ink-700 space-y-1">
          {cases.map((c) => (
            <li key={c.id}>No. {c.caseNo} — {c.patient_code || '—'}</li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-ink-300 italic">No cases logged yet.</p>
      )}
    </div>
  )
}

function ReflectionReadout({ row }) {
  return (
    <div className="space-y-3 pt-4 mt-4 border-t border-ink-100">
      <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Student Reflection</p>
      {row.year_level_section && (
        <p className="text-sm text-ink-700"><span className="font-semibold">Year Level / Section:</span> {row.year_level_section}</p>
      )}
      {REFLECTION_PROMPTS.map(([key, label]) => row[key] && (
        <div key={key}>
          <p className="text-sm font-semibold text-ink-800">{label}</p>
          <p className="text-sm text-ink-600 whitespace-pre-line mt-0.5">{row[key]}</p>
        </div>
      ))}
    </div>
  )
}

function ReflectionForm({ surname, row, groupInfo, onSave, onCancel }) {
  const [draft, setDraft] = useState({
    year_level_section: row?.year_level_section || '',
    common_cases: row?.common_cases || '',
    skills_observed: row?.skills_observed || '',
    lesson_learned: row?.lesson_learned || '',
    area_to_improve: row?.area_to_improve || '',
  })
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(null)

  async function handleSave() {
    setSaving(true)
    setSaveError(null)
    const { error } = await onSave(draft)
    setSaving(false)
    if (error) {
      setSaveError(error.message)
      return
    }
    onCancel()
  }

  return (
    <div className="space-y-4 pt-4 mt-4 border-t border-ink-100">
      <p className="text-sm font-semibold text-ink-900">Student Reflection</p>
      <div className="text-sm text-ink-500 space-y-0.5">
        <p><span className="font-semibold text-ink-700">Name of Student:</span> {studentFullName(surname)}</p>
        <p><span className="font-semibold text-ink-700">Group:</span> {groupInfo.group_name || '—'}</p>
        <p><span className="font-semibold text-ink-700">Rotation Block:</span> {groupInfo.rotation_block || '—'}</p>
        <p><span className="font-semibold text-ink-700">Inclusive Dates:</span> {formatDateRange(groupInfo.inclusive_date_start, groupInfo.inclusive_date_end) || '—'}</p>
      </div>
      <Field label="Year Level / Section" value={draft.year_level_section} onChange={(e) => setDraft({ ...draft, year_level_section: e.target.value })} />
      {REFLECTION_PROMPTS.map(([key, label]) => (
        <Area
          key={key}
          label={label}
          value={draft[key]}
          onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
          minRows={2}
        />
      ))}
      {saveError && <p className="text-sm text-red-600">Failed to save: {saveError}</p>}
      <div className="flex gap-2">
        <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : 'Save Reflection'}</Button>
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
      </div>
    </div>
  )
}

/** Inline file-upload editor for this card's own photo — uploads straight to
 * the member-photos storage bucket and hands the resulting public URL back
 * to the caller to persist, same shape as saving reflection text. */
function PhotoEditor({ surname, photoUrl, onSave, onCancel }) {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(photoUrl || '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  function handleFileChange(e) {
    const picked = e.target.files?.[0]
    if (!picked) return
    setFile(picked)
    setPreview(URL.createObjectURL(picked))
  }

  async function handleSave() {
    setSaving(true)
    setError(null)

    let url = preview
    if (file) {
      const ext = file.name.split('.').pop()
      const path = `${surname.toLowerCase()}-${Date.now()}.${ext}`
      const { error: uploadError } = await supabase.storage
        .from(PHOTO_BUCKET)
        .upload(path, file, { upsert: true, contentType: file.type })
      if (uploadError) {
        setSaving(false)
        setError(uploadError.message)
        return
      }
      url = supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl
    }

    const { error: saveError } = await onSave(url)
    setSaving(false)
    if (saveError) {
      setError(saveError.message)
      return
    }
  }

  return (
    <div className="mt-4 pt-4 border-t border-ink-100 space-y-3">
      <div className="flex items-center gap-4">
        {preview ? (
          <img src={preview} alt="" className="w-14 h-14 rounded-full object-cover shrink-0" />
        ) : (
          <div className="w-14 h-14 shrink-0 grid place-items-center rounded-full bg-ink-100 text-ink-400 text-xs text-center">
            No photo
          </div>
        )}
        <div className="flex-1 space-y-1.5">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="block w-full text-sm text-ink-600 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-brand-700 hover:file:bg-brand-100"
          />
          {preview && (
            <button type="button" onClick={() => { setFile(null); setPreview('') }} className="text-xs font-medium text-red-600 hover:text-red-700">
              Remove photo
            </button>
          )}
        </div>
      </div>
      {error && <p className="text-sm text-red-600">Failed to save: {error}</p>}
      <div className="flex gap-2">
        <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : 'Save Photo'}</Button>
        <Button variant="outline" onClick={onCancel} disabled={saving}>Cancel</Button>
      </div>
    </div>
  )
}

/** One card per roster member (not per submitted row) — everyone shows up
 * from day one. Only the currently signed-in member's own card (see
 * useCurrentMember, the surname gate on Studio) gets edit affordances; the
 * name itself is never editable since it's the roster, not free text. */
function ContributionCard({ surname, row, groupInfo, photoUrl, canEdit, onSaveReflection, onSavePhoto }) {
  const [reflecting, setReflecting] = useState(false)
  const [editingPhoto, setEditingPhoto] = useState(false)
  const [exporting, setExporting] = useState(false)

  async function handleExport() {
    setExporting(true)
    try {
      await exportStudentReflectionPdf(row, groupInfo)
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="bg-white border border-ink-200 rounded-2xl shadow-sm p-5 sm:p-7">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative shrink-0">
            <ContributionAvatar name={studentFullName(surname)} photoUrl={photoUrl} />
            {canEdit && (
              <button
                type="button"
                onClick={() => setEditingPhoto((v) => !v)}
                aria-label={photoUrl ? 'Change photo' : 'Add photo'}
                className="absolute -bottom-0.5 -right-0.5 w-5 h-5 grid place-items-center rounded-full bg-brand-600 text-white ring-2 ring-white hover:bg-brand-700 transition-colors"
              >
                <Icon name="edit" className="w-2.5 h-2.5" />
              </button>
            )}
          </div>
          <div className="min-w-0">
            <p className="font-display text-[15px] font-semibold text-ink-800">{studentFullName(surname)}</p>
          </div>
        </div>
        {canEdit && (
          <div className="flex items-center gap-1 shrink-0">
            <button type="button" onClick={() => setReflecting((v) => !v)} className="text-xs font-medium text-brand-700 hover:text-brand-800 px-2 py-1">
              {hasReflection(row) ? 'Edit Reflection' : 'Add Reflection'}
            </button>
            {hasReflection(row) && (
              <button type="button" onClick={handleExport} disabled={exporting} className="text-xs font-medium text-brand-700 hover:text-brand-800 px-2 py-1">
                {exporting ? 'Exporting…' : 'Export PDF'}
              </button>
            )}
          </div>
        )}
      </div>

      {canEdit && editingPhoto && (
        <PhotoEditor
          surname={surname}
          photoUrl={photoUrl}
          onSave={async (url) => {
            const result = await onSavePhoto(url)
            if (!result.error) setEditingPhoto(false)
            return result
          }}
          onCancel={() => setEditingPhoto(false)}
        />
      )}

      <div className="mt-3">
        <CasesLoggedList studentName={surname} />
      </div>

      {reflecting ? (
        <ReflectionForm surname={surname} row={row} groupInfo={groupInfo} onSave={onSaveReflection} onCancel={() => setReflecting(false)} />
      ) : (
        hasReflection(row) && <ReflectionReadout row={row} />
      )}
    </div>
  )
}

export default function IndividualContribution() {
  const { rows, status, error, insert, update } = useSupabaseTable('individual_contributions', { orderBy: 'created_at', ascending: true })
  const { rows: photoRows, insert: insertPhoto, update: updatePhoto } = useSupabaseTable('member_photos', { orderBy: 'member_name', ascending: true })
  const { record: groupInfo } = useSupabaseRecord('group_metadata', 1)
  const { member } = useCurrentMember()
  const [exporting, setExporting] = useState(false)

  const rowByName = Object.fromEntries(rows.map((r) => [r.student_name, r]))
  const photoRowByName = Object.fromEntries(photoRows.map((r) => [r.member_name, r]))

  const ownRow = member ? rowByName[member] : undefined

  // Only the currently-editing student's own row gets exported — same as
  // the per-card "Export PDF" action, just reachable from the page header
  // without hunting for your card.
  async function handleExport() {
    if (!ownRow) return
    setExporting(true)
    try {
      await exportStudentReflectionPdf(ownRow, groupInfo)
    } finally {
      setExporting(false)
    }
  }

  function saveReflection(surname, patch) {
    const existing = rowByName[surname]
    return existing ? update(existing.id, patch) : insert({ student_name: surname, ...patch })
  }

  function savePhoto(surname, photoUrl) {
    const existing = photoRowByName[surname]
    return existing ? updatePhoto(existing.id, { photo_url: photoUrl }) : insertPhoto({ member_name: surname, photo_url: photoUrl })
  }

  return (
    <div>
      <PageHero
        size="compact"
        eyebrow="Individual Contribution"
        title="Individual Contribution"
        description="Although the portfolio is submitted as a group, each student's contributions are documented here. You can only edit your own card — sign in as yourself from the nav bar if this isn't showing up."
        actions={
          <Button variant="outline" onClick={handleExport} disabled={!ownRow || exporting}>
            {exporting ? 'Preparing PDF…' : 'Export to PDF'}
          </Button>
        }
      />

      <LoadState status={status} error={error}>
        <div className="space-y-4">
          {GROUP_MEMBERS.map((surname) => (
            <ContributionCard
              key={surname}
              surname={surname}
              row={rowByName[surname]}
              groupInfo={groupInfo}
              photoUrl={photoRowByName[surname]?.photo_url}
              canEdit={surname === member}
              onSaveReflection={(patch) => saveReflection(surname, patch)}
              onSavePhoto={(url) => savePhoto(surname, url)}
            />
          ))}
        </div>
      </LoadState>
    </div>
  )
}
