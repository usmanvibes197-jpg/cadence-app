import { Menu, Plus } from 'lucide-react';
import { formatReadableDate, getTodayISO } from '../lib/validation';
import type { WorkspaceTab } from '../types';

interface TopBarProps {
  businessName: string;
  activeTab: WorkspaceTab;
  onOpenMobileMenu: () => void;
  onNewBooking: () => void;
}

const TAB_TITLES: Record<WorkspaceTab, string> = {
  overview: 'Overview',
  bookings: 'Bookings',
  clients: 'Clients',
  services: 'Services',
  settings: 'Settings',
};

export function TopBar({
  businessName,
  activeTab,
  onOpenMobileMenu,
  onNewBooking,
}: TopBarProps) {
  const todayLabel = formatReadableDate(getTodayISO());

  return (
    <header className="bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between gap-6">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 text-sm min-w-0 truncate">
          <span className="text-slate-500 truncate">{businessName}</span>
          <span className="text-slate-300" aria-hidden="true">
            /
          </span>
          <h1 className="font-display font-semibold text-slate-900 truncate">
            {TAB_TITLES[activeTab]}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-4 shrink-0">
        <span className="hidden sm:inline text-xs font-mono text-slate-500 tabular-nums whitespace-nowrap">
          {todayLabel}
        </span>
        <button
          type="button"
          onClick={onNewBooking}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>New Booking</span>
        </button>
      </div>
    </header>
  );
}
