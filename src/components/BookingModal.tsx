import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import {
  createBooking,
  deleteBooking,
  saveClient,
  updateBookingDetails,
  updateBookingStatus,
} from '../lib/firestoreApi';
import {
  findOverlappingBooking,
  formatDuration,
  formatMoney,
  formatTime12h,
  generateTimeSlots,
  getTodayISO,
  SCHEMA_LIMITS,
} from '../lib/validation';
import type {
  BookingRecord,
  BookingStatus,
  ClientRecord,
  PaymentStatus,
  ServiceItem,
  Workspace,
} from '../types';

interface BookingModalProps {
  uid: string;
  workspace: Workspace;
  clients: ClientRecord[];
  services: ServiceItem[];
  bookings: BookingRecord[];
  editingBooking: BookingRecord | null;
  initialClientId?: string;
  initialDate?: string;
  initialTime?: string;
  onClose: () => void;
  onNeedService: () => void;
}

export function BookingModal({
  uid,
  workspace,
  clients,
  services,
  bookings,
  editingBooking,
  initialClientId,
  initialDate,
  initialTime,
  onClose,
  onNeedService,
}: BookingModalProps) {
  const activeServices = useMemo(
    () => services.filter((s) => s.active || s.id === editingBooking?.serviceId),
    [services, editingBooking],
  );
  const timeSlots = useMemo(
    () =>
      generateTimeSlots(
        workspace.openHour,
        workspace.closeHour,
        workspace.slotIntervalMinutes,
      ),
    [workspace.openHour, workspace.closeHour, workspace.slotIntervalMinutes],
  );

  const [addingNewClient, setAddingNewClient] = useState(clients.length === 0 && !editingBooking);
  const [newClientName, setNewClientName] = useState('');
  const [newClientEmail, setNewClientEmail] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');

  const [clientId, setClientId] = useState(
    editingBooking?.clientId || initialClientId || clients[0]?.id || '',
  );
  const [serviceId, setServiceId] = useState(
    editingBooking?.serviceId || activeServices[0]?.id || '',
  );
  const [date, setDate] = useState(editingBooking?.date || initialDate || getTodayISO());
  const [startTime, setStartTime] = useState(
    editingBooking?.startTime || initialTime || timeSlots[0] || '09:00',
  );
  const [status, setStatus] = useState<BookingStatus>(editingBooking?.status || 'confirmed');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(
    editingBooking?.paymentStatus || 'unpaid',
  );
  const [notes, setNotes] = useState(editingBooking?.notes || '');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isTerminal =
    editingBooking?.status === 'completed' ||
    editingBooking?.status === 'cancelled' ||
    editingBooking?.status === 'no_show';
  const canRecordPaymentOnCompleted =
    editingBooking?.status === 'completed' && editingBooking?.paymentStatus === 'unpaid';

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const selectedService = activeServices.find((s) => s.id === serviceId);
  const selectedClient = clients.find((c) => c.id === clientId);

  const overlap = useMemo(() => {
    if (!selectedService || status === 'cancelled' || status === 'no_show') return undefined;
    return findOverlappingBooking(
      bookings,
      date,
      startTime,
      selectedService.durationMinutes,
      editingBooking?.id,
    );
  }, [bookings, date, startTime, selectedService, status, editingBooking?.id]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (editingBooking && isTerminal) {
      if (canRecordPaymentOnCompleted && paymentStatus !== 'unpaid') {
        setSaving(true);
        try {
          await updateBookingStatus(
            uid,
            editingBooking,
            'completed',
            paymentStatus,
            selectedClient,
          );
          onClose();
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Unable to update payment status.');
          setSaving(false);
        }
      } else {
        onClose();
      }
      return;
    }

    if (!selectedService) {
      setError('Please select a service first.');
      return;
    }

    setSaving(true);
    try {
      let targetClient = selectedClient;

      if (addingNewClient) {
        if (!newClientName.trim()) {
          setError('Please enter the new client name.');
          setSaving(false);
          return;
        }
        const createdClientId = await saveClient(uid, {
          fullName: newClientName,
          email: newClientEmail,
          phone: newClientPhone,
          notes: '',
          preferredService: selectedService.name,
        });
        targetClient = {
          id: createdClientId,
          ownerId: uid,
          fullName: newClientName.trim(),
          email: newClientEmail.trim(),
          phone: newClientPhone.trim(),
          notes: '',
          preferredService: selectedService.name,
          totalBookings: 0,
          totalSpentCents: 0,
          lastVisitDate: '',
        };
      }

      if (!targetClient) {
        setError('Please select or add a client.');
        setSaving(false);
        return;
      }

      if (editingBooking) {
        await updateBookingDetails(uid, editingBooking.id, {
          client: targetClient,
          service: selectedService,
          date,
          startTime,
          status,
          paymentStatus,
          notes,
        });
      } else {
        await createBooking(uid, {
          client: targetClient,
          service: selectedService,
          date,
          startTime,
          status,
          paymentStatus,
          notes,
        });
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save booking.');
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!editingBooking) return;
    setSaving(true);
    try {
      await deleteBooking(uid, editingBooking.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete booking.');
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
          <h2 id="booking-modal-title" className="font-display text-base font-semibold text-slate-900">
            {editingBooking ? 'Appointment details' : 'Schedule new booking'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {activeServices.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-slate-700 font-medium">
              Add at least one active service before creating an appointment.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Services define appointment duration and pricing.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNeedService();
                }}
                className="px-4 py-2 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 cursor-pointer"
              >
                Create a service
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
                {error}
              </div>
            )}

            {isTerminal && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600">
                This appointment is marked <span className="font-medium text-slate-900">{editingBooking?.status.replace('_', '-')}</span>.
                {canRecordPaymentOnCompleted
                  ? ' You can still record payment below.'
                  : ' Its core schedule details are locked.'}
              </div>
            )}

            {/* Client Selector or Quick Add */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="bkg-client" className="text-xs font-medium text-slate-700">
                  Client
                </label>
                {!editingBooking && clients.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setAddingNewClient((prev) => !prev)}
                    className="text-xs font-medium text-teal-700 hover:underline cursor-pointer"
                  >
                    {addingNewClient ? 'Select existing client' : '+ Quick add new client'}
                  </button>
                )}
              </div>

              {addingNewClient ? (
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
                  <input
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.client.fullNameMax}
                    value={newClientName}
                    onChange={(e) => setNewClientName(e.target.value)}
                    placeholder="Client full name"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="email"
                      maxLength={SCHEMA_LIMITS.client.emailMax}
                      value={newClientEmail}
                      onChange={(e) => setNewClientEmail(e.target.value)}
                      placeholder="Email (optional)"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                    />
                    <input
                      type="tel"
                      maxLength={SCHEMA_LIMITS.client.phoneMax}
                      value={newClientPhone}
                      onChange={(e) => setNewClientPhone(e.target.value)}
                      placeholder="Phone (optional)"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                    />
                  </div>
                </div>
              ) : (
                <select
                  id="bkg-client"
                  disabled={isTerminal}
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg disabled:bg-slate-50 focus:outline-none focus:border-teal-700"
                >
                  {clients.map((cli) => (
                    <option key={cli.id} value={cli.id}>
                      {cli.fullName} {cli.phone ? `· ${cli.phone}` : ''}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Service Selector */}
            <div>
              <label htmlFor="bkg-service" className="block text-xs font-medium text-slate-700 mb-1.5">
                Service
              </label>
              <select
                id="bkg-service"
                disabled={isTerminal}
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg disabled:bg-slate-50 focus:outline-none focus:border-teal-700"
              >
                {activeServices.map((svc) => (
                  <option key={svc.id} value={svc.id}>
                    {svc.name} · {formatDuration(svc.durationMinutes)} ·{' '}
                    {formatMoney(svc.priceCents, workspace.currency)}
                  </option>
                ))}
              </select>
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="bkg-date" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Date
                </label>
                <input
                  id="bkg-date"
                  type="date"
                  required
                  disabled={isTerminal}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg disabled:bg-slate-50 focus:outline-none focus:border-teal-700"
                />
              </div>

              <div>
                <label htmlFor="bkg-time" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Start time
                </label>
                <select
                  id="bkg-time"
                  disabled={isTerminal}
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg disabled:bg-slate-50 focus:outline-none focus:border-teal-700"
                >
                  {!timeSlots.includes(startTime) && (
                    <option value={startTime}>{formatTime12h(startTime)}</option>
                  )}
                  {timeSlots.map((slot) => (
                    <option key={slot} value={slot}>
                      {formatTime12h(slot)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {overlap && !isTerminal && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2.5 text-xs text-amber-900">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  Overlaps with <span className="font-medium">{overlap.clientName}</span> (
                  {overlap.serviceName} at {formatTime12h(overlap.startTime)} for{' '}
                  {formatDuration(overlap.durationMinutes)}).
                </div>
              </div>
            )}

            {/* Status & Payment */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="bkg-status"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Booking status
                </label>
                <select
                  id="bkg-status"
                  disabled={isTerminal}
                  value={status}
                  onChange={(e) => setStatus(e.target.value as BookingStatus)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg disabled:bg-slate-50 focus:outline-none focus:border-teal-700"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="no_show">No-show</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="bkg-payment"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Payment status
                </label>
                <select
                  id="bkg-payment"
                  disabled={isTerminal && !canRecordPaymentOnCompleted}
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg disabled:bg-slate-50 focus:outline-none focus:border-teal-700"
                >
                  <option value="unpaid">Unpaid</option>
                  <option value="paid">Paid</option>
                  <option value="refunded">Refunded</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="bkg-notes" className="block text-xs font-medium text-slate-700 mb-1.5">
                Appointment notes
              </label>
              <textarea
                id="bkg-notes"
                rows={2}
                disabled={isTerminal}
                maxLength={SCHEMA_LIMITS.booking.notesMax}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Preparation details, client request, or room note..."
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg disabled:bg-slate-50 focus:outline-none focus:border-teal-700 resize-none"
              />
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
              <div>
                {editingBooking && !confirmDelete && (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                )}
                {editingBooking && confirmDelete && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDelete}
                      disabled={saving}
                      className="px-3 py-1.5 text-xs font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 cursor-pointer"
                    >
                      Confirm delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="px-2.5 py-1.5 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Close
                </button>
                {(!isTerminal || canRecordPaymentOnCompleted) && (
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {saving
                      ? 'Saving...'
                      : editingBooking
                        ? 'Save changes'
                        : 'Create booking'}
                  </button>
                )}
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
