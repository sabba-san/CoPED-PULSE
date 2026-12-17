// Release builds (vite build) ship without demo accounts unless built with VITE_DEMO_MODE=true;
// dev server keeps them unless VITE_DEMO_MODE=false. Constant-folded so the password is stripped.
export const DEMO_MODE = import.meta.env.PROD
  ? import.meta.env.VITE_DEMO_MODE === 'true'
  : import.meta.env.VITE_DEMO_MODE !== 'false';

export const DEMO_PASSWORD = DEMO_MODE ? 'coped2026' : '';

export const DEMO_ACCOUNTS = [
  {
    id: 't1',
    label: 'KSSM · Tingkatan 1',
    name: 'Ahmad Abbas',
    email: 'ahmad.t1@moe-dl.edu.my',
    phone: '+60 13-701 4420',
    password: DEMO_PASSWORD,
    roleLabel: 'Pelajar KSSM · Tingkatan 1',
    role: 'learner',
    audience: 'school',
    defaultCourseId: 'web-22',
    streak: 5,
  },
  {
    id: 't4',
    label: 'KSSM · Tingkatan 4',
    name: 'Aisyah Nur',
    email: 'aisyah.t4@moe-dl.edu.my',
    phone: '+60 19-612 3308',
    password: DEMO_PASSWORD,
    roleLabel: 'Pelajar KSSM · Tingkatan 4',
    role: 'learner',
    audience: 'school',
    defaultCourseId: 'web-23',
    streak: 4,
  },
  {
    id: 'ai',
    label: 'Career · Generative AI',
    name: 'Nadia Rahman',
    email: 'nadia.rahman@uum.edu.my',
    phone: '+60 12-482 9104',
    password: DEMO_PASSWORD,
    roleLabel: 'Enrolled Learner · UUM CoPED',
    role: 'learner',
    audience: 'career',
    defaultCourseId: 'web-18',
    streak: 7,
  },
  {
    id: 'capm',
    label: 'Career · CAPM® Prep',
    name: 'Faizal Rosli',
    email: 'faizal.rosli@uum.edu.my',
    phone: '+60 16-841 2290',
    password: DEMO_PASSWORD,
    roleLabel: 'Professional Learner · UUM CoPED',
    role: 'learner',
    audience: 'career',
    defaultCourseId: 'web-16',
    streak: 6,
  },
  {
    id: 'instructor',
    label: 'Instructor · UUM CoPED',
    name: 'Irdina Athielia',
    email: 'irdina.athielia@uum.edu.my',
    phone: '+60 4-928 3100',
    password: DEMO_PASSWORD,
    roleLabel: 'Instructor · UUM CoPED',
    role: 'instructor',
    audience: 'career',
    defaultCourseId: null,
    streak: 0,
  },
];

export const INSTRUCTOR_ROLES = ['instructor', 'staff', 'admin'];

export function isInstructorRole(role) {
  return INSTRUCTOR_ROLES.includes(role);
}
