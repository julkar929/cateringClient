import { useState, type ReactNode } from 'react';
import { UtensilsCrossed, CheckCircle2, Clock, AlertTriangle, XCircle, ChefHat, Truck, Loader2 } from 'lucide-react';
import type { BookingStatus, PaymentStatus } from '../../../shared/types.ts';
import { packageImagePositionClass } from '../../lib/api.ts';

export function BrandMark({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="28" height="28" rx="6" fill="#0F5132" />
      <path
        d="M7 18.5C7 14.3579 10.134 11 14 11C17.866 11 21 14.3579 21 18.5"
        stroke="white"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path d="M5.5 18.5H22.5" stroke="white" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="14" cy="9.25" r="1.5" fill="white" />
    </svg>
  );
}

export function XLogo({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function SafeImage({
  src,
  alt,
  className = '',
}: {
  src?: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F1F4F2] text-[#5F6B66] ${className}`}
        role="img"
        aria-label={alt}
      >
        <UtensilsCrossed className="h-6 w-6 stroke-[1.5] mb-1.5 text-[#0F5132]/60" />
        <span className="text-xs px-3 text-center line-clamp-1">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} ${packageImagePositionClass(src)}`}
    />
  );
}

export function StatusLabel({ status }: { status: BookingStatus }) {
  const config: Record<BookingStatus, { label: string; color: string; icon: ReactNode }> = {
    pending: { label: 'Pending Review', color: 'text-[#B45309]', icon: <Clock className="h-3.5 w-3.5" /> },
    confirmed: { label: 'Confirmed', color: 'text-[#0F5132]', icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
    preparation: { label: 'In Preparation', color: 'text-[#0F5132]', icon: <ChefHat className="h-3.5 w-3.5" /> },
    in_progress: { label: 'Service Active', color: 'text-[#0F5132]', icon: <Truck className="h-3.5 w-3.5" /> },
    completed: { label: 'Completed', color: 'text-[#141917]', icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
    rejected: { label: 'Rejected', color: 'text-[#B91C1C]', icon: <XCircle className="h-3.5 w-3.5" /> },
    cancelled: { label: 'Cancelled', color: 'text-[#5F6B66]', icon: <XCircle className="h-3.5 w-3.5" /> },
  };
  const cfg = config[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${cfg.color}`}>
      {cfg.icon}
      {cfg.label}
    </span>
  );
}

export function PaymentLabel({ status, bookingStatus }: { status: PaymentStatus; bookingStatus?: BookingStatus }) {
  if (status === 'paid') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F5132] whitespace-nowrap">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Paid
      </span>
    );
  }
  if (status === 'refunded') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5F6B66] whitespace-nowrap">
        <AlertTriangle className="h-3.5 w-3.5" />
        Refunded
      </span>
    );
  }
  if (bookingStatus === 'completed') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B45309] whitespace-nowrap">
        <AlertTriangle className="h-3.5 w-3.5" />
        Awaiting Payment
      </span>
    );
  }
  if (status === 'failed') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B91C1C] whitespace-nowrap">
        <XCircle className="h-3.5 w-3.5" />
        Failed
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5F6B66] whitespace-nowrap">
      Due After Event
    </span>
  );
}

export function LoadingScreen({ label = 'Loading CaterPro...' }: { label?: string }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-6">
      <Loader2 className="h-7 w-7 animate-spin text-[#0F5132]" />
      <p className="text-sm text-[#5F6B66]">{label}</p>
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border border-[#E2E6E3] bg-white">
      <div className="aspect-[4/3] w-full animate-pulse bg-[#EEF1EF]" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="h-3 w-1/3 animate-pulse rounded bg-[#EEF1EF]" />
        <div className="h-5 w-3/4 animate-pulse rounded bg-[#EEF1EF]" />
        <div className="h-4 w-full animate-pulse rounded bg-[#EEF1EF]" />
        <div className="mt-auto h-9 w-full animate-pulse rounded bg-[#EEF1EF]" />
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#CDD4CF] bg-[#F6F7F5] px-6 py-12 text-center">
      <UtensilsCrossed className="mb-3 h-7 w-7 text-[#5F6B66]" />
      <h3 className="font-display text-lg font-medium text-[#141917]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-[#5F6B66]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  loading = false,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141917]/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="w-full max-w-md rounded-lg border border-[#E2E6E3] bg-white p-6 shadow-lg">
        <h3 id="confirm-modal-title" className="font-display text-lg font-semibold text-[#141917]">
          {title}
        </h3>
        <p className="mt-2 text-sm text-[#434E49] leading-relaxed">{description}</p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="rounded-md border border-[#CDD4CF] px-4 py-2 text-sm font-medium text-[#141917] hover:bg-[#F6F7F5] transition-colors whitespace-nowrap"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium text-white transition-colors whitespace-nowrap ${
              destructive
                ? 'bg-[#B91C1C] hover:bg-[#991B1B]'
                : 'bg-[#0F5132] hover:bg-[#0A3C25]'
            }`}
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
