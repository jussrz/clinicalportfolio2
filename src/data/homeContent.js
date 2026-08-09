// Editable Home-page copy, stored in department_notes under the pseudo
// department 'home' (see supabase/schema.sql — department is a plain text
// column, not constrained to actual rotation departments). Defaults here are
// the original hardcoded copy, shown until a Studio edit saves a row.
export const DEFAULT_INTRO_1 =
  'This portfolio documents our learning journey throughout our clinical rotations as junior medical students. It showcases our clinical experiences, patient encounters, case discussions, reflections, and the knowledge and skills we developed across different departments, including Internal Medicine, Surgery, Pediatrics, Obstetrics and Gynecology, and Family and Community Medicine.'

export const DEFAULT_INTRO_2 =
  'As a team, we are committed to lifelong learning, professionalism, ethical patient care, teamwork, and evidence-based clinical practice. Through this portfolio, we aim to demonstrate our growth in clinical reasoning, communication, and patient-centered care while preparing for the responsibilities of clerkship and future medical practice.'

export const DEFAULT_PURPOSE_ITEMS = [
  'Document our clinical exposure and learning experiences.',
  'Record important cases encountered during rotations.',
  'Reflect on our strengths, challenges, and areas for improvement.',
  'Demonstrate the development of our clinical reasoning and professional skills.',
  'Promote collaborative learning through shared reflections and discussions.',
  'Monitor our progress toward achieving the objectives of each clinical rotation.',
]

export const DEFAULT_PURPOSE_CLOSING =
  'We hope this portfolio reflects not only the knowledge we have gained but also our commitment to compassionate, ethical, and patient-centered medical practice.'

export const HOME_SECTION_KEYS = ['intro_1', 'intro_2', 'purpose_items', 'purpose_closing']

// purpose_items is stored as a JSON array string (department_notes.content is
// a single text column) — falls back to the default list if unset or empty.
export function parsePurposeItems(raw) {
  if (!raw) return DEFAULT_PURPOSE_ITEMS
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_PURPOSE_ITEMS
  } catch {
    return DEFAULT_PURPOSE_ITEMS
  }
}
