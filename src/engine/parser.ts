import {
  FACULTY_DIRECTORY,
  formatSlotList,
  ROOM_DIRECTORY,
  TIME_SLOTS,
} from '../data/initialData';
import type {
  ParsedDisruptionItem,
  ParseResult,
  SlotId,
} from '../types/schedule';

const ALL_SLOTS: SlotId[] = TIME_SLOTS.map((s) => s.id);

function normalize(input: string): string {
  return input
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function detectTimeSlots(text: string): { slots: SlotId[]; explicit: boolean } {
  // Ranges / qualifiers first
  if (
    /\b(all day|entire day|whole day|full day|today|completely|all lectures|all slots|entire schedule)\b/.test(
      text,
    ) &&
    !/\b(after|from|post|onwards|starting|before|until|till|\d{1,2}\s*(?:to|-|–)\s*\d{1,2}|at\s+\d{1,2})\b/.test(
      text,
    )
  ) {
    return { slots: [...ALL_SLOTS], explicit: true };
  }

  // "after 11", "from 11", "post 11", "11 onwards", "11 to 1", "11-1", "starting 11"
  if (
    /\b(after|from|post|starting|since)\s+11(?::00)?\s*(?:am)?\b/.test(text) ||
    /\b11(?::00)?\s*(?:am)?\s*(?:onwards|onward|and later)\b/.test(text) ||
    /\b11(?::00)?\s*(?:am)?\s*(?:to|-|–)\s*(?:1|13)(?::00)?\s*(?:pm)?\b/.test(text)
  ) {
    return { slots: ['11-12', '12-13'], explicit: true };
  }

  // "after 12", "from 12", "post 12", "12 onwards", "12 to 1", "12-1", "12-13"
  if (
    /\b(after|from|post|starting|since)\s+12(?::00)?\s*(?:pm|noon)?\b/.test(text) ||
    /\b12(?::00)?\s*(?:pm)?\s*(?:onwards|onward)\b/.test(text) ||
    /\b12(?::00)?\s*(?:pm)?\s*(?:to|-|–)\s*(?:1|13)(?::00)?\s*(?:pm)?\b/.test(text) ||
    /\b(last lecture|third lecture|3rd lecture|third hour|final slot|noon slot)\b/.test(text)
  ) {
    return { slots: ['12-13'], explicit: true };
  }

  // "before 11", "10 to 11", "10-11", "first lecture", "first hour"
  if (
    /\b(before|until|till)\s+11(?::00)?\s*(?:am)?\b/.test(text) ||
    /\b10(?::00)?\s*(?:am)?\s*(?:to|-|–)\s*11(?::00)?\s*(?:am)?\b/.test(text) ||
    /\b(first lecture|1st lecture|first hour|first slot|opening lecture)\b/.test(text)
  ) {
    return { slots: ['10-11'], explicit: true };
  }

  // "10 to 12", "10-12", "before 12"
  if (
    /\b(before|until|till)\s+12(?::00)?\s*(?:pm)?\b/.test(text) ||
    /\b10(?::00)?\s*(?:am)?\s*(?:to|-|–)\s*12(?::00)?\s*(?:pm)?\b/.test(text)
  ) {
    return { slots: ['10-11', '11-12'], explicit: true };
  }

  // "11 to 12", "11-12", "second lecture"
  if (
    /\b11(?::00)?\s*(?:am)?\s*(?:to|-|–)\s*12(?::00)?\s*(?:pm)?\b/.test(text) ||
    /\b(second lecture|2nd lecture|second hour|second slot)\b/.test(text)
  ) {
    return { slots: ['11-12'], explicit: true };
  }

  // Explicit single hour mentions: "at 10", "at 11", "at 12", "10 am", "11 am", "12 pm"
  const explicitSlots: SlotId[] = [];
  if (/\b(?:at|for|in)\s+10(?::00)?\b|\b10\s*am\b/.test(text)) {
    explicitSlots.push('10-11');
  }
  if (/\b(?:at|for|in)\s+11(?::00)?\b|\b11\s*am\b/.test(text)) {
    explicitSlots.push('11-12');
  }
  if (/\b(?:at|for|in)\s+12(?::00)?\b|\b12\s*pm\b/.test(text)) {
    explicitSlots.push('12-13');
  }

  if (explicitSlots.length > 0) {
    return { slots: explicitSlots, explicit: true };
  }

  return { slots: [...ALL_SLOTS], explicit: false };
}

function detectReason(text: string, resourceType: 'faculty' | 'room', isLab: boolean): string {
  if (resourceType === 'faculty') {
    if (/\b(sick|ill|unwell|medical|fever|doctor|hospital)\b/.test(text)) {
      return 'Medical / sick leave';
    }
    if (/\b(meeting|seminar|conference|workshop|duty|exam)\b/.test(text)) {
      return 'Official duty / meeting';
    }
    if (/\b(emergency|urgent|personal)\b/.test(text)) {
      return 'Urgent personal absence';
    }
    if (/\b(leave|absent|off|vacation|holiday)\b/.test(text)) {
      return 'Faculty leave';
    }
    return 'Faculty unavailable';
  }

  if (isLab) {
    if (/\b(computer|pc|system|machine|software|network|wifi|internet|server|lan)\b/.test(text)) {
      return 'Lab computers / network issue';
    }
    if (/\b(power|electricity|blackout|ups|ac|cooling)\b/.test(text)) {
      return 'Power / facility outage';
    }
    if (/\b(maintenance|repair|renovation|cleaning)\b/.test(text)) {
      return 'Scheduled maintenance';
    }
    return 'Lab unavailable';
  }

  if (/\b(projector|smartboard|screen|audio|mic|speaker|hdmi)\b/.test(text)) {
    return 'AV / projector malfunction';
  }
  if (/\b(power|ac|light|fan|electricity)\b/.test(text)) {
    return 'Power / AC outage';
  }
  if (/\b(booked|occupied|event|exam|seminar|reserved|meeting)\b/.test(text)) {
    return 'Room booked / occupied';
  }
  if (/\b(maintenance|repair|renovation|painting|leak|water)\b/.test(text)) {
    return 'Maintenance / repair';
  }
  return 'Room unavailable';
}

function hasDisruptionIntent(text: string): boolean {
  return /\b(leave|absent|sick|unwell|medical|emergency|unavailable|not available|not coming|wont come|cant come|cant make|cannot make|off|down|broken|not working|out of order|maintenance|repair|faulty|issue|problem|crash|crashed|dead|offline|power|projector|ac|closed|blocked|booked|occupied|reserved|cancelled|canceled|cancel|reschedule|move|shift|replace|substitute|cover|swap|no pc|no computer|missing|damaged)\b/.test(
    text,
  );
}

function findFacultyMatches(text: string): string[] {
  const matched: string[] = [];
  if (/\b(all teachers|all faculty|every teacher|everyone|no teachers|all staff)\b/.test(text)) {
    return FACULTY_DIRECTORY.map((f) => f.name);
  }
  for (const fac of FACULTY_DIRECTORY) {
    const regex = new RegExp(`\\b${fac.name.toLowerCase()}\\b`, 'i');
    if (regex.test(text)) {
      matched.push(fac.name);
    }
  }
  return matched;
}

function findRoomMatches(text: string): string[] {
  const matched = new Set<string>();

  if (/\b(both labs|all labs|every lab|no labs)\b/.test(text)) {
    for (const r of ROOM_DIRECTORY.filter((room) => room.type === 'lab')) {
      matched.add(r.name);
    }
  }

  if (/\b(all rooms|all classrooms|every room|all classes)\b/.test(text)) {
    for (const r of ROOM_DIRECTORY.filter((room) => room.type === 'classroom')) {
      matched.add(r.name);
    }
  }

  // Handle "lab 1 and lab 2" or "lab 1 and 2" or "lab 1 & 2"
  if (/\blabs?\s*1\s*(?:and|&|,)\s*(?:lab\s*)?2\b|\blabs?\s*2\s*(?:and|&|,)\s*(?:lab\s*)?1\b/.test(text)) {
    matched.add('Lab 1');
    matched.add('Lab 2');
  }

  // Handle "rooms 301 and 302" / "301, 302 and 303"
  const multiRoomBlock = text.match(/\brooms?\s+((?:30[123]\s*(?:,|and|&|\s)+)*30[123])\b/);
  if (multiRoomBlock) {
    const nums = multiRoomBlock[1].match(/30[123]/g) ?? [];
    for (const num of nums) {
      matched.add(`Room ${num}`);
    }
  }

  if (/\b(?:computer\s+)?lab[\s-]*1\b|\bl1\b/.test(text)) matched.add('Lab 1');
  if (/\b(?:computer\s+)?lab[\s-]*2\b|\bl2\b/.test(text)) matched.add('Lab 2');
  if (/\b(?:room|rm|r|class(?:room)?)[\s-]*301\b|\b301\b/.test(text)) matched.add('Room 301');
  if (/\b(?:room|rm|r|class(?:room)?)[\s-]*302\b|\b302\b/.test(text)) matched.add('Room 302');
  if (/\b(?:room|rm|r|class(?:room)?)[\s-]*303\b|\b303\b/.test(text)) matched.add('Room 303');

  return Array.from(matched);
}

/**
 * Deterministic natural-language parser for scheduling disruptions.
 * Interprets diverse phrasings and asks for clarification when ambiguous.
 */
export function parseDisruptionInput(rawInput: string): ParseResult {
  const cleaned = rawInput.trim();
  if (!cleaned) {
    return {
      status: 'unrecognized',
      rawInput,
      items: [],
      errorMessage: 'Please describe the scheduling disruption before running VELAPATRIKA.',
    };
  }

  const text = normalize(cleaned);
  const facultyMatches = findFacultyMatches(text);
  const roomMatches = findRoomMatches(text);
  const { slots, explicit: hasExplicitTime } = detectTimeSlots(text);
  const intentDetected = hasDisruptionIntent(text);

  // Ambiguous: generic resource reference without identifying WHICH teacher / room / lab
  if (facultyMatches.length === 0 && roomMatches.length === 0) {
    if (/\b(teacher|faculty|professor|prof|sir|madam|mam|lecturer|instructor|someone)\b/.test(text)) {
      return {
        status: 'ambiguous',
        rawInput: cleaned,
        items: [],
        clarificationQuestion:
          'Which faculty member is unavailable, and for which time window?',
        clarificationOptions: [
          { label: 'Patil sir after 11', prompt: 'Patil sir is on leave after 11.' },
          { label: 'Kulkarni sir all day', prompt: 'Kulkarni sir is on leave today.' },
          { label: 'Joshi sir at 12', prompt: 'Joshi sir is on leave at 12.' },
          { label: 'Deshmukh sir after 11', prompt: 'Deshmukh sir is on leave after 11.' },
        ],
      };
    }

    if (/\b(lab|computer|pc|system|dbms lab)\b/.test(text)) {
      return {
        status: 'ambiguous',
        rawInput: cleaned,
        items: [],
        clarificationQuestion:
          'Which lab is affected? Please specify Lab 1, Lab 2, or both.',
        clarificationOptions: [
          { label: 'Lab 2 down today', prompt: 'Lab 2 computers are not working today.' },
          { label: 'Lab 1 unavailable', prompt: 'Lab 1 is unavailable today.' },
          { label: 'Both labs down', prompt: 'Lab 1 and Lab 2 are both down today.' },
        ],
      };
    }

    if (/\b(room|classroom|class|hall|projector|ac)\b/.test(text)) {
      return {
        status: 'ambiguous',
        rawInput: cleaned,
        items: [],
        clarificationQuestion:
          'Which classroom is unavailable? We currently track Room 301, Room 302, and Room 303.',
        clarificationOptions: [
          { label: 'Room 301 unavailable', prompt: 'Room 301 is unavailable today.' },
          { label: 'Room 302 unavailable', prompt: 'Room 302 is unavailable today.' },
          { label: 'Room 303 unavailable', prompt: 'Room 303 is unavailable today.' },
        ],
      };
    }

    return {
      status: 'unrecognized',
      rawInput: cleaned,
      items: [],
      clarificationQuestion:
        'I could not identify a specific faculty member, classroom, or lab. Could you name the affected resource?',
      clarificationOptions: [
        { label: 'Patil sir leave after 11', prompt: 'Patil sir is on leave after 11.' },
        { label: 'Lab 2 computers down', prompt: 'Lab 2 computers are not working today.' },
        { label: 'Room 301 unavailable', prompt: 'Room 301 is unavailable.' },
      ],
    };
  }

  // Named a faculty member, e.g. just "Patil sir", with no disruption intent at all
  if (!intentDetected && facultyMatches.length > 0 && roomMatches.length === 0) {
    const name = facultyMatches[0];
    return {
      status: 'ambiguous',
      rawInput: cleaned,
      items: [],
      clarificationQuestion: `What issue affects ${name} Sir's schedule today? Please confirm the time slot.`,
      clarificationOptions: [
        { label: `${name} on leave after 11`, prompt: `${name} sir is on leave after 11.` },
        { label: `${name} on leave all day`, prompt: `${name} sir is on leave today.` },
        { label: `${name} unavailable 10–11`, prompt: `${name} sir is unavailable from 10 to 11.` },
      ],
    };
  }

  // Named a room with no disruption intent
  if (!intentDetected && roomMatches.length > 0 && facultyMatches.length === 0) {
    const r = roomMatches[0];
    return {
      status: 'ambiguous',
      rawInput: cleaned,
      items: [],
      clarificationQuestion: `Is ${r} unavailable today, and during which hours?`,
      clarificationOptions: [
        { label: `${r} unavailable all day`, prompt: `${r} is unavailable today.` },
        { label: `${r} unavailable 11–12`, prompt: `${r} is unavailable from 11 to 12.` },
        { label: `${r} unavailable 12–1`, prompt: `${r} is unavailable from 12 to 1.` },
      ],
    };
  }

  // Single faculty member named with leave/absent but NO time qualifier ("Patil is on leave")
  // Ask clarification when Patil teaches multiple slots to avoid unsafe assumptions.
  if (
    facultyMatches.length === 1 &&
    roomMatches.length === 0 &&
    !hasExplicitTime &&
    facultyMatches[0] === 'Patil'
  ) {
    return {
      status: 'ambiguous',
      rawInput: cleaned,
      items: [],
      clarificationQuestion:
        'Patil Sir teaches both 10–11 (SY-A DSA) and 11–12 (SY-B DSA). Which time window is affected?',
      clarificationOptions: [
        { label: 'After 11 (SY-B DSA only)', prompt: 'Patil sir is on leave after 11.' },
        { label: 'All day (10–1, both classes)', prompt: 'Patil sir is on leave today.' },
        { label: '10–11 (SY-A DSA only)', prompt: 'Patil sir is on leave from 10 to 11.' },
      ],
    };
  }

  const items: ParsedDisruptionItem[] = [];

  for (const name of facultyMatches) {
    items.push({
      resourceType: 'faculty',
      resourceName: name,
      slotIds: [...slots],
      reason: detectReason(text, 'faculty', false),
      displayTimeLabel: formatSlotList(slots),
    });
  }

  for (const roomName of roomMatches) {
    const isLab = roomName.toLowerCase().includes('lab');
    items.push({
      resourceType: 'room',
      resourceName: roomName,
      slotIds: [...slots],
      reason: detectReason(text, 'room', isLab),
      displayTimeLabel: formatSlotList(slots),
    });
  }

  return {
    status: 'parsed',
    rawInput: cleaned,
    items,
  };
}
