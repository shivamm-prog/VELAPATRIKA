import type {
  AppState,
  FacultyMember,
  RoomResource,
  SlotId,
  TimeSlot,
  TimetableEntry,
} from '../types/schedule';

export const TIME_SLOTS: TimeSlot[] = [
  {
    id: '10-11',
    shortLabel: '10–11',
    label: '10:00 – 11:00',
    notificationLabel: '10 AM to 11 AM',
    startHour: 10,
    endHour: 11,
  },
  {
    id: '11-12',
    shortLabel: '11–12',
    label: '11:00 – 12:00',
    notificationLabel: '11 AM to 12 PM',
    startHour: 11,
    endHour: 12,
  },
  {
    id: '12-13',
    shortLabel: '12–1',
    label: '12:00 – 1:00',
    notificationLabel: '12 PM to 1 PM',
    startHour: 12,
    endHour: 13,
  },
];

export const SLOT_MAP: Record<SlotId, TimeSlot> = {
  '10-11': TIME_SLOTS[0],
  '11-12': TIME_SLOTS[1],
  '12-13': TIME_SLOTS[2],
};

export const INITIAL_TIMETABLE: TimetableEntry[] = [
  {
    id: 'cls-1',
    slotId: '10-11',
    batch: 'SY-A',
    subject: 'DSA',
    type: 'lecture',
    faculty: 'Patil',
    room: 'Room 301',
  },
  {
    id: 'cls-2',
    slotId: '11-12',
    batch: 'SY-A',
    subject: 'DBMS Lab',
    type: 'lab',
    faculty: 'Kulkarni',
    room: 'Lab 2',
  },
  {
    id: 'cls-3',
    slotId: '11-12',
    batch: 'SY-B',
    subject: 'DSA',
    type: 'lecture',
    faculty: 'Patil',
    room: 'Room 302',
  },
  {
    id: 'cls-4',
    slotId: '12-13',
    batch: 'SY-B',
    subject: 'Maths',
    type: 'lecture',
    faculty: 'Joshi',
    room: 'Room 302',
  },
];

export const FACULTY_DIRECTORY: FacultyMember[] = [
  {
    id: 'fac-patil',
    name: 'Patil',
    displayTitle: 'Patil Sir',
    department: 'Computer Engineering',
    preferredSubjects: ['DSA', 'Algorithms', 'Programming'],
    declaredAvailableSlots: [],
  },
  {
    id: 'fac-kulkarni',
    name: 'Kulkarni',
    displayTitle: 'Kulkarni Sir',
    department: 'Computer Engineering',
    preferredSubjects: ['DBMS Lab', 'DBMS', 'SQL'],
    declaredAvailableSlots: ['12-13'],
  },
  {
    id: 'fac-joshi',
    name: 'Joshi',
    displayTitle: 'Joshi Sir',
    department: 'Applied Sciences',
    preferredSubjects: ['Maths', 'Discrete Maths'],
    declaredAvailableSlots: ['10-11', '11-12'],
  },
  {
    id: 'fac-deshmukh',
    name: 'Deshmukh',
    displayTitle: 'Deshmukh Sir',
    department: 'Computer Engineering',
    preferredSubjects: ['DSA', 'DBMS', 'DBMS Lab', 'OS'],
    declaredAvailableSlots: ['11-12', '12-13'],
  },
];

export const ROOM_DIRECTORY: RoomResource[] = [
  {
    id: 'room-301',
    name: 'Room 301',
    shortName: '301',
    type: 'classroom',
    capacity: 65,
    declaredAvailableSlots: [],
  },
  {
    id: 'room-302',
    name: 'Room 302',
    shortName: '302',
    type: 'classroom',
    capacity: 65,
    declaredAvailableSlots: [],
  },
  {
    id: 'room-303',
    name: 'Room 303',
    shortName: '303',
    type: 'classroom',
    capacity: 65,
    declaredAvailableSlots: ['10-11', '11-12', '12-13'],
  },
  {
    id: 'lab-1',
    name: 'Lab 1',
    shortName: 'Lab 1',
    type: 'lab',
    capacity: 35,
    declaredAvailableSlots: ['12-13'],
  },
  {
    id: 'lab-2',
    name: 'Lab 2',
    shortName: 'Lab 2',
    type: 'lab',
    capacity: 35,
    declaredAvailableSlots: [],
  },
];

export const EXAMPLE_PROMPTS = [
  {
    label: 'Faculty leave after 11',
    prompt: 'Patil sir is on leave after 11.',
  },
  {
    label: 'Lab 2 outage',
    prompt: 'Lab 2 computers are not working today.',
  },
  {
    label: 'Room 301 blocked',
    prompt: 'Room 301 is unavailable.',
  },
  {
    label: 'No valid fallback test',
    prompt: 'Lab 1 and Lab 2 are both down today.',
  },
];

export function createInitialAppState(): AppState {
  return {
    originalTimetable: INITIAL_TIMETABLE.map((e) => ({ ...e })),
    currentTimetable: INITIAL_TIMETABLE.map((e) => ({ ...e })),
    constraints: [],
    history: [],
    notifications: [],
  };
}

export function getFacultyDisplayTitle(name: string): string {
  const member = FACULTY_DIRECTORY.find((f) => f.name.toLowerCase() === name.toLowerCase());
  return member ? member.displayTitle : `${name} Sir`;
}

export function getRoomResource(name: string): RoomResource | undefined {
  return ROOM_DIRECTORY.find((r) => r.name.toLowerCase() === name.toLowerCase());
}

export function formatSlotList(slotIds: SlotId[]): string {
  const ordered = TIME_SLOTS.filter((s) => slotIds.includes(s.id));
  if (ordered.length === 0) return 'unspecified time';
  if (ordered.length === 3) return 'All day (10–1)';
  if (ordered.length === 2 && ordered[0].id === '11-12' && ordered[1].id === '12-13') {
    return 'After 11 (11–1)';
  }
  if (ordered.length === 2 && ordered[0].id === '10-11' && ordered[1].id === '11-12') {
    return '10–12';
  }
  return ordered.map((s) => s.shortLabel).join(', ');
}
