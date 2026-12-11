# Security Specification & Payload-First TDD

## 1. Data Invariants
1. **Workspace Ownership**: A workspace document at `/workspaces/{workspaceId}` can only be read, created, updated, or deleted when `request.auth != null`, `request.auth.token.email_verified == true`, `workspaceId == request.auth.uid`, and `ownerId == request.auth.uid`.
2. **Master Gate Inheritance**: Every subcollection document under `/workspaces/{workspaceId}/services/{serviceId}`, `/clients/{clientId}`, and `/bookings/{bookingId}` requires `get(/databases/$(database)/documents/workspaces/$(workspaceId)).data.ownerId == request.auth.uid` and `ownerId == request.auth.uid`.
3. **Referential Integrity on Bookings**: A booking cannot be created without an existing parent workspace, an existing `clientId` inside `/workspaces/{workspaceId}/clients/{clientId}`, and an existing `serviceId` inside `/workspaces/{workspaceId}/services/{serviceId}`.
4. **Immutable Fields**: `ownerId` and `createdAt` are immutable across all updates. `createdAt` must equal `request.time` on creation, and `updatedAt` must equal `request.time` on creation and update.
5. **Terminal State Locking**: Once a booking reaches `status == 'cancelled'` or `status == 'no_show'`, or `status == 'completed'` with `paymentStatus != 'unpaid'`, further state transitions are denied. A `completed` booking that is `unpaid` may only transition `paymentStatus` (and `updatedAt`) to `paid` or `refunded`.
6. **PII Isolation**: Client emails, phone numbers, and notes, as well as workspace contact details, are never readable via blanket `isSignedIn()` rules or unfiltered `list` queries. Every `list` query strictly validates `resource.data.ownerId == request.auth.uid`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Identity Spoofing on Workspace Create**: `{ ownerId: "victim-uid", businessName: "Evil Salon", ... }` -> Denied (`ownerId != request.auth.uid`).
2. **Unverified Email Access**: Authenticated user with `email_verified: false` attempts to read `/workspaces/{uid}/clients` -> Denied.
3. **Shadow Ghost Field Injection**: Creating a client with an unexpected extra key `{ ..., isAdmin: true }` -> Denied (`hasOnly` check rejects).
4. **Orphaned Booking Create**: Creating a booking referencing a non-existent `serviceId: "fake-service"` -> Denied (`exists()` check rejects).
5. **Cross-Tenant List Scraping**: Authenticated user queries `/workspaces/other-uid/clients` -> Denied (`isWorkspaceOwner` and `resource.data.ownerId == request.auth.uid` reject).
6. **ID Poisoning on Path**: Writing to `/workspaces/{uid}/services/invalid$id..with..chars` -> Denied (`isValidId` regex check rejects).
7. **Denial-of-Wallet Oversized String**: Creating a service with `description` of 10,000 characters -> Denied (`size() <= 500` rejects).
8. **Immutable Field Tampering**: Updating a booking's `createdAt` or `ownerId` -> Denied (`incoming().ownerId == existing().ownerId` and `affectedKeys().hasOnly(...)` reject).
9. **Client Timestamp Forgery**: Creating a client with `createdAt` set to a past client date instead of `request.time` -> Denied (`incoming().createdAt == request.time` rejects).
10. **Terminal State Bypass**: Attempting to revert a `cancelled` booking back to `confirmed` -> Denied (terminal state lock rejects).
11. **Value Type Poisoning**: Updating a booking's `priceCents` to a string `"1000"` or negative integer `-50` -> Denied (`isValidBooking` type/range check rejects).
12. **Unconstrained Update Action**: Updating a service with `affectedKeys` containing `createdAt` alongside `name` -> Denied (`affectedKeys().hasOnly(...)` rejects).
