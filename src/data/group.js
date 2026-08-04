export const GROUP_NAME = 'Group 4'

// Full form, used on Home pages and the site footer.
export const SCHOOL_NAME = 'University of Southern Mindanao – College of Medicine'

// Abbreviated form, used where space is tight (PDF letterheads).
export const SCHOOL_NAME_SHORT = 'USM College of Medicine'

export const ROTATION_LABEL = 'Clinical Rotation – SY 2026–2027'

// Surnames as assigned on the rotation roster. First names/initials and
// per-student roles are left blank for the group to fill in.
export const GROUP_MEMBERS = [
  'Magallanes',
  'Mamaton',
  'Maniri',
  'Manuel',
  'Millanes',
  'Murray',
  'Panares',
  'Paraguya',
  'Petingco',
  'Pipikan',
  'Racines',
]

// Full names as listed on the rotation roster, keyed by surname (matches
// GROUP_MEMBERS) — used to label roster dropdowns and pre-fill per-student
// forms instead of retyping a name that's already known.
export const GROUP_MEMBER_FULL_NAMES = {
  Magallanes: 'MAGALLANES, Kayela Mae S.',
  Mamaton: 'MAMATON, Nashreen Jehan O.',
  Maniri: 'MANIRI, Sittie Alyanie A.',
  Manuel: 'MANUEL, Melric Christian G.',
  Millanes: 'MILLANES, Charlie T.',
  Murray: 'MURRAY, Sittie Hurr A.',
  Panares: 'PAÑARES, Reycel May F.',
  Paraguya: 'PARAGUYA, Dianne B.',
  Petingco: 'PETINGCO, Christian Dale D.',
  Pipikan: 'PIPIKAN, Jameel-hasheem A.',
  Racines: 'RACINES, Jovilou M.',
}

export function studentFullName(surname) {
  return GROUP_MEMBER_FULL_NAMES[surname] ?? surname
}
