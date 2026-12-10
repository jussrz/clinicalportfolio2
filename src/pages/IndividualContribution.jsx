import { useState } from 'react'
import { Button, Field, LoadState } from '../components/ui'
import PageHero from '../components/PageHero'
import { DepartmentReflectionCard, hasAnyReflection, hasDeptReflection, REFLECTION_PROMPTS } from '../components/DepartmentReflectionCard'
import { useSupabaseTable } from '../lib/useSupabaseTable'
import { useSupabaseRecord } from '../lib/useSupabaseRecord'
import { useCurrentMember } from '../lib/useCurrentMember'
import { useIndividualCases } from '../lib/useIndividualCases'
import { initials, uploadAvatar } from '../lib/avatar'
import { underlinedField } from '../lib/pdf'
import { formatDateRange } from '../lib/date'
import { supabase } from '../lib/supabase'
import { departments } from '../data/departments'
import { GROUP_MEMBERS, SCHOOL_NAME_SHORT, ROTATION_LABEL, studentFullName } from '../data/group'

// One-page "STUDENT REFLECTION" form per student, matching the paper
// template this replaces: letterhead, underlined header fields, then each
// department's four reflection questions in full (only departments with an
// answer are included).
async function exportStudentReflectionPdf(surname, row, groupInfo, reflections) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const marginX = 54
  const maxWidth = pageWidth - marginX * 2
  let y = 56

  function ensureRoom(next) {
    if (y + next > pageHeight - 56) {
      doc.addPage()
      y = 56
    }
  }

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
  underlinedField(doc, 'Name of Student:', studentFullName(surname), marginX, y, pageWidth - marginX - 40)
  y += 22
  underlinedField(doc, 'Year Level / Section:', row?.year_level_section || '', marginX, y, pageWidth - marginX - 40)
  y += 22
  underlinedField(doc, 'Group:', groupInfo.group_name || '', marginX, y, 280)
  y += 22
  underlinedField(doc, 'Rotation Block:', groupInfo.rotation_block || '', marginX, y, 280)
  y += 22
  underlinedField(doc, 'Inclusive Dates:', formatDateRange(groupInfo.inclusive_date_start, groupInfo.inclusive_date_end), marginX, y, 320)
  y += 36

  const answeredDepartments = departments
    .map((dept) => ({ dept, reflection: reflections.find((r) => r.department === dept.slug) }))
    .filter(({ reflection }) => hasDeptReflection(reflection))

  answeredDepartments.forEach(({ dept, reflection }) => {
    ensureRoom(30)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11.5)
    doc.text(dept.name, marginX, y)
    y += 18

    REFLECTION_PROMPTS.forEach(([key, label]) => {
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10.5)
      const labelLines = doc.splitTextToSize(`${label}:`, maxWidth)
      ensureRoom(labelLines.length * 14 + 14)
      doc.text(labelLines, marginX, y)
      y += labelLines.length * 14
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(10)
      const lines = doc.splitTextToSize(reflection[key] || '—', maxWidth)
      ensureRoom(lines.length * 14 + 10)
      doc.text(lines, marginX, y)
      y += lines.length * 14 + 14
    })
    y += 12
  })

  if (answeredDepartments.length === 0) {
    doc.setFont('helvetica', 'italic')
    doc.setFontSize(10)
    doc.text('No department reflections recorded yet.', marginX, y)
  }

  doc.save(`${surname.toLowerCase()}_reflection.pdf`)
}

/** Cases a student contributed to aren't typed by hand — they're read live
 * off the Group Case Log Census via its student assignments, keyed by the same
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

/** Year Level / Section doesn't vary by department, so it lives on the
 * student's own row and saves independently of any department card. */
