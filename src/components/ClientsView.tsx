import { useMemo, useState } from 'react';
import { CalendarPlus, Mail, Pencil, Phone, Plus, Search, Trash2, Users, X } from 'lucide-react';
import { deleteClient } from '../lib/firestoreApi';
import { formatMoney, formatTime12h } from '../lib/validation';
import type { BookingRecord, ClientRecord, Workspace } from '../types';
import { BookingStatusLabel, PaymentStatusLabel } from './StatusLabel';

interface ClientsViewProps {
  uid: string;
  workspace: Workspace;
  clients: ClientRecord[];
  bookings: BookingRecord[];
  selectedClient: ClientRecord | null;
  onSelectClient: (client: ClientRecord | null) => void;
  onAddClient: () => void;
  onEditClient: (client: ClientRecord) => void;
  onBookForClient: (clientId: string) => void;
}

export function ClientsView({
  uid,
  workspace,
  clients,
  bookings,
  selectedClient,
  onSelectClient,
  onAddClient,
  onEditClient,
  onBookForClient,
}: ClientsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filteredClients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return clients
      .filter((c) => {
        if (!q) return true;
        return (
          c.fullName.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          c.preferredService.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.fullName.localeCompare(b.fullName));
  }, [clients, searchQuery]);

  const activeClient = useMemo(
    () => (selectedClient ? clients.find((c) => c.id === selectedClient.id) || selectedClient : null),
    [clients, selectedClient],
  );

  const activeClientBookings = useMemo(() => {
    if (!activeClient) return [];
    return bookings
      .filter((b) => b.clientId === activeClient.id)
      .sort((a, b) => `${b.date}${b.startTime}`.localeCompare(`${a.date}${a.startTime}`));
  }, [bookings, activeClient]);

  async function handleDeleteClient(clientId: string) {
    setDeleting(true);
    try {
      await deleteClient(uid, clientId);
      setConfirmDeleteId(null);
      if (activeClient?.id === clientId) {
        onSelectClient(null);
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search clients by name, email, or phone..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
          />
        </div>

        <button
          type="button"
          onClick={onAddClient}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Client</span>
        </button>
      </div>

      {/* Directory Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filteredClients.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-8 h-8 text-slate-300 mx-auto" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-slate-800">
              {clients.length === 0 ? 'No clients added yet' : 'No clients match your search'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {clients.length === 0
                ? 'Save client contact details, preferences, and visit notes in one directory.'
                : 'Try searching by a different name or phone number.'}
            </p>
            {clients.length === 0 && (
              <button
                type="button"
                onClick={onAddClient}
                className="mt-5 px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors cursor-pointer"
              >
                Add first client
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-3 px-5">Client</th>
                  <th className="py-3 px-5">Contact</th>
                  <th className="py-3 px-5">Preferred service</th>
                  <th className="py-3 px-5 text-right">Visits</th>
                  <th className="py-3 px-5 text-right">Total spent</th>
                  <th className="py-3 px-5 text-right">Last visit</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredClients.map((cli) => (
                  <tr
                    key={cli.id}
                    onClick={() => onSelectClient(cli)}
                    className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-5 font-medium text-slate-900 whitespace-nowrap">
                      {cli.fullName}
                    </td>
                    <td className="py-3 px-5 text-xs text-slate-600 whitespace-nowrap">
                      {cli.email || cli.phone ? (
                        <span>
                          {cli.email || '—'} {cli.phone ? `· ${cli.phone}` : ''}
                        </span>
                      ) : (
                        <span className="text-slate-400">No contact info</span>
                      )}
                    </td>
                    <td className="py-3 px-5 text-xs text-slate-600 whitespace-nowrap">
                      {cli.preferredService || '—'}
                    </td>
                    <td className="py-3 px-5 text-right font-mono text-xs text-slate-700 tabular-nums">
                      {cli.totalBookings}
                    </td>
                    <td className="py-3 px-5 text-right font-mono text-xs font-medium text-slate-900 tabular-nums whitespace-nowrap">
                      {formatMoney(cli.totalSpentCents, workspace.currency)}
                    </td>
                    <td className="py-3 px-5 text-right font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {cli.lastVisitDate || '—'}
                    </td>
                    <td
                      className="py-3 px-5 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => onBookForClient(cli.id)}
                        className="px-2.5 py-1 text-xs font-medium text-teal-700 hover:bg-teal-50 rounded-md cursor-pointer"
                      >
                        Book
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Client Profile Slide-Over Drawer */}
      {activeClient && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/35">
          <div
            className="fixed inset-0"
            onClick={() => onSelectClient(null)}
            aria-hidden="true"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label={`Client profile for ${activeClient.fullName}`}
            className="relative z-10 w-full max-w-lg bg-white border-l border-slate-200 h-full flex flex-col overflow-hidden"
          >
            <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h2 className="font-display text-lg font-semibold text-slate-900 truncate">
                  {activeClient.fullName}
                </h2>
                <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                  {activeClient.email && (
                    <span className="inline-flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{activeClient.email}</span>
                    </span>
                  )}
                  {activeClient.phone && (
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{activeClient.phone}</span>
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSelectClient(null)}
                aria-label="Close client profile"
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Metrics Row */}
              <div className="grid grid-cols-3 border border-slate-200 rounded-xl divide-x divide-slate-200">
                <div className="p-4">
                  <div className="text-xs text-slate-500">Visits</div>
                  <div className="mt-1 font-mono text-lg font-medium text-slate-900 tabular-nums">
                    {activeClient.totalBookings}
                  </div>
                </div>
                <div className="p-4">
                  <div className="text-xs text-slate-500">Total spent</div>
                  <div className="mt-1 font-mono text-lg font-medium text-slate-900 tabular-nums">
                    {formatMoney(activeClient.totalSpentCents, workspace.currency)}
                  </div>
                </div>
                <div className="p-4">
                  <div className="text-xs text-slate-500">Last visit</div>
                  <div className="mt-1 font-mono text-sm font-medium text-slate-900 tabular-nums">
                    {activeClient.lastVisitDate || 'None'}
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onBookForClient(activeClient.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors cursor-pointer"
                >
                  <CalendarPlus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Book appointment</span>
                </button>
                <button
                  type="button"
                  onClick={() => onEditClient(activeClient)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Edit profile</span>
                </button>

                {confirmDeleteId === activeClient.id ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={deleting}
                      onClick={() => handleDeleteClient(activeClient.id)}
                      className="px-3 py-2 text-xs font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 cursor-pointer"
                    >
                      Confirm delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2 py-2 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(activeClient.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                )}
              </div>

              {/* Notes & Preferred Service */}
              <div className="space-y-3 border-t border-slate-200 pt-5">
                <div>
                  <div className="text-xs font-medium text-slate-500">Preferred service</div>
                  <div className="mt-1 text-sm text-slate-900">
                    {activeClient.preferredService || 'No preferred service recorded'}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-medium text-slate-500">Internal notes</div>
                  <p className="mt-1 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {activeClient.notes || 'No notes recorded yet.'}
                  </p>
                </div>
              </div>

              {/* Appointment History */}
              <div className="border-t border-slate-200 pt-5">
                <h3 className="font-display text-sm font-semibold text-slate-900 mb-3">
                  Appointment history ({activeClientBookings.length})
                </h3>
                {activeClientBookings.length === 0 ? (
                  <p className="text-xs text-slate-500">No bookings recorded for this client yet.</p>
                ) : (
                  <div className="border border-slate-200 rounded-xl divide-y divide-slate-200">
                    {activeClientBookings.map((bkg) => (
                      <div key={bkg.id} className="p-4 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-slate-900 truncate">
                            {bkg.serviceName}
                          </div>
                          <div className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums">
                            {bkg.date} · {formatTime12h(bkg.startTime)}
                          </div>
                          <div className="mt-1.5 flex items-center gap-3">
                            <BookingStatusLabel status={bkg.status} />
                            <PaymentStatusLabel paymentStatus={bkg.paymentStatus} />
                          </div>
                        </div>
                        <div className="font-mono text-xs font-medium text-slate-900 tabular-nums shrink-0">
                          {formatMoney(bkg.priceCents, workspace.currency)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
