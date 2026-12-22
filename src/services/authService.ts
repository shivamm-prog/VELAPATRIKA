import {
  AuthorizationError,
  FACULTY_ROUTES,
  ROLE_PERMISSIONS,
  STUDENT_ROUTES,
  type AuthResult,
  type FacultyViewId,
  type LoginCredentials,
  type Permission,
  type StudentViewId,
  type UserRole,
  type UserSession,
} from '../types/auth';

export const SESSION_STORAGE_KEY = 'velapatrika_session_v1';

interface DemoAccount {
  id: string;
  userId: string;
  email: string;
  password: string;
  name: string;
  role: UserRole;
  department: string;
  batch?: 'SY-A' | 'SY-B';
  designation?: string;
}

/**
 * Simulated account directory structured for drop-in replacement
 * with a real backend authentication API (e.g., REST / OAuth / Firebase Auth).
 *
 * Replace `authenticateWithDirectory` with a server `POST /api/auth/login`
 * call returning a signed JWT or session cookie when connecting a backend.
 */
const DEMO_ACCOUNTS: readonly DemoAccount[] = [
  {
    id: 'usr-stu-1',
    userId: 'SYA-101',
    email: 'ananya.sya@velapatrika.edu',
    password: 'student123',
    name: 'Ananya Deshpande',
    role: 'STUDENT',
    department: 'Computer Engineering',
    batch: 'SY-A',
    designation: 'Student · SY-A',
  },
  {
    id: 'usr-stu-2',
    userId: 'SYB-204',
    email: 'rohan.syb@velapatrika.edu',
    password: 'student123',
    name: 'Rohan Kulkarni',
    role: 'STUDENT',
    department: 'Computer Engineering',
    batch: 'SY-B',
    designation: 'Student · SY-B',
  },
  {
    id: 'usr-fac-1',
    userId: 'FAC-001',
    email: 'coordinator@velapatrika.edu',
    password: 'faculty123',
    name: 'Prof. S. Deshmukh',
    role: 'FACULTY',
    department: 'Computer Engineering',
    designation: 'Timetable Coordinator',
  },
  {
    id: 'usr-fac-2',
    userId: 'FAC-002',
    email: 'patil@velapatrika.edu',
    password: 'faculty123',
    name: 'Prof. R. Patil',
    role: 'FACULTY',
    department: 'Computer Engineering',
    designation: 'Faculty · DSA',
  },
];

export const DEMO_HINT_ACCOUNTS: Record<
  UserRole,
  { label: string; email: string; userId: string; password: string }[]
> = {
  STUDENT: [
    {
      label: 'SY-A Student',
      email: 'ananya.sya@velapatrika.edu',
      userId: 'SYA-101',
      password: 'student123',
    },
    {
      label: 'SY-B Student',
      email: 'rohan.syb@velapatrika.edu',
      userId: 'SYB-204',
      password: 'student123',
    },
  ],
  FACULTY: [
    {
      label: 'Coordinator',
      email: 'coordinator@velapatrika.edu',
      userId: 'FAC-001',
      password: 'faculty123',
    },
    {
      label: 'Faculty (Patil)',
      email: 'patil@velapatrika.edu',
      userId: 'FAC-002',
      password: 'faculty123',
    },
  ],
};

function createSessionToken(accountId: string, role: UserRole): string {
  const entropy = Math.random().toString(36).slice(2, 10);
  return `vp_${role.toLowerCase()}_${accountId}_${Date.now().toString(36)}_${entropy}`;
}

