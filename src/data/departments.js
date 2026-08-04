// Hero photos are free-to-use Unsplash License images (no attribution
// required), fetched at a fixed crop/width so every department banner
// loads a similarly sized asset.
const unsplash = (photoId) => `https://images.unsplash.com/${photoId}?fm=jpg&q=70&w=1600&auto=format&fit=crop`

// Home hero mosaic — three photos from the same shoot (National Cancer
// Institute's "Medical consultation" series) so the collage on the showcase
// Home page reads as one cohesive scene rather than stock images.
export const HOME_HERO_GALLERY = [
  unsplash('photo-1631217868204-db1ed6bdd224'),
  unsplash('photo-1631217868264-e5b90bb7e133'),
  unsplash('photo-1631217873436-b0fa88e71f0a'),
]

// Studio's Home page passes a single image rather than the showcase's
// mosaic — the first gallery photo doubles as that fallback.
export const HOME_HERO_IMAGE = HOME_HERO_GALLERY[0]

export const departments = [
  {
    slug: 'pediatrics',
    name: 'Pediatrics',
    short: 'Peds',
    blurb: 'Well-child care, common pediatric illnesses, growth & development.',
    image: unsplash('photo-1758691463080-30a990ef61bb'),
    logDepartment: 'Pediatrics',
  },
  {
    slug: 'internal-medicine',
    name: 'Internal Medicine',
    short: 'IM',
    blurb: 'Adult medicine, chronic disease management, ward-based care.',
    image: unsplash('photo-1631558556874-1d127211f574'),
    logDepartment: 'Internal Medicine',
  },
  {
    slug: 'obstetrics-gynecology',
    name: 'Obstetrics and Gynecology',
    short: 'OB-Gyne',
    blurb: 'Antenatal care, labor and delivery, gynecologic conditions.',
    image: unsplash('photo-1632053651899-3389100579fb'),
    logDepartment: 'OB-GYNE',
  },
  {
    slug: 'family-community-medicine',
    name: 'Family and Community Medicine',
    short: 'FCM',
    blurb: 'Primary care, community health, continuity of care across the lifespan.',
    image: unsplash('photo-1631217873430-6eabf5ee1b0e'),
    logDepartment: 'Family & Community Medicine',
  },
  {
    slug: 'surgery',
    name: 'Surgery',
    short: 'Surgery',
    blurb: 'Pre-, intra-, and post-operative care; surgical decision-making.',
    image: unsplash('photo-1579684453423-f84349ef60b0'),
    logDepartment: 'Surgery',
  },
]

export const departmentBySlug = (slug) => departments.find((d) => d.slug === slug)
