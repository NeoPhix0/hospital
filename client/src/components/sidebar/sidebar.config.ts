import type { UserRole } from '../../types/userRole';

export interface SidebarLink {
  label: string;
  path: string;
}

export const sidebarConfig: Record<UserRole, SidebarLink[]> = {
  ADMIN: [
    { label: 'Tableau de bord', path: '/admin' },
    { label: 'Établissements', path: '/admin/establishments' },
    { label: 'Utilisateurs', path: '/admin/users' },
    { label: 'Rapports', path: '/admin/reports' },
  ],

  DOCTOR: [
    { label: 'Tableau de bord', path: '/doctor' },
    { label: 'Candidatures', path: '/doctor/applications' },
    { label: 'Évaluations', path: '/doctor/evaluations' },
  ],

  STUDENT: [
    { label: 'Tableau de bord', path: '/student'},
    { label: 'Stages', path: '/student/internships' },
    { label: 'Documents', path: '/student/documents' },
    { label: 'Candidatures', path: '/student/applications' },
    { label: 'Évaluations', path: '/student/evaluations' },
    { label: 'Profil', path: '/student/profile' },
  ],

  HOSPITAL: [
    { label: 'Tableau de bord', path: '/hospital' },
    { label: 'Services', path: '/hospital/services' },
    { label: 'Stages', path: '/hospital/internships' },
    { label: 'Candidatures', path: '/hospital/applications' },
  ],
};
