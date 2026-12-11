import type { BookingRecord, CurrencyCode } from '../types';

export const SCHEMA_LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  datePattern: /^\d{4}-\d{2}-\d{2}$/,
  timePattern: /^\d{2}:\d{2}$/,
  workspace: {
    businessNameMax: 120,
    categoryMax: 60,
    emailMax: 160,
    phoneMax: 40,
    addressMax: 240,
    openHourMin: 0,
    openHourMax: 22,
    closeHourMin: 1,
    closeHourMax: 23,
  },
  service: {
    nameMax: 100,
    categoryMax: 60,
    durationMin: 5,
    durationMax: 480,
    priceCentsMin: 0,
    priceCentsMax: 10000000,
    descriptionMax: 500,
  },
  client: {
    fullNameMax: 100,
    emailMax: 160,
    phoneMax: 40,
    notesMax: 1000,
    preferredServiceMax: 100,
  },
  booking: {
    clientNameMax: 100,
    serviceNameMax: 100,
    durationMin: 5,
    durationMax: 480,
    priceCentsMin: 0,
    priceCentsMax: 10000000,
    notesMax: 1000,
  },
} as const;

export function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function clampInt(value: number, min: number, max: number): number {
  const rounded = Math.round(Number.isFinite(value) ? value : min);
  return Math.min(max, Math.max(min, rounded));
}

export function formatMoney(cents: number, currency: CurrencyCode = 'USD'): string {
  const amount = (cents || 0) / 100;
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `$${amount.toFixed(2)}`;
  }
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins === 0 ? `${hrs} hr` : `${hrs} hr ${mins} min`;
}

export function timeToMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number.parseInt(hStr || '0', 10);
  const m = Number.parseInt(mStr || '0', 10);
  return h * 60 + m;
}

export function minutesToHHMM(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, totalMinutes));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatTime12h(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number.parseInt(hStr || '0', 10);
  const m = Number.parseInt(mStr || '0', 10);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysISO(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map((n) => Number.parseInt(n, 10));
  const dt = new Date(y, (m || 1) - 1, (d || 1) + days);
  const ny = dt.getFullYear();
  const nm = String(dt.getMonth() + 1).padStart(2, '0');
  const nd = String(dt.getDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

export function formatReadableDate(isoDate: string): string {
  if (!SCHEMA_LIMITS.datePattern.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split('-').map((n) => Number.parseInt(n, 10));
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function generateTimeSlots(
  openHour: number,
  closeHour: number,
  intervalMinutes: 15 | 30 | 60,
): string[] {
  const slots: string[] = [];
  const startMin = openHour * 60;
  const endMin = closeHour * 60;
  for (let m = startMin; m < endMin; m += intervalMinutes) {
    slots.push(minutesToHHMM(m));
  }
  return slots;
}

export function findOverlappingBooking(
  bookings: BookingRecord[],
  date: string,
  startTime: string,
  durationMinutes: number,
  excludeBookingId?: string,
): BookingRecord | undefined {
  const newStart = timeToMinutes(startTime);
  const newEnd = newStart + durationMinutes;

  return bookings.find((b) => {
    if (b.id === excludeBookingId) return false;
    if (b.date !== date) return false;
    if (b.status === 'cancelled' || b.status === 'no_show') return false;
    const existingStart = timeToMinutes(b.startTime);
    const existingEnd = existingStart + b.durationMinutes;
    return newStart < existingEnd && newEnd > existingStart;
  });
}
