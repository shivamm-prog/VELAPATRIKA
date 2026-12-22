import {
  FACULTY_DIRECTORY,
  getFacultyDisplayTitle,
  getRoomResource,
  INITIAL_TIMETABLE,
  ROOM_DIRECTORY,
  SLOT_MAP,
  TIME_SLOTS,
} from '../data/initialData';
import type {
  CandidateEvaluation,
  ParsedDisruptionItem,
  ProposedChange,
  ResolutionPlan,
  ResourceConstraint,
  SessionType,
  SlotId,
  TimetableEntry,
  UnresolvedIssue,
} from '../types/schedule';
import { isResourceBlocked, validateSchedule } from './validator';

/**
 * Determine whether a faculty member is genuinely available (free/standby)
 * at a given slotId in a candidate timetable snapshot.
 *
 * A faculty member is eligible at `slotId` if:
 * 1. They are NOT blocked by any active constraint at `slotId`.
 * 2. They are NOT currently teaching another class at `slotId`.
 * 3. Either they are the entry's original teacher (keeping the teacher who was
 *    assigned to this class if moving to a slot where they're free), OR
 *    they have `slotId` in their declaredAvailableSlots, OR they originally
 *    had no scheduled load in that slot (for sequential re-allocation safety,
 *    we only allow declared available slots + originally assigned slots released
 *    by an earlier move so we never invent phantom availability).
 */
function isFacultyInPoolForSlot(
  facultyName: string,
  slotId: SlotId,
  currentEntry: TimetableEntry,
): boolean {
  const member = FACULTY_DIRECTORY.find((f) => f.name === facultyName);
  if (!member) return false;
  if (member.declaredAvailableSlots.includes(slotId)) return true;
  if (facultyName === currentEntry.faculty && slotId === currentEntry.slotId) return true;
  // Also allow a teacher if they originally taught this exact slot
  const origForFacultyAtSlot = INITIAL_TIMETABLE.some(
    (e) => e.faculty === facultyName && e.slotId === slotId,
  );
  return origForFacultyAtSlot;
}

/**
 * Determine whether a room/lab is eligible at `slotId`.
 * Strict rule: Labs can ONLY use labs; lectures use classrooms.
 */
function isRoomInPoolForSlot(
  roomName: string,
  slotId: SlotId,
  requiredType: SessionType,
  currentEntry: TimetableEntry,
): boolean {
  const room = ROOM_DIRECTORY.find((r) => r.name === roomName);
  if (!room) return false;
  const expectedRoomType = requiredType === 'lab' ? 'lab' : 'classroom';
  if (room.type !== expectedRoomType) return false;
  if (room.declaredAvailableSlots.includes(slotId)) return true;
  if (roomName === currentEntry.room && slotId === currentEntry.slotId) return true;
  // Room released from its initial booking at this slot
  const origUsedAtSlot = INITIAL_TIMETABLE.some(
    (e) => e.room === roomName && e.slotId === slotId,
  );
  return origUsedAtSlot;
}

function scoreFacultyForSubject(facultyName: string, subject: string, preferredFaculty: string): number {
  let score = 0;
  if (facultyName === preferredFaculty) score += 100;
  const member = FACULTY_DIRECTORY.find((f) => f.name === facultyName);
  if (member) {
    const normalizedSub = subject.toLowerCase();
    if (member.preferredSubjects.some((s) => normalizedSub.includes(s.toLowerCase()) || s.toLowerCase().includes(normalizedSub))) {
      score += 40;
    }
    if (normalizedSub.includes('dsa') || normalizedSub.includes('dbms')) {
      if (member.department === 'Computer Engineering') score += 20;
    }
    if (normalizedSub.includes('math')) {
      if (member.department === 'Applied Sciences') score += 20;
    }
  }
  return score;
}

