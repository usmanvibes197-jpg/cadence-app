import { useMemo, useState } from 'react';
import { CalendarDays, Search } from 'lucide-react';
import { updateBookingStatus } from '../lib/firestoreApi';
import { formatDuration, formatMoney, formatTime12h, getTodayISO } from '../lib/validation';
import type { BookingRecord, BookingStatus, ClientRecord, Workspace } from '../types';
import { BookingStatusLabel, PaymentStatusLabel } from './StatusLabel';

interface BookingsViewProps {
  uid: string;
  workspace: Workspace;
  bookings: BookingRecord[];
  clients: ClientRecord[];
  onNewBooking: () => void;
  onEditBooking: (booking: BookingRecord) => void;
}

type StatusFilter = 'all' | BookingStatus;
type DateScope = 'all' | 'upcoming' | 'today' | 'past';

export function BookingsView({
  uid,
  workspace,
  bookings,
  clients,
  onNewBooking,
  onEditBooking,
}: BookingsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [dateScope, setDateScope] = useState<DateScope>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const todayISO = getTodayISO();

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings
      .filter((b) => {
        if (statusFilter !== 'all' && b.status !== statusFilter) return false;
        if (dateScope === 'today' && b.date !== todayISO) return false;
        if (dateScope === 'upcoming' && b.date < todayISO) return false;
        if (dateScope === 'past' && b.date >= todayISO) return false;
        if (!q) return true;
        return (
          b.clientName.toLowerCase().includes(q) ||
          b.serviceName.toLowerCase().includes(q) ||
          b.date.includes(q)
        );
      })
      .sort((a, b) => `${b.date}${b.startTime}`.localeCompare(`${a.date}${a.startTime}`));
  }, [bookings, searchQuery, statusFilter, dateScope, todayISO]);

  async function handleQuickComplete(booking: BookingRecord) {
    setBusyId(booking.id);
    const client = clients.find((c) => c.id === booking.clientId);
    try {
      await updateBookingStatus(uid, booking, 'completed', 'paid', client);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px] sm:w-64">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search client, service, or date..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {(
              [
                ['all', 'All'],
                ['pending', 'Pending'],
                ['confirmed', 'Confirmed'],
                ['completed', 'Completed'],
                ['cancelled', 'Cancelled'],
              ] as [StatusFilter, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === key
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start lg:self-auto">
          {(
            [
              ['all', 'All dates'],
              ['today', 'Today'],
              ['upcoming', 'Upcoming'],
              ['past', 'Past'],
            ] as [DateScope, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setDateScope(key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                dateScope === key
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filteredBookings.length === 0 ? (
          <div className="p-12 text-center">
            <CalendarDays className="w-8 h-8 text-slate-300 mx-auto" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-slate-800">No matching appointments</p>
            <p className="mt-1 text-xs text-slate-500">
              {bookings.length === 0
                ? 'Schedule your first client appointment to populate the bookings ledger.'
                : 'Try adjusting your search or status filter.'}
            </p>
            {bookings.length === 0 && (
              <button
                type="button"
                onClick={onNewBooking}
                className="mt-5 px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors cursor-pointer"
              >
                Create first booking
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-3 px-5">Date &amp; time</th>
                  <th className="py-3 px-5">Client</th>
                  <th className="py-3 px-5">Service</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5">Payment</th>
                  <th className="py-3 px-5 text-right">Duration</th>
                  <th className="py-3 px-5 text-right">Amount</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredBookings.map((booking) => (
                  <tr
                    key={booking.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3 px-5 font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                      {booking.date} · {formatTime12h(booking.startTime)}
                    </td>
                    <td className="py-3 px-5 font-medium text-slate-900 whitespace-nowrap">
                      {booking.clientName}
                    </td>
                    <td className="py-3 px-5 text-slate-600 whitespace-nowrap">
                      {booking.serviceName}
                    </td>
                    <td className="py-3 px-5">
                      <BookingStatusLabel status={booking.status} />
                    </td>
                    <td className="py-3 px-5">
                      <PaymentStatusLabel paymentStatus={booking.paymentStatus} />
                    </td>
                    <td className="py-3 px-5 text-right font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {formatDuration(booking.durationMinutes)}
                    </td>
                    <td className="py-3 px-5 text-right font-mono text-xs font-medium text-slate-900 tabular-nums whitespace-nowrap">
                      {formatMoney(booking.priceCents, workspace.currency)}
                    </td>
                    <td className="py-3 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        {(booking.status === 'pending' || booking.status === 'confirmed') && (
                          <button
                            type="button"
                            disabled={busyId === booking.id}
                            onClick={() => handleQuickComplete(booking)}
                            className="px-2.5 py-1 text-xs font-medium text-teal-700 hover:bg-teal-50 rounded-md cursor-pointer"
                          >
                            Complete
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onEditBooking(booking)}
                          className="px-2.5 py-1 text-xs font-medium text-slate-700 border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer"
                        >
                          Edit
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
