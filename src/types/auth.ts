export type UserRole = 'STUDENT' | 'FACULTY';

export type Permission =
  | 'view:today_timetable'
  | 'view:weekly_timetable'
  | 'view:notifications'
  | 'export:pdf'
  | 'manage:disruptions'
  | 'manage:timetable'
  | 'manage:faculty_availability'
  | 'view:history';

export type FacultyViewId =
  | 'overview'
  | 'rescue'
  | 'timetable'
  | 'weekly'
  | 'notifications'
  | 'history';

export type StudentViewId = 'today' | 'weekly' | 'updates';

export interface UserSession {
  id: string;
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  department: string;
  batch?: 'SY-A' | 'SY-B';
  designation?: string;
  token: string;
  signedInAt: string;
}

export interface LoginCredentials {
  role: UserRole;
  identifier: string; // Email or User ID
  password: string;
}

export interface AuthResult<T = UserSession> {
  ok: boolean;
  data?: T;
  error?: string;
}

export const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  STUDENT: [
    'view:today_timetable',
    'view:weekly_timetable',
    'view:notifications',
    'export:pdf',
  ],
  FACULTY: [
    'view:today_timetable',
    'view:weekly_timetable',
    'view:notifications',
    'export:pdf',
    'manage:disruptions',
    'manage:timetable',
    'manage:faculty_availability',
    'view:history',
  ],
} as const;

export const FACULTY_ROUTES: readonly FacultyViewId[] = [
  'overview',
  'rescue',
  'timetable',
  'weekly',
  'notifications',
  'history',
] as const;

export const STUDENT_ROUTES: readonly StudentViewId[] = [
  'today',
  'weekly',
  'updates',
] as const;

export class AuthorizationError extends Error {
  public readonly permission: Permission;
  public readonly role: UserRole | 'ANONYMOUS';

  constructor(permission: Permission, role: UserRole | 'ANONYMOUS') {
    super(`Access denied: role "${role}" lacks permission "${permission}".`);
    this.name = 'AuthorizationError';
    this.permission = permission;
    this.role = role;
  }
}