export function buildNotificationMessage(
  batch: string,
  subject: string,
  sessionType: SessionType,
  oldSlotId: SlotId,
  newSlotId: SlotId,
  newFaculty: string,
  newRoom: string,
  oldRoom: string,
): string {
  const facultyTitle = getFacultyDisplayTitle(newFaculty);
  const oldTime = SLOT_MAP[oldSlotId].notificationLabel;
  const newTime = SLOT_MAP[newSlotId].notificationLabel;
  const sessionWord = sessionType === 'lab' ? 'session' : 'lecture';
  const subjectLabel = sessionType === 'lab' ? subject : `${subject} ${sessionWord}`;

  if (oldSlotId !== newSlotId) {
    return `Attention ${batch} students: Your ${subjectLabel} from ${oldTime} has been rescheduled to ${newTime} and will be conducted by ${facultyTitle} in ${newRoom}.`;
  }

  if (oldRoom !== newRoom) {
    return `Attention ${batch} students: Your ${subjectLabel} from ${oldTime} has been moved to ${newRoom} and will be conducted by ${facultyTitle}.`;
  }

  return `Attention ${batch} students: Your ${subjectLabel} from ${oldTime} will now be conducted by ${facultyTitle} in ${newRoom}.`;
}

function describeSelectionReason(
  entry: TimetableEntry,
  targetSlotId: SlotId,
  targetFaculty: string,
  targetRoom: string,
  facultyBlocked: boolean,
  roomBlocked: boolean,
): string {
  const sameSlot = targetSlotId === entry.slotId;
  const sameFaculty = targetFaculty === entry.faculty;
  const sameRoom = targetRoom === entry.room;
  const targetTimeText = SLOT_MAP[targetSlotId].shortLabel;
  const facultyTitle = getFacultyDisplayTitle(targetFaculty);

  if (sameSlot && !sameFaculty && sameRoom) {
    const member = FACULTY_DIRECTORY.find((f) => f.name === targetFaculty);
    const subjectMatch =
      member &&
      member.preferredSubjects.some(
        (s) =>
          entry.subject.toLowerCase().includes(s.toLowerCase()) ||
          s.toLowerCase().includes(entry.subject.toLowerCase()),
      );
    return `${getFacultyDisplayTitle(entry.faculty)} is unavailable at ${targetTimeText}. ${facultyTitle} is free during ${targetTimeText}${
      subjectMatch ? `, teaches ${member.department} subjects matching ${entry.subject},` : ''
    } and has zero timetable clashes. ${targetRoom} stays unchanged.`;
  }

  if (sameSlot && sameFaculty && !sameRoom) {
    const roomKind = entry.type === 'lab' ? 'lab' : 'classroom';
    return `${entry.room} is unavailable at ${targetTimeText}. Moved to ${targetRoom}, which is an available ${roomKind} with no bookings at ${targetTimeText}. ${facultyTitle} remains assigned.`;
  }

  if (!sameSlot) {
    const cause =
      roomBlocked && facultyBlocked
        ? `Both ${entry.room} and ${getFacultyDisplayTitle(entry.faculty)} are unavailable at ${SLOT_MAP[entry.slotId].shortLabel}`
        : roomBlocked
          ? `${entry.room} is unavailable and no alternate ${entry.type === 'lab' ? 'lab' : 'classroom'} is free at ${SLOT_MAP[entry.slotId].shortLabel}`
          : `${getFacultyDisplayTitle(entry.faculty)} is unavailable and no replacement faculty is free at ${SLOT_MAP[entry.slotId].shortLabel}`;

    const teacherNote = sameFaculty
      ? `${facultyTitle} is available to retain the session`
      : `${facultyTitle} is free to step in`;

    return `${cause}. Rescheduled to ${targetTimeText} where ${targetRoom} is open, ${entry.batch} has no conflicting class, and ${teacherNote}.`;
  }

  return `Reassigned to ${facultyTitle} in ${targetRoom} at ${targetTimeText} with zero scheduling conflicts.`;
}

interface CandidateMove {
  slotId: SlotId;
  faculty: string;
  room: string;
  score: number;
}

