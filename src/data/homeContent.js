// Editable Home-page copy, stored in department_notes under the pseudo
// department 'home' (see supabase/schema.sql — department is a plain text
// column, not constrained to actual rotation departments).
export const HOME_SECTION_KEYS = ['intro_1', 'intro_2', 'purpose_items', 'purpose_closing']

// purpose_items is stored as a JSON array string (department_notes.content is
// a single text column).
export function parsePurposeItems(raw) {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}
