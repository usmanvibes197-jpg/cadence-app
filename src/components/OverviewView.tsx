import { useMemo, useState } from 'react';
import { CalendarPlus, ChevronLeft, ChevronRight } from 'lucide-react';
import { updateBookingStatus } from '../lib/firestoreApi';
import {
  addDaysISO,
  formatDuration,
  formatMoney,
  formatReadableDate,
  formatTime12h,
  getTodayISO,
} from '../lib/validation';
import type { BookingRecord, ClientRecord, Workspace } from '../types';
import { BookingStatusLabel, PaymentStatusLabel } from './StatusLabel';

interface OverviewViewProps {
  uid: string;
  workspace: Workspace;
  bookings: BookingRecord[];
  clients: ClientRecord[];
  onNewBooking: (opts?: { date?: string; time?: string; clientId?: string }) => void;
  onEditBooking: (booking: BookingRecord) => void;
  onSelectClient: (client: ClientRecord) => void;
}

export function OverviewView({
  uid,
  workspace,
  bookings,
  clients,
  onNewBooking,
  onEditBooking,
  onSelectClient,
}: OverviewViewProps) {
  const todayISO = getTodayISO();
  const [selectedDate, setSelectedDate] = useState(todayISO);
  const [busyBookingId, setBusyBookingId] = useState<string | null>(null);

  const dayBookings = useMemo(
    () =>
      bookings
        .filter((b) => b.date === selectedDate)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [bookings, selectedDate],
  );

  const todayBookings = useMemo(
    () => bookings.filter((b) => b.date === todayISO && b.status !== 'cancelled'),
    [bookings, todayISO],
  );

  const upcomingRevenueCents = useMemo(
    () =>
      bookings
        .filter((b) => b.date >= todayISO && (b.status === 'confirmed' || b.status === 'pending'))
        .reduce((sum, b) => sum + b.priceCents, 0),
    [bookings, todayISO],
  );

  const collectedRevenueCents = useMemo(
    () =>
      bookings
        .filter((b) => b.paymentStatus === 'paid')
        .reduce((sum, b) => sum + b.priceCents, 0),
    [bookings],
  );

  const attentionBookings = useMemo(
    () =>
      bookings
        .filter(
          (b) =>
            b.status === 'pending' ||
            (b.status === 'completed' && b.paymentStatus === 'unpaid'),
        )
        .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`))
        .slice(0, 6),
    [bookings],
  );

  async function handleQuickAction(
    booking: BookingRecord,
    nextStatus: BookingRecord['status'],
    nextPayment: BookingRecord['paymentStatus'],
  ) {
    setBusyBookingId(booking.id);
    const client = clients.find((c) => c.id === booking.clientId);
    try {
      await updateBookingStatus(uid, booking, nextStatus, nextPayment, client);
    } finally {
      setBusyBookingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* 4-Column KPI Strip */}
      <section
        aria-label="Workspace key metrics"
        className="bg-white border border-slate-200 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200"
      >
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Today&apos;s appointments</div>
          <div className="mt-2 font-mono text-2xl font-medium text-slate-900 tabular-nums">
            {todayBookings.length}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {todayBookings.filter((b) => b.status === 'confirmed').length} confirmed
          </div>
        </div>

        <div className="p-5 border-l border-slate-200 lg:border-l-0">
          <div className="text-xs font-medium text-slate-500">Upcoming booked value</div>
          <div className="mt-2 font-mono text-2xl font-medium text-slate-900 tabular-nums">
            {formatMoney(upcomingRevenueCents, workspace.currency)}
          </div>
          <div className="mt-1 text-xs text-slate-500">Pending &amp; confirmed visits</div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Collected revenue</div>
          <div className="mt-2 font-mono text-2xl font-medium text-slate-900 tabular-nums">
            {formatMoney(collectedRevenueCents, workspace.currency)}
          </div>
          <div className="mt-1 text-xs text-slate-500">Marked paid across bookings</div>
        </div>

        <div className="p-5 border-l border-slate-200 lg:border-l-0">
          <div className="text-xs font-medium text-slate-500">Client directory</div>
          <div className="mt-2 font-mono text-2xl font-medium text-slate-900 tabular-nums">
            {clients.length}
          </div>
          <div className="mt-1 text-xs text-slate-500">Saved client profiles</div>
        </div>
      </section>

      {/* Main Two-Column Schedule + Action Queue */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Daily Schedule */}
        <section className="xl:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Daily schedule
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {selectedDate === todayISO ? 'Today · ' : ''}
                {formatReadableDate(selectedDate)}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedDate((d) => addDaysISO(d, -1))}
                aria-label="Previous day"
                className="p-2 text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <input
                type="date"
                aria-label="Select schedule date"
                value={selectedDate}
                onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                className="px-3 py-1.5 text-xs font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
              <button
                type="button"
                onClick={() => setSelectedDate((d) => addDaysISO(d, 1))}
                aria-label="Next day"
                className="p-2 text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              {selectedDate !== todayISO && (
                <button
                  type="button"
                  onClick={() => setSelectedDate(todayISO)}
                  className="px-3 py-1.5 text-xs font-medium text-teal-700 hover:bg-teal-50 rounded-lg cursor-pointer whitespace-nowrap"
                >
                  Today
                </button>
              )}
            </div>
          </div>

          {dayBookings.length === 0 ? (
            <div className="p-10 text-center">
              <CalendarPlus className="w-8 h-8 text-slate-300 mx-auto" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-slate-800">
                No appointments scheduled for {formatReadableDate(selectedDate)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Book an open time slot between {String(workspace.openHour).padStart(2, '0')}:00 and{' '}
                {String(workspace.closeHour).padStart(2, '0')}:00.
              </p>
              <button
                type="button"
                onClick={() => onNewBooking({ date: selectedDate })}
                className="mt-5 px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors cursor-pointer"
              >
                Schedule for this day
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {dayBookings.map((booking) => {
                const isBusy = busyBookingId === booking.id;
                const linkedClient = clients.find((c) => c.id === booking.clientId);
                return (
                  <div
                    key={booking.id}
                    className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="flex items-start gap-5 min-w-0">
                      <div className="w-20 shrink-0">
                        <div className="font-mono text-sm font-medium text-slate-900 tabular-nums">
                          {formatTime12h(booking.startTime)}
                        </div>
                        <div className="font-mono text-xs text-slate-500 tabular-nums mt-0.5">
                          {formatDuration(booking.durationMinutes)}
                        </div>
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                          {linkedClient ? (
                            <button
                              type="button"
                              onClick={() => onSelectClient(linkedClient)}
                              className="text-sm font-semibold text-slate-900 hover:text-teal-700 hover:underline text-left cursor-pointer"
                            >
                              {booking.clientName}
                            </button>
                          ) : (
                            <span className="text-sm font-semibold text-slate-900">
                              {booking.clientName}
                            </span>
                          )}
                          <span className="text-slate-300" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-sm text-slate-600">{booking.serviceName}</span>
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1">
                          <BookingStatusLabel status={booking.status} />
                          <PaymentStatusLabel paymentStatus={booking.paymentStatus} />
                          <span className="font-mono text-xs text-slate-700 tabular-nums">
                            {formatMoney(booking.priceCents, workspace.currency)}
                          </span>
                        </div>

                        {booking.notes && (
                          <p className="mt-1.5 text-xs text-slate-500 line-clamp-1">
                            {booking.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {booking.status === 'pending' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleQuickAction(booking, 'confirmed', booking.paymentStatus)
                          }
                          className="px-3 py-1.5 text-xs font-medium text-teal-800 bg-teal-50 rounded-lg hover:bg-teal-100 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Confirm
                        </button>
                      )}
                      {(booking.status === 'pending' || booking.status === 'confirmed') && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleQuickAction(booking, 'completed', 'paid')}
                          className="px-3 py-1.5 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Complete &amp; Paid
                        </button>
                      )}
                      {booking.status === 'completed' && booking.paymentStatus === 'unpaid' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleQuickAction(booking, 'completed', 'paid')}
                          className="px-3 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Mark Paid
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onEditBooking(booking)}
                        className="px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Column: Action Queue & Recent Clients */}
        <div className="xl:col-span-4 space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h2 className="font-display text-sm font-semibold text-slate-900">
                Needs attention
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Pending confirmations and unpaid completed visits
              </p>
            </div>

            {attentionBookings.length === 0 ? (
              <div className="p-6 text-xs text-slate-500">
                All upcoming appointments are confirmed and completed sessions are settled.
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {attentionBookings.map((booking) => (
                  <div key={booking.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 truncate">
                        {booking.clientName}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500 truncate">
                        <span className="font-mono tabular-nums">{booking.date}</span> ·{' '}
                        {booking.serviceName}
                      </div>
                      <div className="mt-1">
                        {booking.status === 'pending' ? (
                          <BookingStatusLabel status="pending" />
                        ) : (
                          <PaymentStatusLabel paymentStatus="unpaid" />
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={busyBookingId === booking.id}
                      onClick={() =>
                        booking.status === 'pending'
                          ? handleQuickAction(booking, 'confirmed', booking.paymentStatus)
                          : handleQuickAction(booking, 'completed', 'paid')
                      }
                      className="px-3 py-1.5 text-xs font-medium text-teal-800 border border-teal-200 rounded-lg hover:bg-teal-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {booking.status === 'pending' ? 'Confirm' : 'Mark Paid'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h2 className="font-display text-sm font-semibold text-slate-900">
                Top clients
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                By completed spend and visit count
              </p>
            </div>
            {clients.length === 0 ? (
              <div className="p-6 text-xs text-slate-500">
                Add your first client when creating a booking or from the Clients tab.
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {[...clients]
                  .sort((a, b) => b.totalSpentCents - a.totalSpentCents)
                  .slice(0, 5)
                  .map((cli) => (
                    <button
                      key={cli.id}
                      type="button"
                      onClick={() => onSelectClient(cli)}
                      className="w-full text-left px-5 py-3 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-900 truncate">
                          {cli.fullName}
                        </div>
                        <div className="text-xs text-slate-500 truncate">
                          {cli.totalBookings} {cli.totalBookings === 1 ? 'visit' : 'visits'}
                          {cli.preferredService ? ` · ${cli.preferredService}` : ''}
                        </div>
                      </div>
                      <span className="font-mono text-xs font-medium text-slate-900 tabular-nums shrink-0">
                        {formatMoney(cli.totalSpentCents, workspace.currency)}
                      </span>
                    </button>
                  ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
