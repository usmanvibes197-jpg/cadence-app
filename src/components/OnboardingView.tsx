import { useState, type FormEvent } from 'react';
import { createWorkspace, seedSampleStudio } from '../lib/firestoreApi';
import type { CurrencyCode } from '../types';

interface OnboardingViewProps {
  uid: string;
  userEmail: string;
  userName: string;
  onSignOut: () => void;
}

const BUSINESS_CATEGORIES = [
  'Wellness & Spa',
  'Hair & Beauty Salon',
  'Consulting & Advisory',
  'Fitness & Coaching',
  'Home & Repair Services',
  'Photography & Creative',
  'Therapy & Care',
  'Other',
];

export function OnboardingView({ uid, userEmail, userName, onSignOut }: OnboardingViewProps) {
  const [businessName, setBusinessName] = useState(
    userName ? `${userName.split(' ')[0]}'s Studio` : '',
  );
  const [category, setCategory] = useState(BUSINESS_CATEGORIES[0]);
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [openHour, setOpenHour] = useState(9);
  const [closeHour, setCloseHour] = useState(18);
  const [submitting, setSubmitting] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreateBlank(e: FormEvent) {
    e.preventDefault();
    if (!businessName.trim()) {
      setError('Please enter your business name.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await createWorkspace(uid, {
        businessName,
        category,
        email: userEmail,
        phone: '',
        address: '',
        currency,
        openHour,
        closeHour,
        slotIntervalMinutes: 30,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create workspace.');
      setSubmitting(false);
    }
  }

  async function handleSeedDemo() {
    setError(null);
    setSeeding(true);
    try {
      await seedSampleStudio(uid, userEmail);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to populate sample studio.');
      setSeeding(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between gap-6">
          <span className="font-display text-lg font-bold tracking-tight text-slate-900">
            Cadence
          </span>
          <div className="flex items-center gap-4 text-xs text-slate-600">
            <span className="hidden sm:inline truncate max-w-[220px]">{userEmail}</span>
            <button
              type="button"
              onClick={onSignOut}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="max-w-2xl w-full bg-white border border-slate-200 rounded-xl p-8">
          <h1 className="font-display text-2xl font-semibold text-slate-900">
            Set up your business workspace
          </h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Configure your operating hours and currency to begin tracking appointments and clients,
            or load a sample studio to explore with pre-filled records.
          </p>

          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">
              {error}
            </div>
          )}

          <form onSubmit={handleCreateBlank} className="mt-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="ob-business-name"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Business name
                </label>
                <input
                  id="ob-business-name"
                  type="text"
                  required
                  maxLength={120}
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Harbor Physical Therapy"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                />
              </div>

              <div>
                <label
                  htmlFor="ob-category"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Service category
                </label>
                <select
                  id="ob-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                >
                  {BUSINESS_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="ob-currency"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Currency
                </label>
                <select
                  id="ob-currency"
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
                  htmlFor="ob-open"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Opens at
                </label>
                <select
                  id="ob-open"
                  value={openHour}
                  onChange={(e) => setOpenHour(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                >
                  {Array.from({ length: 16 }, (_, idx) => idx + 6).map((hr) => (
                    <option key={hr} value={hr}>
                      {String(hr).padStart(2, '0')}:00
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="ob-close"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Closes at
                </label>
                <select
                  id="ob-close"
                  value={closeHour}
                  onChange={(e) => setCloseHour(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                >
                  {Array.from({ length: 16 }, (_, idx) => idx + 8).map((hr) => (
                    <option key={hr} value={hr} disabled={hr <= openHour}>
                      {String(hr).padStart(2, '0')}:00
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <button
                type="submit"
                disabled={submitting || seeding}
                className="px-5 py-2.5 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {submitting ? 'Creating workspace...' : 'Create workspace'}
              </button>

              <button
                type="button"
                onClick={handleSeedDemo}
                disabled={submitting || seeding}
                className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {seeding ? 'Populating sample data...' : 'Populate sample studio instead'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
