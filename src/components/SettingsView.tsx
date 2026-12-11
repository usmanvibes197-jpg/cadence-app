import { useState, type FormEvent } from 'react';
import { updateWorkspace } from '../lib/firestoreApi';
import { SCHEMA_LIMITS } from '../lib/validation';
import type { CurrencyCode, Workspace } from '../types';

interface SettingsViewProps {
  uid: string;
  workspace: Workspace;
}

export function SettingsView({ uid, workspace }: SettingsViewProps) {
  const [businessName, setBusinessName] = useState(workspace.businessName);
  const [category, setCategory] = useState(workspace.category);
  const [email, setEmail] = useState(workspace.email);
  const [phone, setPhone] = useState(workspace.phone);
  const [address, setAddress] = useState(workspace.address);
  const [currency, setCurrency] = useState<CurrencyCode>(workspace.currency);
  const [openHour, setOpenHour] = useState(workspace.openHour);
  const [closeHour, setCloseHour] = useState(workspace.closeHour);
  const [slotIntervalMinutes, setSlotIntervalMinutes] = useState<15 | 30 | 60>(
    workspace.slotIntervalMinutes,
  );
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!businessName.trim()) {
      setError('Business name is required.');
      return;
    }
    setError(null);
    setSavedNotice(false);
    setSaving(true);
    try {
      await updateWorkspace(uid, {
        businessName,
        category,
        email,
        phone,
        address,
        currency,
        openHour,
        closeHour,
        slotIntervalMinutes,
      });
      setSavedNotice(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl">
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200"
      >
        <div className="p-6">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Business profile
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Details shown inside your workspace and used as contact defaults.
          </p>

          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
              {error}
            </div>
          )}
          {savedNotice && (
            <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800">
              Workspace settings saved.
            </div>
          )}

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="set-name"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Business name
              </label>
              <input
                id="set-name"
                type="text"
                required
                maxLength={SCHEMA_LIMITS.workspace.businessNameMax}
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>

            <div>
              <label
                htmlFor="set-cat"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Category
              </label>
              <input
                id="set-cat"
                type="text"
                required
                maxLength={SCHEMA_LIMITS.workspace.categoryMax}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>

            <div>
              <label
                htmlFor="set-email"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Contact email
              </label>
              <input
                id="set-email"
                type="email"
                maxLength={SCHEMA_LIMITS.workspace.emailMax}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>

            <div>
              <label
                htmlFor="set-phone"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Phone number
              </label>
              <input
                id="set-phone"
                type="tel"
                maxLength={SCHEMA_LIMITS.workspace.phoneMax}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="set-address"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Studio or office address
              </label>
              <input
                id="set-address"
                type="text"
                maxLength={SCHEMA_LIMITS.workspace.addressMax}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>
          </div>
        </div>

        <div className="p-6">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Scheduling &amp; currency
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Controls available time slots and pricing display across your workspace.
          </p>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label
                htmlFor="set-currency"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Currency
              </label>
              <select
                id="set-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="CAD">CAD ($)</option>
                <option value="AUD">AUD ($)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="set-open"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Opens at
              </label>
              <select
                id="set-open"
                value={openHour}
                onChange={(e) => setOpenHour(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              >
                {Array.from({ length: 18 }, (_, idx) => idx + 5).map((hr) => (
                  <option key={hr} value={hr}>
                    {String(hr).padStart(2, '0')}:00
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="set-close"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Closes at
              </label>
              <select
                id="set-close"
                value={closeHour}
                onChange={(e) => setCloseHour(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              >
                {Array.from({ length: 18 }, (_, idx) => idx + 6).map((hr) => (
                  <option key={hr} value={hr} disabled={hr <= openHour}>
                    {String(hr).padStart(2, '0')}:00
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="set-interval"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Slot cadence
              </label>
              <select
                id="set-interval"
                value={slotIntervalMinutes}
                onChange={(e) => setSlotIntervalMinutes(Number(e.target.value) as 15 | 30 | 60)}
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              >
                <option value={15}>15 min</option>
                <option value={30}>30 min</option>
                <option value={60}>60 min</option>
              </select>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50/70 flex items-center justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
