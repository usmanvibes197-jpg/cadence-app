import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { saveService } from '../lib/firestoreApi';
import { SCHEMA_LIMITS } from '../lib/validation';
import type { CurrencyCode, ServiceItem } from '../types';

interface ServiceModalProps {
  uid: string;
  currency: CurrencyCode;
  service: ServiceItem | null;
  onClose: () => void;
}

export function ServiceModal({ uid, currency, service, onClose }: ServiceModalProps) {
  const [name, setName] = useState(service?.name || '');
  const [category, setCategory] = useState(service?.category || 'Core Service');
  const [durationMinutes, setDurationMinutes] = useState(service?.durationMinutes || 60);
  const [priceInput, setPriceInput] = useState(
    service ? (service.priceCents / 100).toFixed(2).replace(/\.00$/, '') : '95',
  );
  const [description, setDescription] = useState(service?.description || '');
  const [active, setActive] = useState(service ? service.active : true);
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
    if (!name.trim()) {
      setError('Service name is required.');
      return;
    }
    const parsedPrice = Number.parseFloat(priceInput);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError('Please enter a valid price.');
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await saveService(uid, {
        id: service?.id,
        name,
        category,
        durationMinutes,
        priceCents: Math.round(parsedPrice * 100),
        description,
        active,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save service.');
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 id="service-modal-title" className="font-display text-base font-semibold text-slate-900">
            {service ? 'Edit service' : 'Add service'}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="svc-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                Service name
              </label>
              <input
                id="svc-name"
                type="text"
                required
                maxLength={SCHEMA_LIMITS.service.nameMax}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Deep Tissue Massage"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>

            <div>
              <label
                htmlFor="svc-category"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Category
              </label>
              <input
                id="svc-category"
                type="text"
                required
                maxLength={SCHEMA_LIMITS.service.categoryMax}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Consultation"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="svc-duration"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Duration (minutes)
              </label>
              <select
                id="svc-duration"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              >
                {[15, 20, 30, 45, 60, 75, 90, 120, 180].map((mins) => (
                  <option key={mins} value={mins}>
                    {mins} min
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="svc-price" className="block text-xs font-medium text-slate-700 mb-1.5">
                Price ({currency})
              </label>
              <input
                id="svc-price"
                type="number"
                step="0.01"
                min="0"
                max="100000"
                required
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>
          </div>

          <div>
            <label htmlFor="svc-desc" className="block text-xs font-medium text-slate-700 mb-1.5">
              Description
            </label>
            <textarea
              id="svc-desc"
              rows={3}
              maxLength={SCHEMA_LIMITS.service.descriptionMax}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is included in this appointment..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700 resize-none"
            />
          </div>

          <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="w-4 h-4 accent-teal-700 rounded border-slate-300"
            />
            <span>Available for booking</span>
          </label>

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
              {saving ? 'Saving...' : service ? 'Save changes' : 'Add service'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
