import type { SlotId, TimetableEntry } from '../types/schedule';

export type WeekDayId = 'mon' | 'tue' | 'wed' | 'thu' | 'fri';

export interface WeekDaySchedule {
  id: WeekDayId;
  label: string;
  shortLabel: string;
  isToday: boolean;
  entries: TimetableEntry[];
}

const OTHER_DAYS_SCHEDULE: Record<Exclude<WeekDayId, 'mon'>, TimetableEntry[]> = {
  tue: [
    {
      id: 'tue-1',
      slotId: '10-11',
      batch: 'SY-A',
      subject: 'Maths',
      type: 'lecture',
      faculty: 'Joshi',
      room: 'Room 301',
    },
    {
      id: 'tue-2',
      slotId: '10-11',
      batch: 'SY-B',
      subject: 'DBMS',
      type: 'lecture',
      faculty: 'Kulkarni',
      room: 'Room 302',
    },
    {
      id: 'tue-3',
      slotId: '11-12',
      batch: 'SY-A',
      subject: 'DBMS',
      type: 'lecture',
      faculty: 'Kulkarni',
      room: 'Room 301',
    },
    {
      id: 'tue-4',
      slotId: '12-13',
      batch: 'SY-B',
      subject: 'DSA Lab',
      type: 'lab',
      faculty: 'Patil',
      room: 'Lab 2',
    },
  ],
  wed: [
    {
      id: 'wed-1',
      slotId: '10-11',
      batch: 'SY-B',
      subject: 'DSA',
      type: 'lecture',
      faculty: 'Patil',
      room: 'Room 302',
    },
    {
      id: 'wed-2',
      slotId: '11-12',
      batch: 'SY-A',
      subject: 'OS',
      type: 'lecture',
      faculty: 'Deshmukh',
      room: 'Room 303',
    },
    {
      id: 'wed-3',
      slotId: '11-12',
      batch: 'SY-B',
      subject: 'Maths',
      type: 'lecture',
      faculty: 'Joshi',
      room: 'Room 302',
    },
    {
      id: 'wed-4',
      slotId: '12-13',
      batch: 'SY-A',
      subject: 'DSA Lab',
      type: 'lab',
      faculty: 'Patil',
      room: 'Lab 1',
    },
  ],
  thu: [
    {
      id: 'thu-1',
      slotId: '10-11',
      batch: 'SY-A',
      subject: 'DBMS',
      type: 'lecture',
      faculty: 'Kulkarni',
      room: 'Room 301',
    },
    {
      id: 'thu-2',
      slotId: '11-12',
      batch: 'SY-B',
      subject: 'DBMS Lab',
      type: 'lab',
      faculty: 'Kulkarni',
      room: 'Lab 2',
    },
    {
      id: 'thu-3',
      slotId: '12-13',
      batch: 'SY-A',
      subject: 'Maths',
      type: 'lecture',
      faculty: 'Joshi',
      room: 'Room 301',
    },
    {
      id: 'thu-4',
      slotId: '12-13',
      batch: 'SY-B',
      subject: 'OS',
      type: 'lecture',
      faculty: 'Deshmukh',
      room: 'Room 302',
    },
  ],
  fri: [
    {
      id: 'fri-1',
      slotId: '10-11',
      batch: 'SY-A',
      subject: 'OS',
      type: 'lecture',
      faculty: 'Deshmukh',
      room: 'Room 303',
    },
    {
      id: 'fri-2',
      slotId: '11-12',
      batch: 'SY-A',
      subject: 'DSA',
      type: 'lecture',
      faculty: 'Patil',
      room: 'Room 301',
    },
    {
      id: 'fri-3',
      slotId: '11-12',
      batch: 'SY-B',
      subject: 'OS',
      type: 'lecture',
      faculty: 'Deshmukh',
      room: 'Room 302',
    },
    {
      id: 'fri-4',
      slotId: '12-13',
      batch: 'SY-B',
      subject: 'DBMS',
      type: 'lecture',
      faculty: 'Kulkarni',
      room: 'Room 303',
    },
  ],
};

/**
 * Builds the complete weekly schedule using the LIVE central `currentTimetable`
 * for Today (Monday) so Student and Faculty dashboards stay 100% synchronized
 * with zero duplication of Today's data.
 */
export function buildWeeklySchedule(currentTodayTimetable: TimetableEntry[]): WeekDaySchedule[] {
  const slotOrder: Record<SlotId, number> = { '10-11': 1, '11-12': 2, '12-13': 3 };
  const sortedToday = [...currentTodayTimetable].sort(
    (a, b) => slotOrder[a.slotId] - slotOrder[b.slotId] || a.batch.localeCompare(b.batch),
  );

  return [
    { id: 'mon', label: 'Monday', shortLabel: 'Mon', isToday: true, entries: sortedToday },
    { id: 'tue', label: 'Tuesday', shortLabel: 'Tue', isToday: false, entries: OTHER_DAYS_SCHEDULE.tue },
    { id: 'wed', label: 'Wednesday', shortLabel: 'Wed', isToday: false, entries: OTHER_DAYS_SCHEDULE.wed },
    { id: 'thu', label: 'Thursday', shortLabel: 'Thu', isToday: false, entries: OTHER_DAYS_SCHEDULE.thu },
    { id: 'fri', label: 'Friday', shortLabel: 'Fri', isToday: false, entries: OTHER_DAYS_SCHEDULE.fri },
  ];
}
