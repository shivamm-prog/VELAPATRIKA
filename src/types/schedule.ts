export type SlotId = '10-11' | '11-12' | '12-13';

export type SessionType = 'lecture' | 'lab';

export type RoomType = 'classroom' | 'lab';

export type ViewId = 'overview' | 'rescue' | 'timetable' | 'weekly' | 'notifications' | 'history';

export interface TimeSlot {
  id: SlotId;
  shortLabel: string;
  label: string;
  notificationLabel: string;
  startHour: number;
  endHour: number;
}

export interface TimetableEntry {
  id: string;
  slotId: SlotId;
  batch: string;
  subject: string;
  type: SessionType;
  faculty: string;
  room: string;
  originalSlotId?: SlotId;
  originalFaculty?: string;
  originalRoom?: string;
  modified?: boolean;
  lastModifiedByDisruptionId?: string;
  modificationReason?: string;
}

export interface FacultyMember {
  id: string;
  name: string;
  displayTitle: string;
  department: string;
  preferredSubjects: string[];
  declaredAvailableSlots: SlotId[];
}

export interface RoomResource {
  id: string;
  name: string;
  shortName: string;
  type: RoomType;
  capacity: number;
  declaredAvailableSlots: SlotId[];
}

export interface ResourceConstraint {
  id: string;
  resourceType: 'faculty' | 'room';
  resourceName: string;
  slotIds: SlotId[];
  reason: string;
  disruptionId?: string;
}

export interface ClarificationOption {
  label: string;
  prompt: string;
}

export type ParsedStatus = 'parsed' | 'ambiguous' | 'unrecognized';

export interface ParsedDisruptionItem {
  resourceType: 'faculty' | 'room';
  resourceName: string;
  slotIds: SlotId[];
  reason: string;
  displayTimeLabel: string;
}

export interface ParseResult {
  status: ParsedStatus;
  rawInput: string;
  items: ParsedDisruptionItem[];
  clarificationQuestion?: string;
  clarificationOptions?: ClarificationOption[];
  errorMessage?: string;
}

export type ConflictKind = 'faculty' | 'batch' | 'room' | 'lab_type' | 'constraint';

export interface ScheduleConflict {
  kind: ConflictKind;
  slotId: SlotId;
  resourceOrBatch: string;
  entryIds: string[];
  message: string;
}

export interface ValidationResult {
  isValid: boolean;
  conflicts: ScheduleConflict[];
  checks: {
    facultyUnique: boolean;
    batchUnique: boolean;
    roomUnique: boolean;
    labIntegrity: boolean;
    constraintCompliance: boolean;
  };
}

export interface CandidateEvaluation {
  label: string;
  faculty: string;
  room: string;
  slotId: SlotId;
  suitable: boolean;
  reason: string;
}

export interface ProposedChange {
  entryId: string;
  batch: string;
  subject: string;
  sessionType: SessionType;
  from: {
    slotId: SlotId;
    faculty: string;
    room: string;
  };
  to: {
    slotId: SlotId;
    faculty: string;
    room: string;
  };
  reason: string;
  changedFields: ('time' | 'faculty' | 'room')[];
  availableAlternatives: CandidateEvaluation[];
  notificationText: string;
}

export interface UnresolvedIssue {
  entryId: string;
  batch: string;
  subject: string;
  sessionType: SessionType;
  slotId: SlotId;
  faculty: string;
  room: string;
  reason: string;
  checkedCandidates: CandidateEvaluation[];
}

export interface ResolutionPlan {
  status: 'resolved' | 'no_solution' | 'no_impact';
  rawInput: string;
  parsedItems: ParsedDisruptionItem[];
  summary: string;
  affectedEntries: TimetableEntry[];
  proposedChanges: ProposedChange[];
  unresolvedIssues: UnresolvedIssue[];
  nextSchedule: TimetableEntry[];
  nextConstraints: ResourceConstraint[];
  validation: ValidationResult;
}

export interface NotificationItem {
  id: string;
  disruptionId: string;
  createdAt: string;
  batch: string;
  subject: string;
  sessionType: SessionType;
  oldSlotId: SlotId;
  newSlotId: SlotId;
  oldFaculty: string;
  newFaculty: string;
  oldRoom: string;
  newRoom: string;
  message: string;
}

export interface DisruptionRecord {
  id: string;
  createdAt: string;
  rawInput: string;
  status: 'resolved' | 'no_solution' | 'no_impact';
  parsedItems: ParsedDisruptionItem[];
  summary: string;
  affectedCount: number;
  changes: ProposedChange[];
  unresolvedIssues: UnresolvedIssue[];
  validationPassed: boolean;
}

export interface AppState {
  originalTimetable: TimetableEntry[];
  currentTimetable: TimetableEntry[];
  constraints: ResourceConstraint[];
  history: DisruptionRecord[];
  notifications: NotificationItem[];
}
