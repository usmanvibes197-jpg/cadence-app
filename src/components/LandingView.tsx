import { useState } from 'react';
import { ArrowRight, Calendar, Clock, Users } from 'lucide-react';

interface LandingViewProps {
  onSignIn: () => void;
  signingIn: boolean;
  authError: string | null;
}

const SAMPLE_SLOTS = [
  { time: '09:30 AM', service: 'Initial Discovery Session', duration: '45 min', price: '$95' },
  { time: '11:00 AM', service: 'Full 60-Min Treatment', duration: '60 min', price: '$145' },
  { time: '02:30 PM', service: 'Express Check-In', duration: '30 min', price: '$65' },
];

export function LandingView({ onSignIn, signingIn, authError }: LandingViewProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [selectedSlotIdx, setSelectedSlotIdx] = useState(1);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Three-Zone Top Bar Contract */}
      <header className="w-full border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Cadence
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#schedule"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Scheduling
            </a>
            <a
              href="#clients"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Clients
            </a>
            <a
              href="#catalog"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Services
            </a>
            <a
              href="#workflow"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Workflow
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onSignIn}
              disabled={signingIn}
              className="px-4 py-2 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              {signingIn ? 'Signing in...' : 'Sign in with Google'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Hero Section */}
      <main id="top" className="flex-1">
        <section className="max-w-6xl mx-auto px-6 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-slate-500 tracking-wide">
                Built for salons, studios, clinics, and independent practices
              </p>
              <h1 className="mt-4 font-display text-4xl sm:text-5xl font-semibold tracking-tight text-slate-900 leading-[1.12] text-balance">
                Calm service bookings and client records in one place.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Replace scattered spreadsheets and message threads with a clear daily schedule,
                complete client visit histories, and an organized service catalog.
              </p>

              {authError && (
                <div
                  role="alert"
                  className="mt-5 p-3.5 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800"
                >
                  {authError}
                </div>
              )}

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onSignIn}
                  disabled={signingIn}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                >
                  <span>{signingIn ? 'Connecting account...' : 'Open your workspace'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <a
                  href="#workflow"
                  className="px-4 py-2.5 text-sm font-medium text-slate-700 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
                >
                  Explore daily workflow
                </a>
              </div>

              <div className="mt-10 pt-6 border-t border-slate-200 grid grid-cols-3 gap-6">
                <div>
                  <div className="font-mono text-lg font-medium text-slate-900 tabular-nums">
                    15–60m
                  </div>
                  <div className="mt-1 text-xs text-slate-500">Flexible slot cadence</div>
                </div>
                <div>
                  <div className="font-mono text-lg font-medium text-slate-900 tabular-nums">
                    Real-time
                  </div>
                  <div className="mt-1 text-xs text-slate-500">Conflict detection</div>
                </div>
                <div>
                  <div className="font-mono text-lg font-medium text-slate-900 tabular-nums">
                    Unified
                  </div>
                  <div className="mt-1 text-xs text-slate-500">Client & spend ledger</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100 min-h-[320px] lg:h-full">
                {!imgFailed ? (
                  <img
                    src="/src/assets/images/studio_workspace_hero_1796977810828.jpg"
                    alt="Minimalist oak studio reception desk with an appointment ledger in morning light"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-10 bg-gradient-to-br from-slate-100 to-slate-200 text-slate-600">
                    <Calendar className="w-10 h-10 text-teal-700 mb-3" aria-hidden="true" />
                    <p className="font-display text-base font-semibold text-slate-800">
                      Daily Reception & Client Ledger
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Clean appointment scheduling for independent service teams
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Three Operational Pillars */}
        <section id="schedule" className="border-t border-slate-200 bg-white py-16">
          <div className="max-w-6xl mx-auto px-6">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
                Structured around how service businesses actually run
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                Every appointment links directly to a client profile and a catalog service, keeping
                durations, prices, and visit totals accurate without manual math.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="border-t border-slate-200 pt-6">
                <Calendar className="w-5 h-5 text-teal-700" aria-hidden="true" />
                <h3 className="mt-4 font-display text-base font-semibold text-slate-900">
                  Day-by-day appointment desk
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  View confirmed and pending visits chronologically, spot open gaps in your day, and
                  update statuses or record payments in one click.
                </p>
              </div>

              <div id="clients" className="border-t border-slate-200 pt-6">
                <Users className="w-5 h-5 text-teal-700" aria-hidden="true" />
                <h3 className="mt-4 font-display text-base font-semibold text-slate-900">
                  Client profiles & visit memory
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Keep contact details, preferences, allergies or notes, lifetime spend, and full
                  booking history ready before the client arrives.
                </p>
              </div>

              <div id="catalog" className="border-t border-slate-200 pt-6">
                <Clock className="w-5 h-5 text-teal-700" aria-hidden="true" />
                <h3 className="mt-4 font-display text-base font-semibold text-slate-900">
                  Service catalog & overlap checks
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Define service durations and pricing once. Creating a booking automatically pulls
                  the duration and warns you if times overlap.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Schedule Preview Strip */}
        <section id="workflow" className="border-t border-slate-200 bg-slate-50 py-16">
          <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900 text-balance">
                From pending request to paid completion in seconds
              </h2>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                Select a sample time slot to inspect how Cadence pairs durations, rates, and client
                history inside your live desk.
              </p>
              <button
                type="button"
                onClick={onSignIn}
                disabled={signingIn}
                className="mt-6 px-4 py-2 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {signingIn ? 'Signing in...' : 'Sign in to start'}
              </button>
            </div>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
              {SAMPLE_SLOTS.map((slot, index) => {
                const active = selectedSlotIdx === index;
                return (
                  <button
                    key={slot.time}
                    type="button"
                    onClick={() => setSelectedSlotIdx(index)}
                    className={`w-full text-left px-5 py-4 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                      active ? 'bg-slate-50' : 'hover:bg-slate-50/60'
                    }`}
                  >
                    <div className="flex items-center gap-5 min-w-0">
                      <span className="font-mono text-xs font-medium text-slate-700 tabular-nums whitespace-nowrap">
                        {slot.time}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-900 truncate">
                          {slot.service}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          Duration: {slot.duration} · {active ? 'Selected slot' : 'Click to inspect'}
                        </div>
                      </div>
                    </div>
                    <div className="font-mono text-sm font-medium text-slate-900 tabular-nums shrink-0">
                      {slot.price}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>Cadence — Service Bookings & Client Management</span>
          <span>Secured with Google Sign-In & isolated cloud workspaces</span>
        </div>
      </footer>
    </div>
  );
}
