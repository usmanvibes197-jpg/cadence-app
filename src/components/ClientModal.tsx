import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { saveClient } from '../lib/firestoreApi';
import { SCHEMA_LIMITS } from '../lib/validation';
import type { ClientRecord, ServiceItem } from '../types';

interface ClientModalProps {
  uid: string;
  client: ClientRecord | null;
  services: ServiceItem[];
  onClose: () => void;
}

export function ClientModal({ uid, client, services, onClose }: ClientModalProps) {
  const [fullName, setFullName] = useState(client?.fullName || '');
  const [email, setEmail] = useState(client?.email || '');
  const [phone, setPhone] = useState(client?.phone || '');
  const [preferredService, setPreferredService] = useState(client?.preferredService || '');
  const [notes, setNotes] = useState(client?.notes || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('Client name is required.');
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await saveClient(uid, {
        id: client?.id,
        fullName,
        email,
        phone,
        preferredService,
        notes,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save client record.');
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="client-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 id="client-modal-title" className="font-display text-base font-semibold text-slate-900">
            {client ? 'Edit client' : 'Add new client'}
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

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="cli-name" className="block text-xs font-medium text-slate-700 mb-1.5">
              Full name
            </label>
            <input
              id="cli-name"
              type="text"
              required
              maxLength={SCHEMA_LIMITS.client.fullNameMax}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Maya Lin"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="cli-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                Email
              </label>
              <input
                id="cli-email"
                type="email"
                maxLength={SCHEMA_LIMITS.client.emailMax}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="client@example.com"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>

            <div>
              <label htmlFor="cli-phone" className="block text-xs font-medium text-slate-700 mb-1.5">
                Phone
              </label>
              <input
                id="cli-phone"
                type="tel"
                maxLength={SCHEMA_LIMITS.client.phoneMax}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(503) 555-0190"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="cli-pref"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Preferred service
            </label>
            <select
              id="cli-pref"
              value={preferredService}
              onChange={(e) => setPreferredService(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
            >
              <option value="">None specified</option>
              {services.map((svc) => (
                <option key={svc.id} value={svc.name}>
                  {svc.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="cli-notes" className="block text-xs font-medium text-slate-700 mb-1.5">
              Client notes & preferences
            </label>
            <textarea
              id="cli-notes"
              rows={3}
              maxLength={SCHEMA_LIMITS.client.notesMax}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Preferences, intake context, allergies, or scheduling reminders..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700 resize-none"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {saving ? 'Saving...' : client ? 'Save changes' : 'Add client'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
