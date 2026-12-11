import type { Timestamp } from 'firebase/firestore';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'AUD';

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';

export type PaymentStatus = 'unpaid' | 'paid' | 'refunded';

export type WorkspaceTab = 'overview' | 'bookings' | 'clients' | 'services' | 'settings';

export interface Workspace {
  id: string;
  ownerId: string;
  businessName: string;
  category: string;
  email: string;
  phone: string;
  address: string;
  currency: CurrencyCode;
  openHour: number;
  closeHour: number;
  slotIntervalMinutes: 15 | 30 | 60;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface ServiceItem {
  id: string;
  ownerId: string;
  name: string;
  category: string;
  durationMinutes: number;
  priceCents: number;
  description: string;
  active: boolean;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface ClientRecord {
  id: string;
  ownerId: string;
  fullName: string;
  email: string;
  phone: string;
  notes: string;
  preferredService: string;
  totalBookings: number;
  totalSpentCents: number;
  lastVisitDate: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface BookingRecord {
  id: string;
  ownerId: string;
  clientId: string;
  clientName: string;
  serviceId: string;
  serviceName: string;
  date: string;
  startTime: string;
  durationMinutes: number;
  priceCents: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  notes: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}
