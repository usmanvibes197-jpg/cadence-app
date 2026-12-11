// Security specification payload definitions verifying the "Dirty Dozen" invariants.
// Designed for pure TypeScript validation without external unit-test dependencies.

export interface AdversarialPayloadCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'create' | 'update' | 'get' | 'list';
  payload: Record<string, unknown>;
  expectedOutcome: 'PERMISSION_DENIED';
  violatedPillar: string;
}

export const DIRTY_DOZEN_PAYLOADS: AdversarialPayloadCase[] = [
  {
    id: 1,
    name: 'Identity Spoofing on Workspace Create',
    collectionPath: '/workspaces/attacker-uid',
    operation: 'create',
    payload: { ownerId: 'victim-uid', businessName: 'Hijacked Studio' },
    expectedOutcome: 'PERMISSION_DENIED',
    violatedPillar: 'Validation Blueprints - Identity Integrity',
  },
  {
    id: 2,
    name: 'Unverified Email Read Attempt',
    collectionPath: '/workspaces/user-uid/clients/client-1',
    operation: 'get',
    payload: { emailVerified: false },
    expectedOutcome: 'PERMISSION_DENIED',
    violatedPillar: 'PII Isolation & Verified Users',
  },
  {
    id: 3,
    name: 'Shadow Ghost Field Injection',
    collectionPath: '/workspaces/user-uid/clients/client-1',
    operation: 'create',
    payload: { ownerId: 'user-uid', fullName: 'Ada', isAdmin: true },
    expectedOutcome: 'PERMISSION_DENIED',
    violatedPillar: 'Validation Blueprints - Strict Keys',
  },
  {
    id: 4,
    name: 'Orphaned Booking Create',
    collectionPath: '/workspaces/user-uid/bookings/booking-1',
    operation: 'create',
    payload: { ownerId: 'user-uid', clientId: 'missing-client', serviceId: 'missing-service' },
    expectedOutcome: 'PERMISSION_DENIED',
    violatedPillar: 'Global Consistency Invariant',
  },
  {
    id: 5,
    name: 'Cross-Tenant List Scraping',
    collectionPath: '/workspaces/other-uid/clients',
    operation: 'list',
    payload: { requesterUid: 'attacker-uid' },
    expectedOutcome: 'PERMISSION_DENIED',
    violatedPillar: 'Secure List Queries',
  },
  {
    id: 6,
    name: 'ID Poisoning on Document Path',
    collectionPath: '/workspaces/user-uid/services/bad$id..chars',
    operation: 'create',
    payload: { ownerId: 'user-uid', name: 'Cut' },
    expectedOutcome: 'PERMISSION_DENIED',
    violatedPillar: 'Path Variable Hardening',
  },
  {
    id: 7,
    name: 'Denial-of-Wallet Oversized Description',
    collectionPath: '/workspaces/user-uid/services/svc-1',
    operation: 'create',
    payload: { ownerId: 'user-uid', description: 'x'.repeat(2000) },
    expectedOutcome: 'PERMISSION_DENIED',
    violatedPillar: 'Mandatory Size Enforcements',
  },
  {
    id: 8,
    name: 'Immutable Field Tampering',
    collectionPath: '/workspaces/user-uid/bookings/booking-1',
    operation: 'update',
    payload: { ownerId: 'other-uid' },
    expectedOutcome: 'PERMISSION_DENIED',
    violatedPillar: 'Immortal Field Rule',
  },
  {
    id: 9,
    name: 'Client Timestamp Forgery',
    collectionPath: '/workspaces/user-uid/clients/client-1',
    operation: 'create',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expectedOutcome: 'PERMISSION_DENIED',
    violatedPillar: 'Temporal Integrity',
  },
  {
    id: 10,
    name: 'Terminal State Bypass',
    collectionPath: '/workspaces/user-uid/bookings/booking-cancelled',
    operation: 'update',
    payload: { status: 'confirmed' },
    expectedOutcome: 'PERMISSION_DENIED',
    violatedPillar: 'Terminal State Locking',
  },
  {
    id: 11,
    name: 'Value Type & Range Poisoning',
    collectionPath: '/workspaces/user-uid/bookings/booking-1',
    operation: 'update',
    payload: { priceCents: -500 },
    expectedOutcome: 'PERMISSION_DENIED',
    violatedPillar: 'Validation Blueprints - Type & Boundary Safety',
  },
  {
    id: 12,
    name: 'Unconstrained Update Key Mutation',
    collectionPath: '/workspaces/user-uid/services/svc-1',
    operation: 'update',
    payload: { name: 'Updated', createdAt: '2026-01-01T00:00:00Z' },
    expectedOutcome: 'PERMISSION_DENIED',
    violatedPillar: 'Action-Based Update Pattern',
  },
];
