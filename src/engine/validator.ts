import { getRoomResource, SLOT_MAP } from '../data/initialData';
import type {
  ResourceConstraint,
  ScheduleConflict,
  SlotId,
  TimetableEntry,
  ValidationResult,
} from '../types/schedule';

export function isResourceBlocked(
  constraints: ResourceConstraint[],
  resourceType: 'faculty' | 'room',
  resourceName: string,
  slotId: SlotId,
): boolean {
  return constraints.some(
    (c) =>
      c.resourceType === resourceType &&
      c.resourceName.toLowerCase() === resourceName.toLowerCase() &&
      c.slotIds.includes(slotId),
  );
}

/**
 * Independent deterministic validator.
 * Checks faculty clashes, batch clashes, room clashes, lab-room type integrity,
 * and compliance with all active unavailability constraints.
 */
export function validateSchedule(
  entries: TimetableEntry[],
  constraints: ResourceConstraint[] = [],
): ValidationResult {
  const conflicts: ScheduleConflict[] = [];
  let facultyUnique = true;
  let batchUnique = true;
  let roomUnique = true;
  let labIntegrity = true;
  let constraintCompliance = true;

  const bySlot = new Map<SlotId, TimetableEntry[]>();
  for (const entry of entries) {
    const existing = bySlot.get(entry.slotId) ?? [];
    existing.push(entry);
    bySlot.set(entry.slotId, existing);

    // Lab type rule
    if (entry.type === 'lab') {
      const roomMeta = getRoomResource(entry.room);
      if (!roomMeta || roomMeta.type !== 'lab') {
        labIntegrity = false;
        conflicts.push({
          kind: 'lab_type',
          slotId: entry.slotId,
          resourceOrBatch: entry.room,
          entryIds: [entry.id],
          message: `${entry.batch} ${entry.subject} (${SLOT_MAP[entry.slotId].shortLabel}) is a lab session but assigned to ${entry.room}, which is not a lab.`,
        });
      }
    }

    // Active unavailability constraints
    if (isResourceBlocked(constraints, 'faculty', entry.faculty, entry.slotId)) {
      constraintCompliance = false;
      conflicts.push({
        kind: 'constraint',
        slotId: entry.slotId,
        resourceOrBatch: entry.faculty,
        entryIds: [entry.id],
        message: `${entry.faculty} is marked unavailable during ${SLOT_MAP[entry.slotId].shortLabel} but still assigned to ${entry.batch} ${entry.subject}.`,
      });
    }

    if (isResourceBlocked(constraints, 'room', entry.room, entry.slotId)) {
      constraintCompliance = false;
      conflicts.push({
        kind: 'constraint',
        slotId: entry.slotId,
        resourceOrBatch: entry.room,
        entryIds: [entry.id],
        message: `${entry.room} is marked unavailable during ${SLOT_MAP[entry.slotId].shortLabel} but still assigned to ${entry.batch} ${entry.subject}.`,
      });
    }
  }

  for (const [slotId, slotEntries] of bySlot.entries()) {
    const slotText = SLOT_MAP[slotId]?.shortLabel ?? slotId;

    // Faculty uniqueness per slot
    const byFaculty = new Map<string, TimetableEntry[]>();
    const byBatch = new Map<string, TimetableEntry[]>();
    const byRoom = new Map<string, TimetableEntry[]>();

    for (const entry of slotEntries) {
      byFaculty.set(entry.faculty, [...(byFaculty.get(entry.faculty) ?? []), entry]);
      byBatch.set(entry.batch, [...(byBatch.get(entry.batch) ?? []), entry]);
      byRoom.set(entry.room, [...(byRoom.get(entry.room) ?? []), entry]);
    }

    for (const [faculty, group] of byFaculty.entries()) {
      if (group.length > 1) {
        facultyUnique = false;
        conflicts.push({
          kind: 'faculty',
          slotId,
          resourceOrBatch: faculty,
          entryIds: group.map((g) => g.id),
          message: `Faculty clash at ${slotText}: ${faculty} is assigned to ${group
            .map((g) => `${g.batch} ${g.subject}`)
            .join(' and ')}.`,
        });
      }
    }

    for (const [batch, group] of byBatch.entries()) {
      if (group.length > 1) {
        batchUnique = false;
        conflicts.push({
          kind: 'batch',
          slotId,
          resourceOrBatch: batch,
          entryIds: group.map((g) => g.id),
          message: `Class clash at ${slotText}: ${batch} has simultaneous sessions (${group
            .map((g) => g.subject)
            .join(' and ')}).`,
        });
      }
    }

    for (const [room, group] of byRoom.entries()) {
      if (group.length > 1) {
        roomUnique = false;
        conflicts.push({
          kind: 'room',
          slotId,
          resourceOrBatch: room,
          entryIds: group.map((g) => g.id),
          message: `Room clash at ${slotText}: ${room} is double-booked by ${group
            .map((g) => `${g.batch} ${g.subject}`)
            .join(' and ')}.`,
        });
      }
    }
  }

  return {
    isValid: conflicts.length === 0,
    conflicts,
    checks: {
      facultyUnique,
      batchUnique,
      roomUnique,
      labIntegrity,
      constraintCompliance,
    },
  };
}
