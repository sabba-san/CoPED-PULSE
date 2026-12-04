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
  'uum-ai-llm': 'web-18',
  'uum-cs-python': 'web-18',
  'uum-maritime-cyber': 'web-15',
  'uum-capm-prep': 'web-16',
  'uum-data-literacy': 'web-17',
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
  'LLM',
  'KSSM Tingkatan 1',
  'CAPM',
  'Maritim',
];

export const POPULAR_SEARCH_TERMS = [
  'AI & LLM',
  'KSSM Tingkatan 1',
  'KSSM Tingkatan 4',
  'Matematik Tambahan',
  'KSSR',
  'CAPM',
  'Maritim',
  'OBE',
];

export const PATHWAY_CATEGORIES = [
  { id: 'tech-ai', label: 'AI, Tech & Cyber' },
  { id: 'business-pm', label: 'Leadership & Education' },
  { id: 'school-exam', label: 'KSSM & KSSR Mathematics' },
];

export const PATHWAY_ROLES = [
  {
    id: 'role-ai-llm',
    categoryId: 'tech-ai',
    title: 'Jurutera Prompt & AI Organisasi',
    chipLabel: 'AI & LLM Specialist',
    credentialLabel: 'UUM CoPED Micro-Credential',
    durationLabel: '6 hrs',
    summary:
      'Kuasai asas kecerdasan buatan, mekanik LLM, kejuruteraan prompt profesional, dan RAG untuk automasi kerja harian.',
    starterCourseId: 'web-18',
    courseIds: ['web-18', 'web-14'],
    keywords: 'ai llm generative prompt engineering rag artificial intelligence',
  },
  {
    id: 'role-cyber-jlm',
    categoryId: 'tech-ai',
    title: 'Pegawai Keselamatan Siber Maritim (JLM)',
    chipLabel: 'Maritime Cyber',
    credentialLabel: 'JLM · UUM CoPED Certificate',
    durationLabel: '4 hrs',
    summary:
      'Lindungi sistem VTS, navigasi kapal, dan infrastruktur data maritim mengikut piawaian IMO serta protokol tindak balas insiden.',
    starterCourseId: 'web-15',
    courseIds: ['web-15', 'web-18'],
    keywords: 'maritime cybersecurity jlm imo vts phishing incident response',
  },
  {
    id: 'role-project-capm',
    categoryId: 'business-pm',
    title: 'Penyelaras Projek Profesional (CAPM®)',
    chipLabel: 'CAPM® Project',
    credentialLabel: 'CAPM® Exam Prep · UUM',
    durationLabel: '4 hrs',
    summary:
      'Sediakan diri untuk pensijilan CAPM® dengan penguasaan PMBOK®, pengurusan skop, jadual, kos, dan metodologi tangkas.',
    starterCourseId: 'web-16',
    courseIds: ['web-16', 'web-17'],
    keywords: 'capm project management pmbok agile leadership obe pedagogy',
  },
  {
    id: 'role-obe-educator',
    categoryId: 'business-pm',
    title: 'Pendidik Digital & OBE (MQA)',
    chipLabel: 'OBE & Pedagogy',
    credentialLabel: 'UUM CoPED Educator Cert',
    durationLabel: '3 hrs',
    summary:
      'Reka bentuk kurikulum berasaskan hasil (CLO/PLO), penjajaran konstruktif, dan penilaian digital berimpak tinggi.',
    starterCourseId: 'web-17',
    courseIds: ['web-17', 'web-18'],
    keywords: 'obe outcome based education pedagogy bloom taxonomy mqa',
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
    id: 'role-kssr-math',
    categoryId: 'school-exam',
    title: 'Asas Matematik KSSR (Tahun 1 - 3)',
    chipLabel: 'KSSR Tahun 1 - 3',
    credentialLabel: 'Sijil KSSR · KPM',
    durationLabel: '9 Modul',
    summary:
      'Bina asas nombor hingga 100, pecahan, wang, masa, ukuran metrik, prisma, dan data untuk murid Tahap 1.',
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
    mediaLabel: mod.videoUrl ? 'Video & Notes' : 'Module',
    keywords: `${mod.title} ${mod.desc} ${course.title} ${course.topic}`.toLowerCase(),
  }))
);

export const INITIAL_CERTIFICATES = [
  {
    id: 'cert-uum-15',
    courseId: 'web-15',
    title: 'Keselamatan Siber & Perlindungan Data Maritim Lanjutan (JLM)',
    issuer: 'UUM CoPED & Jabatan Laut Malaysia',
    completedAt: '18 Nov 2026',
    grade: '100%',
    verifyCode: 'UUM-JLM-9984',
  },
  {
    id: 'cert-kssm-22',
    courseId: 'web-22',
    title: 'Matematik Tingkatan 1 KSSM: Nombor Nisbah, Ungkapan Algebra & Persamaan Linear',
    issuer: 'Pusat STEM · KSSM KPM · CoPED PULSE',
    completedAt: '30 Nov 2026',
    grade: '100%',
    verifyCode: 'KSSM-T1-4102',
  },
];
