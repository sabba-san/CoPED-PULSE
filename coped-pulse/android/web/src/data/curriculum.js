import webCoursesData from './webCourses.json';

export const ORGANIZATIONS = [
  {
    id: 'uum',
    label: 'UUM CoPED · All Access',
    shortLabel: 'UUM CoPED',
    semesterLabel: 'Semester 2026/2027 · Universiti Utara Malaysia',
    description: 'University micro-credentials, career courses, plus KSSM & KSSR study.',
  },
  {
    id: 'kpm',
    label: 'KPM School Study (KSSM & KSSR)',
    shortLabel: 'KPM School',
    semesterLabel: 'Sesi 2026/2027 · Pusat STEM & KPM',
    description: 'Focused school curriculum for exams, assignments, and visual math labs.',
  },
  {
    id: 'personal',
    label: 'Personal Career Account',
    shortLabel: 'Personal',
    semesterLabel: 'Self-Paced Track · CoPED PULSE',
    description: 'Self-paced professional courses and verifiable MQF certificates.',
  },
];

export const LEGACY_COURSE_ID_MAP = {
  'uum-capm-prep': 'web-16',
  'kssm-t1-math': 'web-22',
  'kssm-t4-math': 'web-23',
  'kssr-t2-math': 'web-20',
};

export function normalizeCourseId(id) {
  if (!id) return id;
  return LEGACY_COURSE_ID_MAP[id] || id;
}

export const COURSES = webCoursesData;

export const DEFAULT_RECENT_SEARCHES = [
  'CAPM',
  'Vibe Coding',
  'KSSM Tingkatan 1',
  'KSSR',
];

export const POPULAR_SEARCH_TERMS = [
  'CAPM',
  'Vibe Coding',
  'KSSM Tingkatan 1',
  'KSSM Tingkatan 4',
  'KSSM Tingkatan 5',
  'Matematik Tambahan',
  'KSSR',
];

export const PATHWAY_CATEGORIES = [
  { id: 'business-pm', label: 'Project Management (CAPM®)' },
  { id: 'tech-ai', label: 'Vibe Coding & Tech' },
  { id: 'school-exam', label: 'KSSM & KSSR Mathematics' },
];

export const PATHWAY_ROLES = [
  {
    id: 'role-project-capm',
    categoryId: 'business-pm',
    title: 'Penyelaras Projek Profesional (CAPM®)',
    chipLabel: 'CAPM® Project',
    credentialLabel: 'CAPM® Exam Prep · UUM',
    durationLabel: '2 hrs',
    summary:
      'Sediakan diri untuk pensijilan CAPM® merangkumi 4 domain rasmi PMI: asas pengurusan projek, prediktif, Agile, dan analisis perniagaan.',
    starterCourseId: 'web-16',
    courseIds: ['web-16'],
    keywords: 'capm project management pmbok agile predictive business analysis pmi',
  },
  {
    id: 'role-vibe-coding',
    categoryId: 'tech-ai',
    title: 'Pembangun Prototaip Pantas (Vibe Coding)',
    chipLabel: 'Vibe Coding',
    credentialLabel: 'UUM CoPED Open Certificate',
    durationLabel: '2 hrs',
    summary:
      'Bina prototaip aplikasi web dan mudah alih dengan pantas menggunakan aliran kerja Vibe Coding, spesifikasi jelas, dan semakan selamat.',
    starterCourseId: 'web-25',
    courseIds: ['web-25'],
    keywords: 'vibe coding ai prototyping prompting debugging software builder',
  },
  {
    id: 'role-form1-math',
    categoryId: 'school-exam',
    title: 'Penguasaan Matematik KSSM Tingkatan 1',
    chipLabel: 'KSSM Tingkatan 1',
    credentialLabel: 'Sijil KSSM · KPM',
    durationLabel: '13 Bab',
    summary:
      'Lengkapkan kesemua 13 bab Matematik Tingkatan 1 daripada Nombor Nisbah, Algebra, Persamaan Linear hingga Teorem Pythagoras.',
    starterCourseId: 'web-22',
    courseIds: ['web-22'],
    keywords: 'kssm tingkatan 1 matematik algebra persamaan linear nombor nisbah',
  },
  {
    id: 'role-spm-math',
    categoryId: 'school-exam',
    title: 'Kecemerlangan Matematik & Add Math Tingkatan 4',
    chipLabel: 'KSSM Tingkatan 4',
    credentialLabel: 'Sijil KSSM · KPM',
    durationLabel: '20 Bab',
    summary:
      'Kuasai Fungsi Kuadratik, Asas Nombor, Penaakulan Logik, serta Matematik Tambahan (Indeks, Janjang, Vektor & Kalkulus asas).',
    starterCourseId: 'web-23',
    courseIds: ['web-23', 'web-24'],
    keywords: 'kssm tingkatan 4 spm matematik tambahan kuadratik asas nombor janjang vektor',
  },
  {
    id: 'role-form5-math',
    categoryId: 'school-exam',
    title: 'Persediaan SPM: Matematik & Add Math Tingkatan 5',
    chipLabel: 'KSSM Tingkatan 5',
    credentialLabel: 'Sijil KSSM',
    durationLabel: '16 Bab',
    summary:
      'Ubahan, matriks, insurans dan percukaian, serta pembezaan, pengamiran dan taburan kebarangkalian.',
    starterCourseId: 'web-26',
    courseIds: ['web-26', 'web-27'],
    keywords: 'kssm tingkatan 5 spm matematik tambahan ubahan matriks pembezaan pengamiran kebarangkalian',
  },
  {
    id: 'role-kssr-math',
    categoryId: 'school-exam',
    title: 'Asas Matematik KSSR (Tahun 1 - 3)',
    chipLabel: 'KSSR Tahun 1 - 3',
    credentialLabel: 'Sijil KSSR · KPM',
    durationLabel: '22 Modul',
    summary:
      'Bina asas nombor, empat operasi, pecahan, wang, masa, ukuran, bentuk dan data untuk murid Tahap 1.',
    starterCourseId: 'web-19',
    courseIds: ['web-19', 'web-20', 'web-21'],
    keywords: 'kssr tahun 1 tahun 2 tahun 3 pecahan wang masa ukuran prisma',
  },
];

export const SEARCHABLE_TOPICS = COURSES.flatMap((course) =>
  (course.syllabusModules || []).map((mod, idx) => ({
    id: `${course.id}-${mod.id}`,
    courseId: course.id,
    courseTitle: course.title,
    nodeId: mod.id,
    moduleIndex: idx,
    stage: 0,
    title: mod.title,
    duration: mod.duration,
    colorKey: course.colorKey,
    mediaKind: mod.videoUrl ? 'video' : 'notes',
    keywords: `${mod.title} ${mod.desc} ${course.title} ${course.topic}`.toLowerCase(),
  }))
);

export const INITIAL_CERTIFICATES = [];
