import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatSlotList, getFacultyDisplayTitle, SLOT_MAP } from '../data/initialData';
import type {
  NotificationItem,
  ResourceConstraint,
  TimetableEntry,
  ValidationResult,
} from '../types/schedule';

interface ExportTimetablePdfOptions {
  currentTimetable: TimetableEntry[];
  originalTimetable: TimetableEntry[];
  constraints: ResourceConstraint[];
  validation: ValidationResult;
  notifications: NotificationItem[];
  batchFilter?: 'all' | 'SY-A' | 'SY-B';
}

interface JsPdfWithAutoTable extends jsPDF {
  lastAutoTable?: {
    finalY: number;
  };
}

const BRAND_PRIMARY: [number, number, number] = [120, 31, 53]; // #781F35
const BRAND_DEEP: [number, number, number] = [94, 23, 41]; // #5E1729
const GOLD: [number, number, number] = [198, 156, 85]; // #C69C55
const INK: [number, number, number] = [41, 35, 41]; // #292329
const MUTED: [number, number, number] = [120, 109, 112]; // #786D70
const SUCCESS: [number, number, number] = [22, 132, 91]; // #16845B
const DANGER: [number, number, number] = [198, 61, 79]; // #C63D4F
const SOFT_BG: [number, number, number] = [250, 247, 242]; // #FAF7F2
const HIGHLIGHT_BG: [number, number, number] = [245, 232, 236]; // #F5E8EC
const BORDER_WARM: [number, number, number] = [231, 223, 216]; // #E7DFD8
const HEAD_SOFT: [number, number, number] = [246, 241, 235];

