import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './firebase';
import type {
  BookingRecord,
  ClientRecord,
  ServiceItem,
  Workspace,
  WorkspaceTab,
} from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingView } from './components/LandingView';
import { OnboardingView } from './components/OnboardingView';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { OverviewView } from './components/OverviewView';
import { BookingsView } from './components/BookingsView';
import { ClientsView } from './components/ClientsView';
import { ServicesView } from './components/ServicesView';
import { SettingsView } from './components/SettingsView';
import { BookingModal } from './components/BookingModal';
import { ClientModal } from './components/ClientModal';
import { ServiceModal } from './components/ServiceModal';

function WorkspaceSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 flex">
      <div className="hidden lg:block w-60 bg-white border-r border-slate-200 p-5 space-y-4">
        <div className="h-5 w-24 bg-slate-200 rounded animate-pulse" />
        <div className="space-y-2 pt-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-9 bg-slate-100 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
      <div className="flex-1 flex flex-col">
        <div className="h-14 bg-white border-b border-slate-200 px-6 flex items-center justify-between">
          <div className="h-4 w-40 bg-slate-200 rounded animate-pulse" />
          <div className="h-8 w-28 bg-slate-200 rounded-lg animate-pulse" />
        </div>
        <div className="p-6 max-w-6xl w-full mx-auto space-y-6">
          <div className="h-28 bg-white border border-slate-200 rounded-xl animate-pulse" />
          <div className="h-72 bg-white border border-slate-200 rounded-xl animate-pulse" />
        </div>
      </div>
    </div>
  );
}

