import type { UserRole } from '../../types/userRole';

export interface SidebarLink {
  label: string;
  path: string;
}

export const sidebarConfig: Record<UserRole, SidebarLink[]> = {
  ADMIN: [
    { label: 'Tableau de bord', path: '/admin/dashboard' },
    { label: 'Établissements', path: '/admin/establishments' },
    { label: 'Utilisateurs', path: '/admin/users' },
    { label: 'Rapports', path: '/admin/reports' },
  ],

  DOCTOR: [
    { label: 'Tableau de bord', path: '/doctor/dashboard' },
    { label: 'Candidatures', path: '/doctor/applications' },
    { label: 'Évaluations', path: '/doctor/evaluations' },
    { label: 'Profil', path: '/doctor/profile' },
  ],

  STUDENT: [
    { label: 'Tableau de bord', path: '/student/dashboard'},
    { label: 'Stages', path: '/student/internships' },
    { label: 'Documents', path: '/student/documents' },
    { label: 'Candidatures', path: '/student/applications' },
    { label: 'Évaluations', path: '/student/evaluations' },
    { label: 'Profil', path: '/student/profile' },
  ],

  HOSPITAL: [
    { label: 'Tableau de bord', path: '/hospital/dashboard' },
    { label: 'Services', path: '/hospital/services' },
    { label: 'Stages', path: '/hospital/internships' },
    { label: 'Candidatures', path: '/hospital/applications' },
  ],
};
