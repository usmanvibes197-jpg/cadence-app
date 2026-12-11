import { useState } from 'react';
import { ListChecks, Pencil, Plus, Trash2 } from 'lucide-react';
import { deleteService, toggleServiceActive } from '../lib/firestoreApi';
import { formatDuration, formatMoney } from '../lib/validation';
import type { ServiceItem, Workspace } from '../types';

interface ServicesViewProps {
  uid: string;
  workspace: Workspace;
  services: ServiceItem[];
  onAddService: () => void;
  onEditService: (service: ServiceItem) => void;
}

export function ServicesView({
  uid,
  workspace,
  services,
  onAddService,
  onEditService,
}: ServicesViewProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function handleToggle(svc: ServiceItem) {
    setBusyId(svc.id);
    try {
      await toggleServiceActive(uid, svc);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(serviceId: string) {
    setBusyId(serviceId);
    try {
      await deleteService(uid, serviceId);
      setConfirmDeleteId(null);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-sm font-semibold text-slate-900">Service catalog</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {services.filter((s) => s.active).length} active services · Prices in{' '}
            {workspace.currency}
          </p>
        </div>

        <button
          type="button"
          onClick={onAddService}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Service</span>
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {services.length === 0 ? (
          <div className="p-12 text-center">
            <ListChecks className="w-8 h-8 text-slate-300 mx-auto" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-slate-800">No services configured</p>
            <p className="mt-1 text-xs text-slate-500">
              Add your bookable services with durations and rates to speed up scheduling.
            </p>
            <button
              type="button"
              onClick={onAddService}
              className="mt-5 px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors cursor-pointer"
            >
              Add first service
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {services.map((svc) => (
              <div
                key={svc.id}
                className="px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="text-sm font-semibold text-slate-900">{svc.name}</span>
                    <span className="text-xs text-slate-500">{svc.category}</span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span
                      className={`text-xs font-medium ${
                        svc.active ? 'text-emerald-700' : 'text-slate-400'
                      }`}
                    >
                      {svc.active ? 'Active' : 'Paused'}
                    </span>
                  </div>
                  {svc.description && (
                    <p className="mt-1 text-xs text-slate-600 max-w-2xl leading-relaxed">
                      {svc.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between md:justify-end gap-5 shrink-0">
                  <div className="text-right">
                    <div className="font-mono text-sm font-medium text-slate-900 tabular-nums">
                      {formatMoney(svc.priceCents, workspace.currency)}
                    </div>
                    <div className="font-mono text-xs text-slate-500 tabular-nums">
                      {formatDuration(svc.durationMinutes)}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === svc.id}
                      onClick={() => handleToggle(svc)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {svc.active ? 'Pause' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditService(svc)}
                      aria-label={`Edit ${svc.name}`}
                      className="p-1.5 text-slate-500 hover:text-slate-900 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    {confirmDeleteId === svc.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busyId === svc.id}
                          onClick={() => handleDelete(svc.id)}
                          className="px-2.5 py-1.5 text-xs font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 cursor-pointer"
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1.5 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(svc.id)}
                        aria-label={`Delete ${svc.name}`}
                        className="p-1.5 text-slate-400 hover:text-red-700 border border-slate-200 rounded-lg hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