function AppContent() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [workspaceLoading, setWorkspaceLoading] = useState(false);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [selectedClient, setSelectedClient] = useState<ClientRecord | null>(null);

  const [bookingModalState, setBookingModalState] = useState<{
    open: boolean;
    editing: BookingRecord | null;
    initialClientId?: string;
    initialDate?: string;
    initialTime?: string;
  }>({ open: false, editing: null });

  const [clientModalState, setClientModalState] = useState<{
    open: boolean;
    editing: ClientRecord | null;
  }>({ open: false, editing: null });

  const [serviceModalState, setServiceModalState] = useState<{
    open: boolean;
    editing: ServiceItem | null;
  }>({ open: false, editing: null });

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setWorkspace(null);
        setServices([]);
        setClients([]);
        setBookings([]);
        setSelectedClient(null);
      }
    });
    return unsub;
  }, []);

  const uid = user?.uid || '';
  const hasWorkspace = Boolean(workspace);

  useEffect(() => {
    if (!authReady || !uid) return;
    setWorkspaceLoading(true);
    const path = `workspaces/${uid}`;
    const unsub = onSnapshot(
      doc(db, 'workspaces', uid),
      (snap) => {
        if (snap.exists()) {
          setWorkspace({ id: snap.id, ...(snap.data() as Omit<Workspace, 'id'>) });
        } else {
          setWorkspace(null);
        }
        setWorkspaceLoading(false);
      },
      (error) => {
        setWorkspaceLoading(false);
        handleFirestoreError(error, OperationType.GET, path);
      },
    );
    return unsub;
  }, [authReady, uid]);

  useEffect(() => {
    if (!authReady || !uid || !hasWorkspace) {
      setServices([]);
      setClients([]);
      setBookings([]);
      return;
    }

    const servicesPath = `workspaces/${uid}/services`;
    const servicesQ = query(
      collection(db, 'workspaces', uid, 'services'),
      where('ownerId', '==', uid),
      limit(100),
    );
    const unsubServices = onSnapshot(
      servicesQ,
      (snap) => {
        setServices(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) })),
        );
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, servicesPath);
      },
    );

    const clientsPath = `workspaces/${uid}/clients`;
    const clientsQ = query(
      collection(db, 'workspaces', uid, 'clients'),
      where('ownerId', '==', uid),
      limit(150),
    );
    const unsubClients = onSnapshot(
      clientsQ,
      (snap) => {
        setClients(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ClientRecord, 'id'>) })),
        );
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, clientsPath);
      },
    );

    const bookingsPath = `workspaces/${uid}/bookings`;
    const bookingsQ = query(
      collection(db, 'workspaces', uid, 'bookings'),
      where('ownerId', '==', uid),
      limit(200),
    );
    const unsubBookings = onSnapshot(
      bookingsQ,
      (snap) => {
        setBookings(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BookingRecord, 'id'>) })),
        );
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, bookingsPath);
      },
    );

    return () => {
      unsubServices();
      unsubClients();
      unsubBookings();
    };
  }, [authReady, uid, hasWorkspace]);

  async function handleSignIn() {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Sign-in did not complete. Please allow popups and try again.');
      }
    } finally {
      setSigningIn(false);
    }
  }

  async function handleSignOut() {
    await signOut(auth);
    setActiveTab('overview');
  }

  if (!authReady) {
    return <WorkspaceSkeleton />;
  }

  if (!user) {
    return (
      <LandingView onSignIn={handleSignIn} signingIn={signingIn} authError={authError} />
    );
  }

  if (workspaceLoading) {
    return <WorkspaceSkeleton />;
  }

  if (!workspace) {
    return (
      <OnboardingView
        uid={user.uid}
        userEmail={user.email || ''}
        userName={user.displayName || ''}
        onSignOut={handleSignOut}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar
        businessName={workspace.businessName}
        userEmail={user.email || ''}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onSignOut={handleSignOut}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          businessName={workspace.businessName}
          activeTab={activeTab}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNewBooking={() =>
            setBookingModalState({
              open: true,
              editing: null,
            })
          }
        />

        <main className="flex-1 p-5 sm:p-6 max-w-6xl w-full mx-auto">
          {activeTab === 'overview' && (
            <OverviewView
              uid={user.uid}
              workspace={workspace}
              bookings={bookings}
              clients={clients}
              onNewBooking={(opts) =>
                setBookingModalState({
                  open: true,
                  editing: null,
                  initialClientId: opts?.clientId,
                  initialDate: opts?.date,
                  initialTime: opts?.time,
                })
              }
              onEditBooking={(booking) =>
                setBookingModalState({
                  open: true,
                  editing: booking,
                })
              }
              onSelectClient={(client) => {
                setSelectedClient(client);
                setActiveTab('clients');
              }}
            />
          )}

          {activeTab === 'bookings' && (
            <BookingsView
              uid={user.uid}
              workspace={workspace}
              bookings={bookings}
              clients={clients}
              onNewBooking={() => setBookingModalState({ open: true, editing: null })}
              onEditBooking={(booking) =>
                setBookingModalState({ open: true, editing: booking })
              }
            />
          )}

          {activeTab === 'clients' && (
            <ClientsView
              uid={user.uid}
              workspace={workspace}
              clients={clients}
              bookings={bookings}
              selectedClient={selectedClient}
              onSelectClient={setSelectedClient}
              onAddClient={() => setClientModalState({ open: true, editing: null })}
              onEditClient={(client) => setClientModalState({ open: true, editing: client })}
              onBookForClient={(clientId) =>
                setBookingModalState({
                  open: true,
                  editing: null,
                  initialClientId: clientId,
                })
              }
            />
          )}

          {activeTab === 'services' && (
            <ServicesView
              uid={user.uid}
              workspace={workspace}
              services={services}
              onAddService={() => setServiceModalState({ open: true, editing: null })}
              onEditService={(svc) => setServiceModalState({ open: true, editing: svc })}
            />
          )}

          {activeTab === 'settings' && <SettingsView uid={user.uid} workspace={workspace} />}
        </main>
      </div>

      {bookingModalState.open && (
        <BookingModal
          uid={user.uid}
          workspace={workspace}
          clients={clients}
          services={services}
          bookings={bookings}
          editingBooking={bookingModalState.editing}
          initialClientId={bookingModalState.initialClientId}
          initialDate={bookingModalState.initialDate}
          initialTime={bookingModalState.initialTime}
          onClose={() => setBookingModalState({ open: false, editing: null })}
          onNeedService={() => {
            setActiveTab('services');
            setServiceModalState({ open: true, editing: null });
          }}
        />
      )}

      {clientModalState.open && (
        <ClientModal
          uid={user.uid}
          client={clientModalState.editing}
          services={services}
          onClose={() => setClientModalState({ open: false, editing: null })}
        />
      )}

      {serviceModalState.open && (
        <ServiceModal
          uid={user.uid}
          currency={workspace.currency}
          service={serviceModalState.editing}
          onClose={() => setServiceModalState({ open: false, editing: null })}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
