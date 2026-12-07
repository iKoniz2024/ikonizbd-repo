import type { WithId } from 'mongodb';
import type { InquiryDoc, InquiryNoteDoc } from '@/lib/db/mongodb';

export type { InquiryDoc, InquiryNoteDoc };

export interface InquiryNote {
  id: string;
  text: string;
  author: string;
  createdAt: string;
}

export type InquiryType = 'quote' | 'free_trial' | 'contact' | 'general';
export type InquiryStatus = 'new' | 'in_progress' | 'completed' | 'rejected' | 'cancelled';

export interface SerializedInquiry {
  _id: string;
  fullName: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  type: InquiryType;
  imageCount: string;
  imageCountRange?: string;
  imageCountEstimated?: number;
  turnaroundTime: string;
  instructions: string;
  attachments: string[];
  referenceLinks: string[];
  status: InquiryStatus;
  assignedTo?: string;
  internalNotes: InquiryNote[];
  source: string;
  createdAt: string;
  updatedAt: string;
}

export interface InquiryStats {
  total: number;
  newCount: number;
  inProgressCount: number;
  completedCount: number;
  rejectedCount: number;
}

/**
 * Infer inquiry type from source or service instructions if type was not set
 */
export function inferInquiryType(
  type?: string,
  source?: string,
  service?: string
): InquiryType {
  if (type === 'quote' || type === 'free_trial' || type === 'contact' || type === 'general') {
    return type;
  }
  const src = (source || '').toLowerCase();
  const srv = (service || '').toLowerCase();

  if (src.includes('trial') || srv.includes('trial')) {
    return 'free_trial';
  }
  if (src.includes('contact') || srv.includes('contact')) {
    return 'contact';
  }
  return 'quote';
}

/**
 * Safely serialize MongoDB InquiryDoc to clean JSON for client consumption
 */
export function serializeInquiry(doc: WithId<InquiryDoc> | (InquiryDoc & { _id?: unknown })): SerializedInquiry {
  const type = inferInquiryType(doc.type, doc.source, doc.service);

  // Extract reference links or drive attachments
  const attachments: string[] = [];
  if (Array.isArray(doc.attachments)) {
    attachments.push(...doc.attachments.filter(Boolean));
  }
  if (Array.isArray(doc.referenceLinks)) {
    attachments.push(...doc.referenceLinks.filter(Boolean));
  }

  // If driveLink was appended to instructions, extract it cleanly
  const rawInstructions = doc.instructions || '';
  const driveMatch = rawInstructions.match(/Assets Link:\s*(https?:\/\/[^\s\n]+)/i);
  if (driveMatch && driveMatch[1] && !attachments.includes(driveMatch[1])) {
    attachments.push(driveMatch[1]);
  }

  const internalNotes: InquiryNote[] = Array.isArray(doc.internalNotes)
    ? doc.internalNotes.map((n: InquiryNoteDoc) => ({
        id: n.id || String(Math.random()),
        text: n.text || '',
        author: n.author || 'Admin',
        createdAt: n.createdAt instanceof Date ? n.createdAt.toISOString() : String(n.createdAt || ''),
      }))
    : [];

  return {
    _id: doc._id?.toString() || '',
    fullName: doc.fullName || 'Anonymous Client',
    email: doc.email || '',
    phone: doc.phone || '',
    company: doc.company || '',
    service: doc.service || 'General Retouching',
    type,
    imageCount: String(doc.imageCountRange || doc.imageCount || '1-10'),
    imageCountRange: doc.imageCountRange,
    imageCountEstimated: doc.imageCountEstimated,
    turnaroundTime: doc.turnaroundTime || '24 Hours (Standard)',
    instructions: rawInstructions,
    attachments: Array.from(new Set(attachments)),
    referenceLinks: Array.isArray(doc.referenceLinks) ? doc.referenceLinks : [],
    status: (doc.status as InquiryStatus) || 'new',
    assignedTo: doc.assignedTo || '',
    internalNotes,
    source: doc.source || 'Website Form',
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : String(doc.createdAt || new Date().toISOString()),
    updatedAt: doc.updatedAt instanceof Date ? doc.updatedAt.toISOString() : String(doc.updatedAt || doc.createdAt || new Date().toISOString()),
  };
}

/**
 * Generate RFC 4180 compliant CSV content from a list of inquiries
 */
const INQUIRY_CSV_HEADERS = [
  'Inquiry ID',
  'Date Submitted',
  'Last Updated',
  'Client Name',
  'Email Address',
  'Phone',
  'Company',
  'Inquiry Type',
  'Service',
  'Image Count / Volume',
  'Turnaround Time',
  'Status',
  'Assigned To',
  'Source',
  'Instructions & Scope',
  'Asset / Cloud Links',
  'Internal Notes Count',
];

function escapeCsvCell(val: unknown): string {
  if (val === null || val === undefined) return '""';
  const str = String(val).replace(/"/g, '""');
  return `"${str}"`;
}

export const INQUIRY_CSV_HEADER_ROW = INQUIRY_CSV_HEADERS.map(escapeCsvCell).join(',');

export function formatInquiryCsvRow(inq: SerializedInquiry): string {
  return [
    inq._id,
    new Date(inq.createdAt).toLocaleString('en-US'),
    new Date(inq.updatedAt).toLocaleString('en-US'),
    inq.fullName,
    inq.email,
    inq.phone,
    inq.company,
    inq.type.toUpperCase(),
    inq.service,
    inq.imageCount,
    inq.turnaroundTime,
    inq.status.toUpperCase(),
    inq.assignedTo || 'Unassigned',
    inq.source,
    inq.instructions,
    inq.attachments.join(' | '),
    inq.internalNotes.length,
  ]
    .map(escapeCsvCell)
    .join(',');
}

export function generateInquiriesCsv(inquiries: SerializedInquiry[]): string {
  return [INQUIRY_CSV_HEADER_ROW, ...inquiries.map(formatInquiryCsvRow)].join('\r\n');
}