function generateCandidatesForEntry(
  entry: TimetableEntry,
  otherEntries: TimetableEntry[],
  constraints: ResourceConstraint[],
): { valid: CandidateMove[]; evaluations: CandidateEvaluation[] } {
  const valid: CandidateMove[] = [];
  const evaluations: CandidateEvaluation[] = [];

  const facultyBlockedOriginal = isResourceBlocked(
    constraints,
    'faculty',
    entry.faculty,
    entry.slotId,
  );
  const roomBlockedOriginal = isResourceBlocked(constraints, 'room', entry.room, entry.slotId);

  const orderedSlots: SlotId[] = [
    entry.slotId,
    ...TIME_SLOTS.map((s) => s.id).filter((id) => id !== entry.slotId),
  ];

  const expectedRoomType = entry.type === 'lab' ? 'lab' : 'classroom';
  const eligibleRooms = ROOM_DIRECTORY.filter((r) => r.type === expectedRoomType);

  for (const slotId of orderedSlots) {
    const slotText = SLOT_MAP[slotId].shortLabel;
    const batchBusy = otherEntries.some((o) => o.slotId === slotId && o.batch === entry.batch);

    if (batchBusy) {
      const conflictClass = otherEntries.find(
        (o) => o.slotId === slotId && o.batch === entry.batch,
      );
      evaluations.push({
        label: `Slot ${slotText}`,
        faculty: entry.faculty,
        room: entry.room,
        slotId,
        suitable: false,
        reason: `${entry.batch} already has ${conflictClass?.subject ?? 'another class'} at ${slotText}.`,
      });
      continue;
    }

    // Check candidate rooms for this slot
    const openRooms: string[] = [];
    for (const room of eligibleRooms) {
      const blocked = isResourceBlocked(constraints, 'room', room.name, slotId);
      const occupied = otherEntries.some((o) => o.slotId === slotId && o.room === room.name);
      const inPool = isRoomInPoolForSlot(room.name, slotId, entry.type, entry);

      if (blocked) {
        if (slotId === entry.slotId || room.name === entry.room || room.declaredAvailableSlots.includes(slotId)) {
          evaluations.push({
            label: `${room.name} (${slotText})`,
            faculty: '—',
            room: room.name,
            slotId,
            suitable: false,
            reason: `${room.name} is marked unavailable during ${slotText}.`,
          });
        }
        continue;
      }
      if (occupied) {
        if (room.declaredAvailableSlots.includes(slotId) || room.name === entry.room) {
          evaluations.push({
            label: `${room.name} (${slotText})`,
            faculty: '—',
            room: room.name,
            slotId,
            suitable: false,
            reason: `${room.name} is already occupied at ${slotText}.`,
          });
        }
        continue;
      }
      if (!inPool) {
        continue;
      }
      openRooms.push(room.name);
    }

    if (openRooms.length === 0) {
      evaluations.push({
        label: `Any ${expectedRoomType} (${slotText})`,
        faculty: '—',
        room: 'None',
        slotId,
        suitable: false,
        reason: `No available ${expectedRoomType} exists at ${slotText}${
          entry.type === 'lab' ? ' (labs cannot move to regular classrooms)' : ''
        }.`,
      });
      continue;
    }

    // Check candidate faculty for this slot
    const openFaculty: string[] = [];
    for (const fac of FACULTY_DIRECTORY) {
      const blocked = isResourceBlocked(constraints, 'faculty', fac.name, slotId);
      const busy = otherEntries.some((o) => o.slotId === slotId && o.faculty === fac.name);
      const inPool = isFacultyInPoolForSlot(fac.name, slotId, entry);

      if (blocked) {
        if (slotId === entry.slotId || fac.name === entry.faculty || fac.declaredAvailableSlots.includes(slotId)) {
          evaluations.push({
            label: `${fac.displayTitle} (${slotText})`,
            faculty: fac.name,
            room: openRooms[0],
            slotId,
            suitable: false,
            reason: `${fac.displayTitle} is unavailable during ${slotText}.`,
          });
        }
        continue;
      }
      if (busy) {
        if (fac.declaredAvailableSlots.includes(slotId) || fac.name === entry.faculty) {
          evaluations.push({
            label: `${fac.displayTitle} (${slotText})`,
            faculty: fac.name,
            room: openRooms[0],
            slotId,
            suitable: false,
            reason: `${fac.displayTitle} is already teaching at ${slotText}.`,
          });
        }
        continue;
      }
      if (!inPool) {
        continue;
      }
      openFaculty.push(fac.name);
    }

    if (openFaculty.length === 0) {
      evaluations.push({
        label: `Any faculty (${slotText})`,
        faculty: 'None',
        room: openRooms[0],
        slotId,
        suitable: false,
        reason: `No available faculty member is free at ${slotText}.`,
      });
      continue;
    }

    for (const faculty of openFaculty) {
      for (const room of openRooms) {
        // Compute deterministic preference score:
        // 1. Strongly prefer keeping the same slot if possible (no disruption to students' timing)
        // 2. Strongly prefer retaining the room if it isn't blocked
        // 3. Strongly prefer retaining the original teacher if available, else best subject fit
        let score = 0;
        if (slotId === entry.slotId) score += 220;
        if (room === entry.room && !roomBlockedOriginal) score += 120;
        if (faculty === entry.faculty && !facultyBlockedOriginal) score += 150;
        score += scoreFacultyForSubject(faculty, entry.subject, entry.faculty);

        valid.push({ slotId, faculty, room, score });
        evaluations.push({
          label: `${getFacultyDisplayTitle(faculty)} · ${room} (${slotText})`,
          faculty,
          room,
          slotId,
          suitable: true,
          reason: `Free at ${slotText} with no teacher, room, or batch conflict.`,
        });
      }
    }
  }

  valid.sort((a, b) => b.score - a.score);

  // Deduplicate evaluations by label and prioritize suitable options first
  const seen = new Set<string>();
  const uniqueEvals = evaluations.filter((ev) => {
    const key = `${ev.suitable}-${ev.label}-${ev.reason}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return { valid, evaluations: uniqueEvals };
}

/**
 * Core deterministic scheduling engine.
 * Works sequentially on the UPDATED timetable and preserves all existing
 * constraints and previously resolved changes unless directly impacted.
 */
export function resolveDisruption(
  currentSchedule: TimetableEntry[],
  existingConstraints: ResourceConstraint[],
  rawInput: string,
  parsedItems: ParsedDisruptionItem[],
): ResolutionPlan {
  const newConstraintBatch: ResourceConstraint[] = parsedItems.map((item, idx) => ({
    id: `cst-${Date.now()}-${idx}`,
    resourceType: item.resourceType,
    resourceName: item.resourceName,
    slotIds: [...item.slotIds],
    reason: item.reason,
  }));

  const nextConstraints = [...existingConstraints, ...newConstraintBatch];

  // Identify all entries in the CURRENT timetable impacted by the new constraints
  const affectedEntries = currentSchedule.filter((entry) => {
    const facultyHit = isResourceBlocked(nextConstraints, 'faculty', entry.faculty, entry.slotId);
    const roomHit = isResourceBlocked(nextConstraints, 'room', entry.room, entry.slotId);
    return facultyHit || roomHit;
  });

  if (affectedEntries.length === 0) {
    const check = validateSchedule(currentSchedule, nextConstraints);
    return {
      status: 'no_impact',
      rawInput,
      parsedItems,
      summary: 'No scheduled classes are affected by this disruption. The existing timetable remains valid and conflict-free.',
      affectedEntries: [],
      proposedChanges: [],
      unresolvedIssues: [],
      nextSchedule: currentSchedule.map((e) => ({ ...e })),
      nextConstraints,
      validation: check,
    };
  }

  // Clone working timetable and track which entries need reassignment
  const workingSchedule: TimetableEntry[] = currentSchedule.map((e) => ({ ...e }));
  const affectedIds = new Set(affectedEntries.map((e) => e.id));
  const fixedEntries = workingSchedule.filter((e) => !affectedIds.has(e.id));

  // Try deterministic backtracking across all affected entries so multi-class disruptions
  // never collide with each other!
  const assignedMap = new Map<
    string,
    { move: CandidateMove; evaluations: CandidateEvaluation[] }
  >();
  const unresolvedIssues: UnresolvedIssue[] = [];

  function solveRecursive(index: number, currentPlaced: TimetableEntry[]): boolean {
    if (index >= affectedEntries.length) return true;

    const entry = affectedEntries[index];
    const { valid, evaluations } = generateCandidatesForEntry(
      entry,
      currentPlaced,
      nextConstraints,
    );

    if (valid.length === 0) {
      return false;
    }

    for (const candidate of valid) {
      const updatedEntry: TimetableEntry = {
        ...entry,
        slotId: candidate.slotId,
        faculty: candidate.faculty,
        room: candidate.room,
      };
      assignedMap.set(entry.id, { move: candidate, evaluations });
      if (solveRecursive(index + 1, [...currentPlaced, updatedEntry])) {
        return true;
      }
      assignedMap.delete(entry.id);
    }

    return false;
  }

  const solved = solveRecursive(0, fixedEntries);

  if (!solved) {
    // Independently report every affected entry that cannot be resolved
    const placedSoFar = [...fixedEntries];
    for (const entry of affectedEntries) {
      const { valid, evaluations } = generateCandidatesForEntry(
        entry,
        placedSoFar,
        nextConstraints,
      );
      if (valid.length === 0) {
        const facBlocked = isResourceBlocked(nextConstraints, 'faculty', entry.faculty, entry.slotId);
        const rmBlocked = isResourceBlocked(nextConstraints, 'room', entry.room, entry.slotId);
        const roomMeta = getRoomResource(entry.room);
        const isLab = entry.type === 'lab' || roomMeta?.type === 'lab';

        let reason = `No valid conflict-free replacement found for ${entry.batch} ${entry.subject} (${SLOT_MAP[entry.slotId].shortLabel}).`;
        if (isLab && rmBlocked) {
          reason = `No available lab can host ${entry.batch} ${entry.subject} in any conflict-free slot. Lab sessions cannot be moved to standard classrooms, and VELAPATRIKA will not invent unavailable labs.`;
        } else if (facBlocked && rmBlocked) {
          reason = `Both ${getFacultyDisplayTitle(entry.faculty)} and ${entry.room} are unavailable, and no conflict-free combination of replacement teacher and room exists across remaining slots.`;
        } else if (facBlocked) {
          reason = `No available replacement faculty member is free to cover ${entry.batch} ${entry.subject} without creating a timetable conflict.`;
        } else if (rmBlocked) {
          reason = `No suitable alternate ${isLab ? 'lab' : 'classroom'} is available for ${entry.batch} ${entry.subject} across valid time slots.`;
        }

        unresolvedIssues.push({
          entryId: entry.id,
          batch: entry.batch,
          subject: entry.subject,
          sessionType: entry.type,
          slotId: entry.slotId,
          faculty: entry.faculty,
          room: entry.room,
          reason,
          checkedCandidates: evaluations.slice(0, 6),
        });
      } else {
        placedSoFar.push({
          ...entry,
          slotId: valid[0].slotId,
          faculty: valid[0].faculty,
          room: valid[0].room,
        });
      }
    }

    // Fallback safety if backtracking failed solely due to mutual conflict between affected entries
    if (unresolvedIssues.length === 0) {
      for (const entry of affectedEntries) {
        const { evaluations } = generateCandidatesForEntry(entry, fixedEntries, nextConstraints);
        unresolvedIssues.push({
          entryId: entry.id,
          batch: entry.batch,
          subject: entry.subject,
          sessionType: entry.type,
          slotId: entry.slotId,
          faculty: entry.faculty,
          room: entry.room,
          reason: `Affected classes compete for the same remaining resources; no simultaneous conflict-free assignment exists.`,
          checkedCandidates: evaluations.slice(0, 6),
        });
      }
    }

    return {
      status: 'no_solution',
      rawInput,
      parsedItems,
      summary: `No valid conflict-free solution exists for ${unresolvedIssues
        .map((u) => `${u.batch} ${u.subject}`)
        .join(', ')}. Existing schedule has been preserved without inventing resources.`,
      affectedEntries,
      proposedChanges: [],
      unresolvedIssues,
      nextSchedule: currentSchedule.map((e) => ({ ...e })),
      nextConstraints: existingConstraints,
      validation: validateSchedule(currentSchedule, existingConstraints),
    };
  }

  // Build proposed changes and final schedule
  const proposedChanges: ProposedChange[] = [];
  const nextSchedule: TimetableEntry[] = workingSchedule.map((entry) => {
    const solution = assignedMap.get(entry.id);
    if (!solution) return entry;

    const { move, evaluations } = solution;
    const facBlocked = isResourceBlocked(nextConstraints, 'faculty', entry.faculty, entry.slotId);
    const rmBlocked = isResourceBlocked(nextConstraints, 'room', entry.room, entry.slotId);

    const changedFields: ('time' | 'faculty' | 'room')[] = [];
    if (move.slotId !== entry.slotId) changedFields.push('time');
    if (move.faculty !== entry.faculty) changedFields.push('faculty');
    if (move.room !== entry.room) changedFields.push('room');

    const reason = describeSelectionReason(
      entry,
      move.slotId,
      move.faculty,
      move.room,
      facBlocked,
      rmBlocked,
    );

    const notificationText = buildNotificationMessage(
      entry.batch,
      entry.subject,
      entry.type,
      entry.slotId,
      move.slotId,
      move.faculty,
      move.room,
      entry.room,
    );

    proposedChanges.push({
      entryId: entry.id,
      batch: entry.batch,
      subject: entry.subject,
      sessionType: entry.type,
      from: {
        slotId: entry.slotId,
        faculty: entry.faculty,
        room: entry.room,
      },
      to: {
        slotId: move.slotId,
        faculty: move.faculty,
        room: move.room,
      },
      reason,
      changedFields,
      availableAlternatives: evaluations.slice(0, 6),
      notificationText,
    });

    return {
      ...entry,
      originalSlotId: entry.originalSlotId ?? entry.slotId,
      originalFaculty: entry.originalFaculty ?? entry.faculty,
      originalRoom: entry.originalRoom ?? entry.room,
      slotId: move.slotId,
      faculty: move.faculty,
      room: move.room,
      modified: true,
      modificationReason: reason,
    };
  });

  // Sort updated schedule chronologically then by batch
  const slotOrder: Record<SlotId, number> = { '10-11': 1, '11-12': 2, '12-13': 3 };
  nextSchedule.sort(
    (a, b) => slotOrder[a.slotId] - slotOrder[b.slotId] || a.batch.localeCompare(b.batch),
  );

  // INDEPENDENT deterministic conflict validation
  const validation = validateSchedule(nextSchedule, nextConstraints);

  if (!validation.isValid) {
    return {
      status: 'no_solution',
      rawInput,
      parsedItems,
      summary: `Validation rejected the candidate reassignment due to conflicts: ${validation.conflicts[0]?.message}`,
      affectedEntries,
      proposedChanges: [],
      unresolvedIssues: affectedEntries.map((e) => ({
        entryId: e.id,
        batch: e.batch,
        subject: e.subject,
        sessionType: e.type,
        slotId: e.slotId,
        faculty: e.faculty,
        room: e.room,
        reason: validation.conflicts[0]?.message ?? 'Conflict validation failed.',
        checkedCandidates: [],
      })),
      nextSchedule: currentSchedule.map((e) => ({ ...e })),
      nextConstraints: existingConstraints,
      validation,
    };
  }

  return {
    status: 'resolved',
    rawInput,
    parsedItems,
    summary: `Resolved ${proposedChanges.length} affected ${
      proposedChanges.length === 1 ? 'class' : 'classes'
    } with zero conflicts. Timetable updated and student announcements generated.`,
    affectedEntries,
    proposedChanges,
    unresolvedIssues: [],
    nextSchedule,
    nextConstraints,
    validation,
  };
}

export interface AvailableResourceSummary {
  availableFacultyCount: number;
  facultyBySlot: {
    name: string;
    displayTitle: string;
    department: string;
    slots: { slotId: SlotId; state: 'free' | 'teaching' | 'unavailable' | 'unassigned'; detail?: string }[];
  }[];
  roomsBySlot: {
    name: string;
    type: 'classroom' | 'lab';
    slots: { slotId: SlotId; state: 'free' | 'occupied' | 'unavailable' | 'unassigned'; detail?: string }[];
  }[];
}

export function getResourceAvailabilityMatrix(
  schedule: TimetableEntry[],
  constraints: ResourceConstraint[],
): AvailableResourceSummary {
  const facultyBySlot = FACULTY_DIRECTORY.map((fac) => {
    const slots = TIME_SLOTS.map((slot) => {
      if (isResourceBlocked(constraints, 'faculty', fac.name, slot.id)) {
        return { slotId: slot.id, state: 'unavailable' as const, detail: 'On leave / blocked' };
      }
      const teaching = schedule.find((e) => e.slotId === slot.id && e.faculty === fac.name);
      if (teaching) {
        return {
          slotId: slot.id,
          state: 'teaching' as const,
          detail: `${teaching.batch} ${teaching.subject}`,
        };
      }
      if (fac.declaredAvailableSlots.includes(slot.id)) {
        return { slotId: slot.id, state: 'free' as const, detail: 'Available' };
      }
      const wasInitiallyTeaching = INITIAL_TIMETABLE.some(
        (e) => e.faculty === fac.name && e.slotId === slot.id,
      );
      if (wasInitiallyTeaching) {
        return { slotId: slot.id, state: 'free' as const, detail: 'Released / free' };
      }
      return { slotId: slot.id, state: 'unassigned' as const, detail: 'Off schedule' };
    });
    return {
      name: fac.name,
      displayTitle: fac.displayTitle,
      department: fac.department,
      slots,
    };
  });

  // Available faculty count = faculty who have at least one free, non-blocked slot right now
  const availableFacultyCount = facultyBySlot.filter((f) =>
    f.slots.some((s) => s.state === 'free'),
  ).length;

  const roomsBySlot = ROOM_DIRECTORY.map((room) => {
    const slots = TIME_SLOTS.map((slot) => {
      if (isResourceBlocked(constraints, 'room', room.name, slot.id)) {
        return { slotId: slot.id, state: 'unavailable' as const, detail: 'Out of service' };
      }
      const occupied = schedule.find((e) => e.slotId === slot.id && e.room === room.name);
      if (occupied) {
        return {
          slotId: slot.id,
          state: 'occupied' as const,
          detail: `${occupied.batch} ${occupied.subject}`,
        };
      }
      if (room.declaredAvailableSlots.includes(slot.id)) {
        return { slotId: slot.id, state: 'free' as const, detail: 'Open' };
      }
      const wasInitiallyUsed = INITIAL_TIMETABLE.some(
        (e) => e.room === room.name && e.slotId === slot.id,
      );
      if (wasInitiallyUsed) {
        return { slotId: slot.id, state: 'free' as const, detail: 'Released / open' };
      }
      return { slotId: slot.id, state: 'unassigned' as const, detail: 'Not scheduled' };
    });
    return {
      name: room.name,
      type: room.type,
      slots,
    };
  });

  return {
    availableFacultyCount,
    facultyBySlot,
    roomsBySlot,
  };
}