export function getStoredSession(): UserSession | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserSession;
    if (
      parsed &&
      typeof parsed.id === 'string' &&
      typeof parsed.email === 'string' &&
      typeof parsed.name === 'string' &&
      (parsed.role === 'STUDENT' || parsed.role === 'FACULTY') &&
      typeof parsed.token === 'string'
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function persistSession(session: UserSession | null): void {
  try {
    if (!session) {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } else {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage errors silently
  }
}

export async function login(credentials: LoginCredentials): Promise<AuthResult<UserSession>> {
  // Simulate realistic async auth roundtrip for smooth UX & easy backend swap
  await new Promise((resolve) => setTimeout(resolve, 280));

  const normalizedId = credentials.identifier.trim().toLowerCase();
  const password = credentials.password;

  if (!normalizedId) {
    return { ok: false, error: 'Please enter your Email or User ID.' };
  }
  if (!password) {
    return { ok: false, error: 'Please enter your password.' };
  }

  const matched = DEMO_ACCOUNTS.find(
    (acc) =>
      acc.email.toLowerCase() === normalizedId ||
      acc.userId.toLowerCase() === normalizedId,
  );

  if (!matched) {
    return {
      ok: false,
      error: 'No account found with that Email or User ID. Use a demo credential below to sign in.',
    };
  }

  if (matched.role !== credentials.role) {
    const targetPortal = matched.role === 'FACULTY' ? 'Faculty Login' : 'Student Login';
    return {
      ok: false,
      error: `This account belongs to ${matched.role.toLowerCase()} access. Please switch to ${targetPortal}.`,
    };
  }

  if (matched.password !== password) {
    return { ok: false, error: 'Incorrect password. Please try again.' };
  }

  const session: UserSession = {
    id: matched.id,
    userId: matched.userId,
    email: matched.email,
    name: matched.name,
    role: matched.role,
    department: matched.department,
    batch: matched.batch,
    designation: matched.designation,
    token: createSessionToken(matched.id, matched.role),
    signedInAt: new Date().toISOString(),
  };

  persistSession(session);
  return { ok: true, data: session };
}

export function logout(): void {
  persistSession(null);
}

export async function requestPasswordReset(
  role: UserRole,
  identifier: string,
): Promise<AuthResult<string>> {
  await new Promise((resolve) => setTimeout(resolve, 260));

  const normalizedId = identifier.trim().toLowerCase();
  if (!normalizedId) {
    return { ok: false, error: 'Please enter your registered Email or User ID.' };
  }

  const matched = DEMO_ACCOUNTS.find(
    (acc) =>
      acc.role === role &&
      (acc.email.toLowerCase() === normalizedId ||
        acc.userId.toLowerCase() === normalizedId),
  );

  if (!matched) {
    return {
      ok: false,
      error: `No ${role.toLowerCase()} account matched that Email or User ID.`,
    };
  }

  return {
    ok: true,
    data: `A password reset link has been simulated for ${matched.email}. For demo access, sign in with password "${matched.password}".`,
  };
}

// ---------------------------------------------------------------------------
// Role-Based Access Control (RBAC) Enforcement Helpers
// ---------------------------------------------------------------------------

export function hasPermission(session: UserSession | null, permission: Permission): boolean {
  if (!session) return false;
  return ROLE_PERMISSIONS[session.role].includes(permission);
}

export function assertPermission(session: UserSession | null, permission: Permission): void {
  if (!session) {
    throw new AuthorizationError(permission, 'ANONYMOUS');
  }
  if (!hasPermission(session, permission)) {
    throw new AuthorizationError(permission, session.role);
  }
}

export interface ParsedRoute {
  portal: 'login' | 'student' | 'faculty';
  facultyView?: FacultyViewId;
  studentView?: StudentViewId;
}

export function parseHashRoute(hash: string): ParsedRoute {
  const cleaned = hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (!cleaned || cleaned === 'login') {
    return { portal: 'login' };
  }

  const segments = cleaned.split('/').filter(Boolean);

  if (segments[0] === 'faculty') {
    const candidate = (segments[1] ?? 'overview') as FacultyViewId;
    if (FACULTY_ROUTES.includes(candidate)) {
      return { portal: 'faculty', facultyView: candidate };
    }
    return { portal: 'faculty', facultyView: 'overview' };
  }

  if (segments[0] === 'student') {
    const candidate = (segments[1] ?? 'today') as StudentViewId;
    if (STUDENT_ROUTES.includes(candidate)) {
      return { portal: 'student', studentView: candidate };
    }
    return { portal: 'student', studentView: 'today' };
  }

  // Handle direct legacy / shorthand hashes like #/rescue, #/history, #/timetable
  const direct = segments[0];
  if (FACULTY_ROUTES.includes(direct as FacultyViewId)) {
    return { portal: 'faculty', facultyView: direct as FacultyViewId };
  }
  if (direct === 'today' || direct === 'updates') {
    return { portal: 'student', studentView: direct as StudentViewId };
  }

  return { portal: 'login' };
}

export function buildFacultyHash(view: FacultyViewId): string {
  return `#/faculty/${view}`;
}

export function buildStudentHash(view: StudentViewId): string {
  return `#/student/${view}`;
}

export function resolveAuthorizedRoute(
  session: UserSession | null,
  requestedHash: string,
): {
  portal: 'login' | 'student' | 'faculty';
  facultyView: FacultyViewId;
  studentView: StudentViewId;
  canonicalHash: string;
  deniedReason?: string;
} {
  const parsed = parseHashRoute(requestedHash);

  if (!session) {
    return {
      portal: 'login',
      facultyView: 'overview',
      studentView: 'today',
      canonicalHash: '#/login',
      deniedReason:
        parsed.portal !== 'login'
          ? 'Please sign in to access that section.'
          : undefined,
    };
  }

  if (session.role === 'STUDENT') {
    if (parsed.portal === 'faculty') {
      return {
        portal: 'student',
        facultyView: 'overview',
        studentView: 'today',
        canonicalHash: buildStudentHash('today'),
        deniedReason:
          'Access restricted: Student accounts have read-only access and cannot open Faculty controls.',
      };
    }

    const view = parsed.studentView ?? 'today';
    return {
      portal: 'student',
      facultyView: 'overview',
      studentView: view,
      canonicalHash: buildStudentHash(view),
    };
  }

  // FACULTY role
  const view = parsed.portal === 'faculty' && parsed.facultyView ? parsed.facultyView : 'overview';
  return {
    portal: 'faculty',
    facultyView: view,
    studentView: 'today',
    canonicalHash: buildFacultyHash(view),
  };
}
