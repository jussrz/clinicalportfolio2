// Hero photos are free-to-use Unsplash License images (no attribution
// required), fetched at a fixed crop/width so every department banner
// loads a similarly sized asset. Chosen to avoid showing faces (patient
// privacy) and to stay clinically generic — no signage, branding, or
// architecture that reads as a specific country's healthcare system.
const unsplash = (photoId) => `https://images.unsplash.com/${photoId}?fm=jpg&q=70&w=1600&auto=format&fit=crop`

// Home hero mosaic — three faceless clinical shots (empty patient room, a
// hands-only phone check, a hands-only injection) chosen for the same
// reasons as the department images above; not from a single shoot, but
// consistent in tone (cool clinical light, no visible faces) so the collage
// still reads as one scene.
export const HOME_HERO_GALLERY = [
  unsplash('photo-1519494080410-f9aa76cb4283'),
  unsplash('photo-1576091160399-112ba8d25d1d'),
  unsplash('photo-1584515979956-d9f6e5d09982'),
]

// Studio's Home page passes a single image rather than the showcase's
// mosaic — the first gallery photo doubles as that fallback.
export const HOME_HERO_IMAGE = HOME_HERO_GALLERY[0]

export const departments = [
  {
    slug: 'internal-medicine',
    name: 'Internal Medicine',
    short: 'IM',
    blurb: 'Adult medicine, chronic disease management, ward-based care.',
    image: unsplash('photo-1584982751601-97dcc096659c'),
    logDepartment: 'Internal Medicine',
  },
  {
    slug: 'obstetrics-gynecology',
    name: 'Obstetrics and Gynecology',
    short: 'OB-Gyne',
    blurb: 'Antenatal care, labor and delivery, gynecologic conditions.',
    image: unsplash('photo-1512678080530-7760d81faba6'),
    logDepartment: 'OB-GYNE',
  },
  {
    slug: 'family-community-medicine',
    name: 'Family and Community Medicine',
    short: 'FCM',
    blurb: 'Primary care, community health, continuity of care across the lifespan.',
    image: unsplash('photo-1584515933487-779824d29309'),
    logDepartment: 'Family & Community Medicine',
  },
  {
    slug: 'surgery',
    name: 'Surgery',
    short: 'Surgery',
    blurb: 'Pre-, intra-, and post-operative care; surgical decision-making.',
    image: unsplash('photo-1516549655169-df83a0774514'),
    logDepartment: 'Surgery',
  },
  {
    slug: 'pediatrics',
    name: 'Pediatrics',
    short: 'Peds',
    // Wikimedia Commons, CC BY 2.0 — https://commons.wikimedia.org/wiki/File:Pediatric_check-up_with_a_doctor_examining_a_child%27s_abdomen_during_a_clinic_visit.jpg
    blurb: 'Well-child care, common pediatric illnesses, growth & development.',
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Pediatric_check-up_with_a_doctor_examining_a_child%27s_abdomen_during_a_clinic_visit.jpg/1920px-Pediatric_check-up_with_a_doctor_examining_a_child%27s_abdomen_during_a_clinic_visit.jpg",
    logDepartment: 'Pediatrics',
  },
]

export const departmentBySlug = (slug) => departments.find((d) => d.slug === slug)
