import {
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  BookingRecord,
  BookingStatus,
  ClientRecord,
  CurrencyCode,
  PaymentStatus,
  ServiceItem,
  Workspace,
} from '../types';
import { addDaysISO, clampInt, getTodayISO, SCHEMA_LIMITS, sanitizeText } from './validation';

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

export async function createWorkspace(
  uid: string,
  input: {
    businessName: string;
    category: string;
    email: string;
    phone: string;
    address: string;
    currency: CurrencyCode;
    openHour: number;
    closeHour: number;
    slotIntervalMinutes: 15 | 30 | 60;
  },
): Promise<void> {
  const path = `workspaces/${uid}`;
  const openHour = clampInt(
    input.openHour,
    SCHEMA_LIMITS.workspace.openHourMin,
    SCHEMA_LIMITS.workspace.openHourMax,
  );
  const closeHour = clampInt(
    Math.max(openHour + 1, input.closeHour),
    SCHEMA_LIMITS.workspace.closeHourMin,
    SCHEMA_LIMITS.workspace.closeHourMax,
  );
  try {
    await setDoc(doc(db, 'workspaces', uid), {
      ownerId: uid,
      businessName: sanitizeText(input.businessName, SCHEMA_LIMITS.workspace.businessNameMax) || 'My Business',
      category: sanitizeText(input.category, SCHEMA_LIMITS.workspace.categoryMax) || 'Services',
      email: sanitizeText(input.email, SCHEMA_LIMITS.workspace.emailMax),
      phone: sanitizeText(input.phone, SCHEMA_LIMITS.workspace.phoneMax),
      address: sanitizeText(input.address, SCHEMA_LIMITS.workspace.addressMax),
      currency: input.currency,
      openHour,
      closeHour,
      slotIntervalMinutes: input.slotIntervalMinutes,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateWorkspace(
  uid: string,
  input: Pick<
    Workspace,
    | 'businessName'
    | 'category'
    | 'email'
    | 'phone'
    | 'address'
    | 'currency'
    | 'openHour'
    | 'closeHour'
    | 'slotIntervalMinutes'
  >,
): Promise<void> {
  const path = `workspaces/${uid}`;
  const openHour = clampInt(
    input.openHour,
    SCHEMA_LIMITS.workspace.openHourMin,
    SCHEMA_LIMITS.workspace.openHourMax,
  );
  const closeHour = clampInt(
    Math.max(openHour + 1, input.closeHour),
    SCHEMA_LIMITS.workspace.closeHourMin,
    SCHEMA_LIMITS.workspace.closeHourMax,
  );
  try {
    await updateDoc(doc(db, 'workspaces', uid), {
      businessName: sanitizeText(input.businessName, SCHEMA_LIMITS.workspace.businessNameMax) || 'My Business',
      category: sanitizeText(input.category, SCHEMA_LIMITS.workspace.categoryMax) || 'Services',
      email: sanitizeText(input.email, SCHEMA_LIMITS.workspace.emailMax),
      phone: sanitizeText(input.phone, SCHEMA_LIMITS.workspace.phoneMax),
      address: sanitizeText(input.address, SCHEMA_LIMITS.workspace.addressMax),
      currency: input.currency,
      openHour,
      closeHour,
      slotIntervalMinutes: input.slotIntervalMinutes,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function seedSampleStudio(
  uid: string,
  ownerEmail: string,
): Promise<void> {
  const today = getTodayISO();
  const tomorrow = addDaysISO(today, 1);
  const yesterday = addDaysISO(today, -1);

  const svc1Id = 'svc_consultation';
  const svc2Id = 'svc_signature';
  const svc3Id = 'svc_followup';
  const client1Id = 'cli_nora';
  const client2Id = 'cli_devon';
  const client3Id = 'cli_priya';

  try {
    const batch1 = writeBatch(db);
    batch1.set(doc(db, 'workspaces', uid), {
      ownerId: uid,
      businessName: 'Alder & Oak Studio',
      category: 'Wellness & Consulting',
      email: sanitizeText(ownerEmail, SCHEMA_LIMITS.workspace.emailMax),
      phone: '(503) 555-0148',
      address: '418 NW Everett St, Suite 2B, Portland, OR',
      currency: 'USD',
      openHour: 9,
      closeHour: 18,
      slotIntervalMinutes: 30,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const services = [
      {
        id: svc1Id,
        name: 'Initial Discovery Session',
        category: 'Consultation',
        durationMinutes: 45,
        priceCents: 9500,
        description: 'Comprehensive intake assessment, goal alignment, and tailored service roadmap.',
      },
      {
        id: svc2Id,
        name: 'Full 60-Min Treatment',
        category: 'Core Service',
        durationMinutes: 60,
        priceCents: 14500,
        description: 'Signature full-hour hands-on session with personalized post-visit care plan.',
      },
      {
        id: svc3Id,
        name: 'Express Check-In',
        category: 'Follow-Up',
        durationMinutes: 30,
        priceCents: 6500,
        description: 'Focused maintenance appointment for returning clients.',
      },
    ];

    for (const svc of services) {
      batch1.set(doc(db, 'workspaces', uid, 'services', svc.id), {
        ownerId: uid,
        name: svc.name,
        category: svc.category,
        durationMinutes: svc.durationMinutes,
        priceCents: svc.priceCents,
        description: svc.description,
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const clients = [
      {
        id: client1Id,
        fullName: 'Nora Lindqvist',
        email: 'nora.lindqvist@example.com',
        phone: '(503) 555-0192',
        notes: 'Prefers morning slots before noon. Returning monthly client.',
        preferredService: 'Full 60-Min Treatment',
        totalBookings: 1,
        totalSpentCents: 14500,
        lastVisitDate: yesterday,
      },
      {
        id: client2Id,
        fullName: 'Devon Brooks',
        email: 'devon.brooks@example.com',
        phone: '(503) 555-0174',
        notes: 'Referred by Nora. Interested in bi-weekly follow-ups.',
        preferredService: 'Initial Discovery Session',
        totalBookings: 0,
        totalSpentCents: 0,
        lastVisitDate: '',
      },
      {
        id: client3Id,
        fullName: 'Priya Nair',
        email: 'priya.nair@example.com',
        phone: '(503) 555-0126',
        notes: 'Allergic to eucalyptus oil. Prefers text reminders.',
        preferredService: 'Express Check-In',
        totalBookings: 0,
        totalSpentCents: 0,
        lastVisitDate: '',
      },
    ];

    for (const cli of clients) {
      batch1.set(doc(db, 'workspaces', uid, 'clients', cli.id), {
        ownerId: uid,
        fullName: cli.fullName,
        email: cli.email,
        phone: cli.phone,
        notes: cli.notes,
        preferredService: cli.preferredService,
        totalBookings: cli.totalBookings,
        totalSpentCents: cli.totalSpentCents,
        lastVisitDate: cli.lastVisitDate,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch1.commit();

    const batch2 = writeBatch(db);
    const bookings = [
      {
        id: 'bkg_yesterday_done',
        clientId: client1Id,
        clientName: 'Nora Lindqvist',
        serviceId: svc2Id,
        serviceName: 'Full 60-Min Treatment',
        date: yesterday,
        startTime: '10:00',
        durationMinutes: 60,
        priceCents: 14500,
        status: 'completed',
        paymentStatus: 'paid',
        notes: 'Completed smoothly; scheduled next visit.',
      },
      {
        id: 'bkg_today_morning',
        clientId: client2Id,
        clientName: 'Devon Brooks',
        serviceId: svc1Id,
        serviceName: 'Initial Discovery Session',
        date: today,
        startTime: '10:00',
        durationMinutes: 45,
        priceCents: 9500,
        status: 'confirmed',
        paymentStatus: 'unpaid',
        notes: 'First-time intake appointment.',
      },
      {
        id: 'bkg_today_afternoon',
        clientId: client3Id,
        clientName: 'Priya Nair',
        serviceId: svc3Id,
        serviceName: 'Express Check-In',
        date: today,
        startTime: '14:30',
        durationMinutes: 30,
        priceCents: 6500,
        status: 'pending',
        paymentStatus: 'unpaid',
        notes: 'Requested quick afternoon check-in.',
      },
      {
        id: 'bkg_tomorrow',
        clientId: client1Id,
        clientName: 'Nora Lindqvist',
        serviceId: svc2Id,
        serviceName: 'Full 60-Min Treatment',
        date: tomorrow,
        startTime: '11:00',
        durationMinutes: 60,
        priceCents: 14500,
        status: 'confirmed',
        paymentStatus: 'unpaid',
        notes: 'Standard monthly appointment.',
      },
    ];

    for (const bkg of bookings) {
      batch2.set(doc(db, 'workspaces', uid, 'bookings', bkg.id), {
        ownerId: uid,
        clientId: bkg.clientId,
        clientName: bkg.clientName,
        serviceId: bkg.serviceId,
        serviceName: bkg.serviceName,
        date: bkg.date,
        startTime: bkg.startTime,
        durationMinutes: bkg.durationMinutes,
        priceCents: bkg.priceCents,
        status: bkg.status,
        paymentStatus: bkg.paymentStatus,
        notes: bkg.notes,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch2.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `workspaces/${uid}`);
  }
}

export async function saveService(
  uid: string,
  input: {
    id?: string;
    name: string;
    category: string;
    durationMinutes: number;
    priceCents: number;
    description: string;
    active: boolean;
  },
): Promise<string> {
  const id = input.id || makeDocId('svc');
  const path = `workspaces/${uid}/services/${id}`;
  const payload = {
    name: sanitizeText(input.name, SCHEMA_LIMITS.service.nameMax) || 'Service',
    category: sanitizeText(input.category, SCHEMA_LIMITS.service.categoryMax) || 'General',
    durationMinutes: clampInt(
      input.durationMinutes,
      SCHEMA_LIMITS.service.durationMin,
      SCHEMA_LIMITS.service.durationMax,
    ),
    priceCents: clampInt(
      input.priceCents,
      SCHEMA_LIMITS.service.priceCentsMin,
      SCHEMA_LIMITS.service.priceCentsMax,
    ),
    description: sanitizeText(input.description, SCHEMA_LIMITS.service.descriptionMax),
    active: Boolean(input.active),
  };

  try {
    if (input.id) {
      await updateDoc(doc(db, 'workspaces', uid, 'services', id), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'workspaces', uid, 'services', id), {
        ownerId: uid,
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, input.id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function toggleServiceActive(uid: string, service: ServiceItem): Promise<void> {
  const path = `workspaces/${uid}/services/${service.id}`;
  try {
    await updateDoc(doc(db, 'workspaces', uid, 'services', service.id), {
      active: !service.active,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteService(uid: string, serviceId: string): Promise<void> {
  const path = `workspaces/${uid}/services/${serviceId}`;
  try {
    await deleteDoc(doc(db, 'workspaces', uid, 'services', serviceId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveClient(
  uid: string,
  input: {
    id?: string;
    fullName: string;
    email: string;
    phone: string;
    notes: string;
    preferredService: string;
  },
): Promise<string> {
  const id = input.id || makeDocId('cli');
  const path = `workspaces/${uid}/clients/${id}`;
  const editableFields = {
    fullName: sanitizeText(input.fullName, SCHEMA_LIMITS.client.fullNameMax) || 'Client',
    email: sanitizeText(input.email, SCHEMA_LIMITS.client.emailMax),
    phone: sanitizeText(input.phone, SCHEMA_LIMITS.client.phoneMax),
    notes: sanitizeText(input.notes, SCHEMA_LIMITS.client.notesMax),
    preferredService: sanitizeText(input.preferredService, SCHEMA_LIMITS.client.preferredServiceMax),
  };

  try {
    if (input.id) {
      await updateDoc(doc(db, 'workspaces', uid, 'clients', id), {
        ...editableFields,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'workspaces', uid, 'clients', id), {
        ownerId: uid,
        ...editableFields,
        totalBookings: 0,
        totalSpentCents: 0,
        lastVisitDate: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, input.id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteClient(uid: string, clientId: string): Promise<void> {
  const path = `workspaces/${uid}/clients/${clientId}`;
  try {
    await deleteDoc(doc(db, 'workspaces', uid, 'clients', clientId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createBooking(
  uid: string,
  input: {
    client: ClientRecord;
    service: ServiceItem;
    date: string;
    startTime: string;
    status: BookingStatus;
    paymentStatus: PaymentStatus;
    notes: string;
  },
): Promise<string> {
  const id = makeDocId('bkg');
  const path = `workspaces/${uid}/bookings/${id}`;
  try {
    await setDoc(doc(db, 'workspaces', uid, 'bookings', id), {
      ownerId: uid,
      clientId: input.client.id,
      clientName: sanitizeText(input.client.fullName, SCHEMA_LIMITS.booking.clientNameMax),
      serviceId: input.service.id,
      serviceName: sanitizeText(input.service.name, SCHEMA_LIMITS.booking.serviceNameMax),
      date: input.date,
      startTime: input.startTime,
      durationMinutes: clampInt(
        input.service.durationMinutes,
        SCHEMA_LIMITS.booking.durationMin,
        SCHEMA_LIMITS.booking.durationMax,
      ),
      priceCents: clampInt(
        input.service.priceCents,
        SCHEMA_LIMITS.booking.priceCentsMin,
        SCHEMA_LIMITS.booking.priceCentsMax,
      ),
      status: input.status,
      paymentStatus: input.paymentStatus,
      notes: sanitizeText(input.notes, SCHEMA_LIMITS.booking.notesMax),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (input.status === 'completed') {
      const addedSpend = input.paymentStatus === 'paid' ? input.service.priceCents : 0;
      const nextLastVisit =
        !input.client.lastVisitDate || input.date > input.client.lastVisitDate
          ? input.date
          : input.client.lastVisitDate;
      await updateDoc(doc(db, 'workspaces', uid, 'clients', input.client.id), {
        totalBookings: input.client.totalBookings + 1,
        totalSpentCents: input.client.totalSpentCents + addedSpend,
        lastVisitDate: nextLastVisit,
        preferredService: sanitizeText(input.service.name, SCHEMA_LIMITS.client.preferredServiceMax),
        updatedAt: serverTimestamp(),
      });
    }

    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateBookingStatus(
  uid: string,
  booking: BookingRecord,
  nextStatus: BookingStatus,
  nextPaymentStatus: PaymentStatus,
  client?: ClientRecord,
): Promise<void> {
  const path = `workspaces/${uid}/bookings/${booking.id}`;
  try {
    const isPaymentOnlyOnCompleted =
      booking.status === 'completed' &&
      nextStatus === 'completed' &&
      booking.paymentStatus === 'unpaid' &&
      nextPaymentStatus !== 'unpaid';

    if (isPaymentOnlyOnCompleted) {
      await updateDoc(doc(db, 'workspaces', uid, 'bookings', booking.id), {
        paymentStatus: nextPaymentStatus,
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'workspaces', uid, 'bookings', booking.id), {
        status: nextStatus,
        paymentStatus: nextPaymentStatus,
        updatedAt: serverTimestamp(),
      });
    }

    if (client) {
      const becameCompleted = booking.status !== 'completed' && nextStatus === 'completed';
      const becamePaid = booking.paymentStatus !== 'paid' && nextPaymentStatus === 'paid';
      const becameRefundedFromPaid =
        booking.paymentStatus === 'paid' && nextPaymentStatus === 'refunded';

      if (becameCompleted || becamePaid || becameRefundedFromPaid) {
        const nextTotalBookings = becameCompleted
          ? client.totalBookings + 1
          : client.totalBookings;
        let nextTotalSpent = client.totalSpentCents;
        if (becamePaid) {
          nextTotalSpent += booking.priceCents;
        } else if (becameRefundedFromPaid) {
          nextTotalSpent = Math.max(0, nextTotalSpent - booking.priceCents);
        }
        const nextLastVisit =
          becameCompleted && (!client.lastVisitDate || booking.date > client.lastVisitDate)
            ? booking.date
            : client.lastVisitDate;

        await updateDoc(doc(db, 'workspaces', uid, 'clients', client.id), {
          totalBookings: nextTotalBookings,
          totalSpentCents: nextTotalSpent,
          lastVisitDate: nextLastVisit,
          preferredService: sanitizeText(booking.serviceName, SCHEMA_LIMITS.client.preferredServiceMax),
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateBookingDetails(
  uid: string,
  bookingId: string,
  input: {
    client: ClientRecord;
    service: ServiceItem;
    date: string;
    startTime: string;
    status: BookingStatus;
    paymentStatus: PaymentStatus;
    notes: string;
  },
): Promise<void> {
  const path = `workspaces/${uid}/bookings/${bookingId}`;
  try {
    await updateDoc(doc(db, 'workspaces', uid, 'bookings', bookingId), {
      clientId: input.client.id,
      clientName: sanitizeText(input.client.fullName, SCHEMA_LIMITS.booking.clientNameMax),
      serviceId: input.service.id,
      serviceName: sanitizeText(input.service.name, SCHEMA_LIMITS.booking.serviceNameMax),
      date: input.date,
      startTime: input.startTime,
      durationMinutes: clampInt(
        input.service.durationMinutes,
        SCHEMA_LIMITS.booking.durationMin,
        SCHEMA_LIMITS.booking.durationMax,
      ),
      priceCents: clampInt(
        input.service.priceCents,
        SCHEMA_LIMITS.booking.priceCentsMin,
        SCHEMA_LIMITS.booking.priceCentsMax,
      ),
      status: input.status,
      paymentStatus: input.paymentStatus,
      notes: sanitizeText(input.notes, SCHEMA_LIMITS.booking.notesMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteBooking(uid: string, bookingId: string): Promise<void> {
  const path = `workspaces/${uid}/bookings/${bookingId}`;
  try {
    await deleteDoc(doc(db, 'workspaces', uid, 'bookings', bookingId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function getWorkspaceCollections(uid: string) {
  return {
    workspaceDoc: doc(db, 'workspaces', uid),
    servicesCol: collection(db, 'workspaces', uid, 'services'),
    clientsCol: collection(db, 'workspaces', uid, 'clients'),
    bookingsCol: collection(db, 'workspaces', uid, 'bookings'),
  };
}
