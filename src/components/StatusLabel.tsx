import { AlertCircle, CheckCircle2, Clock, CreditCard, XCircle } from 'lucide-react';
import type { BookingStatus, PaymentStatus } from '../types';

const STATUS_META: Record<
  BookingStatus,
  { label: string; textClass: string; Icon: typeof CheckCircle2 }
> = {
  pending: {
    label: 'Pending',
    textClass: 'text-amber-700',
    Icon: Clock,
  },
  confirmed: {
    label: 'Confirmed',
    textClass: 'text-teal-700',
    Icon: CheckCircle2,
  },
  completed: {
    label: 'Completed',
    textClass: 'text-emerald-700',
    Icon: CheckCircle2,
  },
  cancelled: {
    label: 'Cancelled',
    textClass: 'text-slate-500',
    Icon: XCircle,
  },
  no_show: {
    label: 'No-show',
    textClass: 'text-red-700',
    Icon: AlertCircle,
  },
};

const PAYMENT_META: Record<PaymentStatus, { label: string; textClass: string }> = {
  unpaid: { label: 'Unpaid', textClass: 'text-amber-700' },
  paid: { label: 'Paid', textClass: 'text-emerald-700' },
  refunded: { label: 'Refunded', textClass: 'text-slate-500' },
};

export function BookingStatusLabel({ status }: { status: BookingStatus }) {
  const meta = STATUS_META[status];
  const Icon = meta.Icon;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${meta.textClass}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}

export function PaymentStatusLabel({ paymentStatus }: { paymentStatus: PaymentStatus }) {
  const meta = PAYMENT_META[paymentStatus];
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap ${meta.textClass}`}>
      <CreditCard className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}
