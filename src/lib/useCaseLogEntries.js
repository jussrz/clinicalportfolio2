import { useCallback, useEffect, useId, useState } from 'react'
import { isSupabaseConfigured, supabase } from './supabase'

const ASSIGNMENTS_TABLE = 'case_log_entry_students'

function attachAssignments(entries, assignments) {
  const assignmentsByEntry = new Map()
  for (const assignment of assignments) {
    const current = assignmentsByEntry.get(assignment.case_log_entry_id) ?? []
    current.push({
      student_name: assignment.student_name,
      student_role: assignment.student_role,
      student_role_detail: assignment.student_role_detail,
    })
    assignmentsByEntry.set(assignment.case_log_entry_id, current)
  }

  return entries.map((entry) => ({
    ...entry,
    student_assignments: assignmentsByEntry.get(entry.id) ?? (
      entry.student_assigned
        ? [{
            student_name: entry.student_assigned,
            student_role: entry.student_role,
            student_role_detail: entry.student_role_detail,
          }]
        : []
    ),
  }))
}

export function useCaseLogEntries({ orderBy = 'created_at', ascending = true } = {}) {
  const instanceId = useId()
  const [rows, setRows] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState(null)

  const refetch = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setStatus('error')
      setError('Supabase is not configured.')
      return
    }

    const [entriesResult, assignmentsResult] = await Promise.all([
      supabase.from('case_log_entries').select('*').order(orderBy, { ascending }),
      supabase.from(ASSIGNMENTS_TABLE).select('*'),
    ])
    if (entriesResult.error || assignmentsResult.error) {
      setStatus('error')
      setError(entriesResult.error?.message ?? assignmentsResult.error.message)
      return
    }

    setRows(attachAssignments(entriesResult.data ?? [], assignmentsResult.data ?? []))
    setStatus('ready')
    setError(null)
  }, [orderBy, ascending])

  useEffect(() => {
    refetch()
    if (!isSupabaseConfigured) return undefined

    const channel = supabase
      .channel(`case_log_entries_${instanceId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'case_log_entries' }, refetch)
      .on('postgres_changes', { event: '*', schema: 'public', table: ASSIGNMENTS_TABLE }, refetch)
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [instanceId, refetch])

  const save = useCallback(async (entry, id = null) => {
    if (!isSupabaseConfigured) return { error: new Error('Supabase is not configured.') }

    const assignments = entry.student_assignments ?? []
    const firstAssignment = assignments[0]
    const caseEntry = { ...entry }
    delete caseEntry.student_assignments
    const { data, error: saveError } = await supabase.rpc('save_case_log_entry', {
      p_entry: {
        ...caseEntry,
        ...(id ? { id } : {}),
        student_assigned: firstAssignment?.student_name ?? null,
        student_role: firstAssignment?.student_role ?? null,
        student_role_detail: firstAssignment?.student_role_detail ?? null,
      },
      p_assignments: assignments,
    })
    if (saveError) return { error: saveError }
    await refetch()
    return { data }
  }, [refetch])

  const insert = useCallback((entry) => save(entry), [save])
  const update = useCallback((id, patch) => save(patch, id), [save])

  const remove = useCallback(async (id) => {
    if (!isSupabaseConfigured) return { error: new Error('Supabase is not configured.') }
    const { error: deleteError } = await supabase.from('case_log_entries').delete().eq('id', id)
    if (deleteError) return { error: deleteError }
    await refetch()
    return {}
  }, [refetch])

  return { rows, status, error, refetch, insert, update, remove }
}