function YearLevelField({ value: initialValue, onSave }) {
  const [value, setValue] = useState(initialValue || '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const dirty = value !== (initialValue || '')

  async function handleSave() {
    setSaving(true)
    setError(null)
    const { error } = await onSave(value)
    setSaving(false)
    if (error) setError(error.message)
  }

  return (
    <div>
      <Field label="Year Level / Section" value={value} onChange={(e) => setValue(e.target.value)} />
      {dirty && (
        <div className="flex items-center gap-2 mt-2">
          <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
          {error && <p className="text-sm text-red-600">Failed to save: {error}</p>}
        </div>
      )}
    </div>
  )
}

/** Inline file-upload editor for this card's own photo — uploads via the
 * shared avatars bucket (see src/lib/avatar.js), one file per student. */
function PhotoEditor({ surname, hasPhoto, onSave, onRemove, onCancel }) {
  const [uploading, setUploading] = useState(false)
  const [removing, setRemoving] = useState(false)
  const [error, setError] = useState(null)
  const busy = uploading || removing

  async function handleFileChange(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    setError(null)
    const { url, error: uploadError } = await uploadAvatar(file, surname)
    if (uploadError) {
      setUploading(false)
      setError(uploadError.message)
      return
    }
    const { error: saveError } = await onSave(url)
    setUploading(false)
    if (saveError) {
      setError(saveError.message)
      return
    }
  }

  async function handleRemove() {
    setRemoving(true)
    setError(null)
    const { error: removeError } = await onRemove()
    setRemoving(false)
    if (removeError) {
      setError(removeError.message)
    }
  }

  return (
    <div className="mt-4 pt-4 border-t border-ink-100 space-y-3">
      <input
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        disabled={busy}
        className="block w-full text-sm text-ink-600 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-brand-700 hover:file:bg-brand-100 disabled:opacity-50"
      />
      {uploading && <p className="text-xs text-ink-400">Uploading photo…</p>}
      {removing && <p className="text-xs text-ink-400">Removing photo…</p>}
      {error && <p className="text-sm text-red-600">Failed: {error}</p>}
      <div className="flex gap-2">
        <Button variant="outline" onClick={onCancel} disabled={busy}>Close</Button>
        {hasPhoto && (
          <Button variant="outline" onClick={handleRemove} disabled={busy}>Remove photo</Button>
        )}
      </div>
    </div>
  )
}

/** One card per roster member (not per submitted row) — everyone shows up
 * from day one. Only the currently signed-in member's own card (see
 * useCurrentMember, the surname gate on Studio) gets edit affordances; the
 * name itself is never editable since it's the roster, not free text. */
function ContributionCard({ surname, row, groupInfo, reflections, canEdit, onSaveReflection, onSaveYearLevel, onSavePhoto, onRemovePhoto }) {
  const [editingPhoto, setEditingPhoto] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [openDept, setOpenDept] = useState(null)
  const answered = hasAnyReflection(reflections)

  async function handleExport() {
    setExporting(true)
    try {
      await exportStudentReflectionPdf(surname, row, groupInfo, reflections)
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="bg-white border border-ink-200 rounded-2xl shadow-sm p-5 sm:p-7">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative shrink-0">
            {row?.photo_url ? (
              <img src={row.photo_url} alt="" className="w-11 h-11 rounded-full object-cover" />
            ) : (
              <div className="w-11 h-11 grid place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white font-display font-semibold">
                {initials(studentFullName(surname))}
              </div>
            )}
            {canEdit && (
              <button
                type="button"
                onClick={() => setEditingPhoto((v) => !v)}
                aria-label={row?.photo_url ? 'Change photo' : 'Add photo'}
                className="absolute -bottom-1 -right-1 w-5 h-5 grid place-items-center rounded-full bg-white border border-ink-200 text-ink-500 hover:text-brand-700 cursor-pointer shadow-sm"
              >
                +
              </button>
            )}
          </div>
          <p className="font-display text-[15px] font-semibold text-ink-800">{studentFullName(surname)}</p>
        </div>
        {canEdit && answered && (
          <button type="button" onClick={handleExport} disabled={exporting} className="text-xs font-medium text-brand-700 hover:text-brand-800 px-2 py-1 shrink-0">
            {exporting ? 'Exporting…' : 'Export PDF'}
          </button>
        )}
      </div>

      {canEdit && editingPhoto && (
        <PhotoEditor
          surname={surname}
          hasPhoto={!!row?.photo_url}
          onSave={async (url) => {
            const result = await onSavePhoto(url)
            if (!result.error) setEditingPhoto(false)
            return result
          }}
          onRemove={async () => {
            const result = await onRemovePhoto()
            if (!result.error) setEditingPhoto(false)
            return result
          }}
          onCancel={() => setEditingPhoto(false)}
        />
      )}

      <div className="mt-3">
        <CasesLoggedList studentName={surname} />
      </div>

      <div className="space-y-4 pt-4 mt-4 border-t border-ink-100">
        <p className="text-sm font-semibold text-ink-900">Student Reflection</p>
        {canEdit && (
          <div className="text-sm text-ink-500 space-y-0.5">
            <p><span className="font-semibold text-ink-700">Name of Student:</span> {studentFullName(surname)}</p>
            <p><span className="font-semibold text-ink-700">Group:</span> {groupInfo.group_name || '—'}</p>
            <p><span className="font-semibold text-ink-700">Rotation Block:</span> {groupInfo.rotation_block || '—'}</p>
            <p><span className="font-semibold text-ink-700">Inclusive Dates:</span> {formatDateRange(groupInfo.inclusive_date_start, groupInfo.inclusive_date_end) || '—'}</p>
          </div>
        )}
        {canEdit ? (
          <YearLevelField value={row?.year_level_section} onSave={onSaveYearLevel} />
        ) : (
          row?.year_level_section && (
            <p className="text-sm text-ink-700"><span className="font-semibold">Year Level / Section:</span> {row.year_level_section}</p>
          )
        )}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-400 mb-2">Reflection by Department</p>
          <div className="space-y-2">
            {departments.map((dept) => (
              <DepartmentReflectionCard
                key={dept.slug}
                dept={dept}
                reflection={reflections.find((r) => r.department === dept.slug)}
                editable={canEdit}
                open={openDept === dept.slug}
                onToggle={() => setOpenDept(openDept === dept.slug ? null : dept.slug)}
                onSave={(department, patch) => onSaveReflection(department, patch)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function IndividualContribution() {
  const { rows, status, error, update, refetch } = useSupabaseTable('individual_contributions', { orderBy: 'created_at', ascending: true })
  const { rows: reflectionRows, refetch: refetchReflections } = useSupabaseTable('individual_contribution_reflections', { orderBy: 'department', ascending: true })
  const { record: groupInfo } = useSupabaseRecord('group_metadata', 1)
  const { member } = useCurrentMember()
  const [exporting, setExporting] = useState(false)

  const rowByName = Object.fromEntries(rows.map((r) => [r.student_name, r]))
  const ownRow = member ? rowByName[member] : undefined
  const ownReflections = ownRow ? reflectionRows.filter((r) => r.contribution_id === ownRow.id) : []

  // A student's row is created lazily on their first save (photo or
  // reflection), not up front — everyone still shows a card from day one
  // (see GROUP_MEMBERS.map below), it just may not have a row yet.
  async function ensureContributionRow(surname) {
    const existing = rowByName[surname]
    if (existing) return { row: existing }
    const { data, error } = await supabase.from('individual_contributions').insert({ student_name: surname }).select().single()
    if (error) return { error }
    await refetch()
    return { row: data }
  }

  async function saveReflection(surname, department, patch) {
    const { row, error } = await ensureContributionRow(surname)
    if (error) return { error }
    const { error: upsertError } = await supabase
      .from('individual_contribution_reflections')
      .upsert({ contribution_id: row.id, department, ...patch }, { onConflict: 'contribution_id,department' })
    if (!upsertError) await refetchReflections()
    return { error: upsertError }
  }

  async function saveYearLevel(surname, value) {
    const { row, error } = await ensureContributionRow(surname)
    if (error) return { error }
    return update(row.id, { year_level_section: value })
  }

  async function savePhoto(surname, url) {
    const { row, error } = await ensureContributionRow(surname)
    if (error) return { error }
    return update(row.id, { photo_url: url })
  }

  async function removePhoto(surname) {
    const { row, error } = await ensureContributionRow(surname)
    if (error) return { error }
    return update(row.id, { photo_url: null })
  }

  // Only the currently-editing student's own row gets exported — same as
  // the per-card "Export PDF" action, just reachable from the page header
  // without hunting for your card.
  async function handleExport() {
    if (!member) return
    setExporting(true)
    try {
      await exportStudentReflectionPdf(member, ownRow, groupInfo, ownReflections)
    } finally {
      setExporting(false)
    }
  }

  return (
    <div>
      <PageHero
        size="compact"
        eyebrow="Individual Contribution"
        title="Individual Contribution"
        description="Although the portfolio is submitted as a group, each student's contributions are documented here. You can only edit your own card — sign in as yourself from the nav bar if this isn't showing up."
        actions={
          <Button variant="outline" onClick={handleExport} disabled={!member || exporting}>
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
              reflections={rowByName[surname] ? reflectionRows.filter((r) => r.contribution_id === rowByName[surname].id) : []}
              canEdit={surname === member}
              onSaveReflection={(department, patch) => saveReflection(surname, department, patch)}
              onSaveYearLevel={(value) => saveYearLevel(surname, value)}
              onSavePhoto={(url) => savePhoto(surname, url)}
              onRemovePhoto={() => removePhoto(surname)}
            />
          ))}
        </div>
      </LoadState>
    </div>
  )
}