export function exportTimetableSummaryPdf({
  currentTimetable,
  originalTimetable,
  constraints,
  validation,
  notifications,
  batchFilter = 'all',
}: ExportTimetablePdfOptions): string {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  }) as JsPdfWithAutoTable;

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;
  const contentWidth = pageWidth - margin * 2;
  const now = new Date();
  const generatedLabel = now.toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const rows =
    batchFilter === 'all'
      ? currentTimetable
      : currentTimetable.filter((e) => e.batch === batchFilter);

  const modifiedEntries = rows.filter((e) => e.modified);

  // Header banner
  doc.setFillColor(...BRAND_PRIMARY);
  doc.rect(0, 0, pageWidth, 88, 'F');
  doc.setFillColor(...BRAND_DEEP);
  doc.rect(pageWidth * 0.62, 0, pageWidth * 0.38, 88, 'F');

  // Subtle champagne gold accent stripe at bottom of header
  doc.setFillColor(...GOLD);
  doc.rect(0, 88, pageWidth, 3.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('VELAPATRIKA', margin, 42);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(246, 232, 206);
  doc.text('Timetable Summary Report  |  Where Every Schedule Finds Its Order.', margin, 62);

  doc.setFontSize(9.5);
  doc.setTextColor(255, 255, 255);
  doc.text(`Generated: ${generatedLabel}`, pageWidth - margin, 42, { align: 'right' });
  doc.text(
    batchFilter === 'all' ? 'Scope: SY-A & SY-B (10:00 – 13:00)' : `Scope: Batch ${batchFilter}`,
    pageWidth - margin,
    62,
    { align: 'right' },
  );

  let y = 114;

  // Compact KPI summary row (4 equal boxes)
  const boxGap = 10;
  const boxWidth = (contentWidth - boxGap * 3) / 4;
  const boxHeight = 54;
  const summaryStats: { label: string; value: string; color: [number, number, number] }[] = [
    { label: 'TOTAL CLASSES', value: String(rows.length), color: INK },
    {
      label: 'MODIFIED SESSIONS',
      value: String(modifiedEntries.length),
      color: modifiedEntries.length > 0 ? BRAND_PRIMARY : INK,
    },
    {
      label: 'ACTIVE CONSTRAINTS',
      value: String(constraints.length),
      color: constraints.length > 0 ? DANGER : INK,
    },
    {
      label: 'CONFLICT STATUS',
      value: validation.isValid ? 'Verified Clear' : `${validation.conflicts.length} Clash(es)`,
      color: validation.isValid ? SUCCESS : DANGER,
    },
  ];

  summaryStats.forEach((stat, index) => {
    const x = margin + index * (boxWidth + boxGap);
    doc.setFillColor(...SOFT_BG);
    doc.setDrawColor(...BORDER_WARM);
    doc.roundedRect(x, y, boxWidth, boxHeight, 6, 6, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    doc.text(stat.label, x + 12, y + 18);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13.5);
    doc.setTextColor(...stat.color);
    doc.text(stat.value, x + 12, y + 39);
  });

  y += boxHeight + 24;

  // Section 1: Current Active Timetable
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.5);
  doc.setTextColor(...INK);
  doc.text('1. Current Active Timetable', margin, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  doc.text('Rows highlighted in soft burgundy reflect resolved schedule updates.', margin, y + 14);

  autoTable(doc, {
    startY: y + 24,
    margin: { left: margin, right: margin },
    head: [['Time Slot', 'Batch', 'Subject', 'Type', 'Faculty', 'Room / Lab', 'Status']],
    body: rows.map((entry) => {
      const slot = SLOT_MAP[entry.slotId];
      const facultyCell =
        entry.modified && entry.originalFaculty && entry.originalFaculty !== entry.faculty
          ? `${entry.faculty}\n(was ${entry.originalFaculty})`
          : entry.faculty;
      const roomCell =
        entry.modified && entry.originalRoom && entry.originalRoom !== entry.room
          ? `${entry.room}\n(was ${entry.originalRoom})`
          : entry.room;
      const timeCell =
        entry.modified && entry.originalSlotId && entry.originalSlotId !== entry.slotId
          ? `${slot.shortLabel}\n(was ${SLOT_MAP[entry.originalSlotId].shortLabel})`
          : slot.shortLabel;

      return [
        timeCell,
        entry.batch,
        entry.subject,
        entry.type === 'lab' ? 'Lab' : 'Lecture',
        facultyCell,
        roomCell,
        entry.modified ? 'Modified' : 'Unchanged',
      ];
    }),
    styles: {
      font: 'helvetica',
      fontSize: 9,
      cellPadding: 8,
      textColor: INK,
      lineColor: BORDER_WARM,
      lineWidth: 0.6,
      valign: 'middle',
    },
    headStyles: {
      fillColor: INK,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
      halign: 'left',
    },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 66 },
      1: { cellWidth: 46 },
      3: { cellWidth: 48 },
      6: { cellWidth: 62, halign: 'center' },
    },
    didParseCell(data) {
      if (data.section === 'body') {
        const entry = rows[data.row.index];
        if (entry?.modified) {
          data.cell.styles.fillColor = HIGHLIGHT_BG;
          if (data.column.index === 6) {
            data.cell.styles.textColor = BRAND_PRIMARY;
            data.cell.styles.fontStyle = 'bold';
          }
        } else if (data.column.index === 6) {
          data.cell.styles.textColor = MUTED;
        }
      }
    },
  });

  y = (doc.lastAutoTable?.finalY ?? y + 120) + 26;

  // Section 2: Changes Applied vs Original (if any)
  if (modifiedEntries.length > 0) {
    if (y > pageHeight - 170) {
      doc.addPage();
      y = margin;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12.5);
    doc.setTextColor(...INK);
    doc.text('2. Summary of Changes & Reasoning', margin, y);

    autoTable(doc, {
      startY: y + 12,
      margin: { left: margin, right: margin },
      head: [['Class', 'Original Assignment', 'Updated Assignment', 'Reasoning']],
      body: modifiedEntries.map((entry) => {
        const orig =
          originalTimetable.find((o) => o.id === entry.id) ?? entry;
        const fromSlot = entry.originalSlotId ?? orig.slotId;
        const fromFaculty = entry.originalFaculty ?? orig.faculty;
        const fromRoom = entry.originalRoom ?? orig.room;

        return [
          `${entry.batch} · ${entry.subject}`,
          `${SLOT_MAP[fromSlot].shortLabel} | ${fromFaculty} | ${fromRoom}`,
          `${SLOT_MAP[entry.slotId].shortLabel} | ${entry.faculty} | ${entry.room}`,
          entry.modificationReason ?? 'Reassigned to maintain a conflict-free timetable.',
        ];
      }),
      styles: {
        font: 'helvetica',
        fontSize: 8.5,
        cellPadding: 7,
        textColor: INK,
        lineColor: BORDER_WARM,
        lineWidth: 0.6,
        valign: 'top',
      },
      headStyles: {
        fillColor: BRAND_PRIMARY,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8.2,
      },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 92 },
        1: { cellWidth: 112, textColor: MUTED },
        2: { cellWidth: 112, textColor: BRAND_PRIMARY, fontStyle: 'bold' },
      },
    });

    y = (doc.lastAutoTable?.finalY ?? y + 100) + 26;
  }

  // Section 3: Conflict Validation Checklist
  if (y > pageHeight - 150) {
    doc.addPage();
    y = margin;
  }

  const nextSectionNum = modifiedEntries.length > 0 ? 3 : 2;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.5);
  doc.setTextColor(...INK);
  doc.text(`${nextSectionNum}. Deterministic Conflict Validation`, margin, y);

  const checks: [string, boolean][] = [
    ['Teacher Uniqueness (no faculty double-booked)', validation.checks.facultyUnique],
    ['Class Uniqueness (no batch double-booked)', validation.checks.batchUnique],
    ['Room Uniqueness (no room/lab double-booked)', validation.checks.roomUnique],
    ['Lab Integrity (lab sessions assigned only to labs)', validation.checks.labIntegrity],
    ['Constraint Compliance (unavailable resources respected)', validation.checks.constraintCompliance],
  ];

  autoTable(doc, {
    startY: y + 12,
    margin: { left: margin, right: margin },
    head: [['Validation Rule', 'Result']],
    body: checks.map(([rule, ok]) => [rule, ok ? 'PASS' : 'FAIL']),
    styles: {
      font: 'helvetica',
      fontSize: 8.8,
      cellPadding: 6.5,
      lineColor: BORDER_WARM,
      lineWidth: 0.6,
    },
    headStyles: {
      fillColor: HEAD_SOFT,
      textColor: INK,
      fontStyle: 'bold',
      fontSize: 8.2,
    },
    columnStyles: {
      1: { halign: 'center', cellWidth: 74, fontStyle: 'bold' },
    },
    didParseCell(data) {
      if (data.section === 'body' && data.column.index === 1) {
        const passed = data.cell.raw === 'PASS';
        data.cell.styles.textColor = passed ? SUCCESS : DANGER;
      }
    },
  });

  y = (doc.lastAutoTable?.finalY ?? y + 100) + 24;

  // Section 4: Active Unavailability Constraints (if any)
  if (constraints.length > 0) {
    if (y > pageHeight - 130) {
      doc.addPage();
      y = margin;
    }

    const num = nextSectionNum + 1;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12.5);
    doc.setTextColor(...INK);
    doc.text(`${num}. Active Unavailability Constraints`, margin, y);

    autoTable(doc, {
      startY: y + 12,
      margin: { left: margin, right: margin },
      head: [['Resource', 'Type', 'Unavailable Window', 'Reason']],
      body: constraints.map((c) => [
        c.resourceType === 'faculty' ? getFacultyDisplayTitle(c.resourceName) : c.resourceName,
        c.resourceType === 'faculty' ? 'Faculty' : 'Room / Lab',
        formatSlotList(c.slotIds),
        c.reason,
      ]),
      styles: {
        font: 'helvetica',
        fontSize: 8.5,
        cellPadding: 6.5,
        textColor: INK,
        lineColor: BORDER_WARM,
        lineWidth: 0.6,
      },
      headStyles: {
        fillColor: HEAD_SOFT,
        textColor: INK,
        fontStyle: 'bold',
        fontSize: 8.2,
      },
    });

    y = (doc.lastAutoTable?.finalY ?? y + 90) + 24;
  }

  // Optional Section: Student Announcements
  const relevantNotifications =
    batchFilter === 'all'
      ? notifications
      : notifications.filter((n) => n.batch === batchFilter);

  if (relevantNotifications.length > 0) {
    if (y > pageHeight - 130) {
      doc.addPage();
      y = margin;
    }

    const num = nextSectionNum + (constraints.length > 0 ? 2 : 1);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12.5);
    doc.setTextColor(...INK);
    doc.text(`${num}. Student Announcements`, margin, y);

    autoTable(doc, {
      startY: y + 12,
      margin: { left: margin, right: margin },
      head: [['Batch & Subject', 'Announcement']],
      body: relevantNotifications.map((n) => [`${n.batch}\n${n.subject}`, n.message]),
      styles: {
        font: 'helvetica',
        fontSize: 8.6,
        cellPadding: 7,
        textColor: INK,
        lineColor: BORDER_WARM,
        lineWidth: 0.6,
      },
      headStyles: {
        fillColor: HEAD_SOFT,
        textColor: INK,
        fontStyle: 'bold',
        fontSize: 8.2,
      },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 96 },
      },
    });
  }

  // Footer on every page
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setDrawColor(...BORDER_WARM);
    doc.line(margin, pageHeight - 36, pageWidth - margin, pageHeight - 36);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(...MUTED);
    doc.text('VELAPATRIKA — Where Every Schedule Finds Its Order.', margin, pageHeight - 21);
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin, pageHeight - 21, {
      align: 'right',
    });
  }

  const dateStamp = now.toISOString().slice(0, 10);
  const scopeSlug = batchFilter === 'all' ? 'all-batches' : batchFilter.toLowerCase();
  const filename = `velapatrika-timetable-${scopeSlug}-${dateStamp}.pdf`;
  doc.save(filename);
  return filename;
}
