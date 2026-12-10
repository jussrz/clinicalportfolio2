import { studentFullName } from '../data/group'

export function roleLabel(row) {
  if (row.student_assignments?.length) {
    return row.student_assignments
      .map((assignment) => {
        if (!assignment.student_role) return ''
        const role = assignment.student_role_detail
          ? `${assignment.student_role} (${assignment.student_role_detail})`
          : assignment.student_role
        return `${studentFullName(assignment.student_name)}: ${role}`
      })
      .filter(Boolean)
      .join('; ')
  }
  if (!row.student_role) return ''
  return row.student_role_detail ? `${row.student_role} (${row.student_role_detail})` : row.student_role
}

export function assignedStudentsLabel(row) {
  const assignments = row.student_assignments?.length
    ? row.student_assignments
    : row.student_assigned
      ? [{ student_name: row.student_assigned }]
      : []
  return assignments.map(({ student_name }) => studentFullName(student_name)).join(', ')
}
