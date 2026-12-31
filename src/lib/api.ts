import { authClient } from './auth-client.tsx';
import { jsPDF } from 'jspdf';
import type { Booking, PaymentTransaction } from '../../shared/types.ts';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  headers.set('X-Requested-With', 'CaterPro');
  const { data: auth } = await authClient.token();
  if (auth?.token) headers.set('Authorization', `Bearer ${auth.token}`);

  const response = await fetch(path, {
    ...options,
    headers,
    credentials: 'include',
  });

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    throw new ApiError(
      data?.error || `Request failed (${response.status})`,
      response.status,
    );
  }
  return data as T;
}

export function formatBDT(amount: number): string {
  return `${Math.round(amount).toLocaleString('en-US')} BDT`;
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  const normalized = dateStr.length === 10 ? `${dateStr}T00:00:00` : dateStr;
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function packageImagePositionClass(imageUrl: string): string {
  // The outdoor BBQ image is a side-by-side diptych; anchor right for a crisp single-frame crop.
  if (imageUrl.includes('pkg_outdoor_bbq')) return 'object-right';
  return 'object-center';
}

export function generateBookingPdf(booking: Booking, transaction?: PaymentTransaction | null): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(15, 81, 50);
  doc.rect(0, 0, pageWidth, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text('CaterPro', 14, 17);
  doc.setFontSize(10);
  doc.text('Catering Quotation & Service Summary', pageWidth - 14, 17, { align: 'right' });

  doc.setTextColor(20, 25, 23);
  doc.setFontSize(12);
  doc.text(`Booking Reference: ${booking.bookingCode}`, 14, 42);
  doc.setFontSize(10);
  doc.text(`Booking Status: ${booking.status.replace('_', ' ').toUpperCase()}`, 14, 49);
  doc.text(`Payment Status: ${booking.paymentStatus.toUpperCase()}`, 14, 55);
  if (transaction) {
    doc.text(`Transaction ID: ${transaction.transactionId} (${transaction.method})`, 14, 61);
  }

  doc.setDrawColor(226, 230, 227);
  doc.line(14, 68, pageWidth - 14, 68);

  doc.setFontSize(11);
  doc.text('Event & Customer Details', 14, 77);
  doc.setFontSize(9.5);
  doc.text(`Customer: ${booking.customerName} (${booking.customerEmail})`, 14, 85);
  doc.text(`Phone: ${booking.customerPhone}`, 14, 91);
  doc.text(`Event Type: ${booking.eventType}`, 14, 97);
  doc.text(`Event Date: ${formatDate(booking.eventDate)}`, 14, 103);
  doc.text(`Venue: ${booking.eventLocation}`, 14, 109);
  doc.text(`Catering Partner: ${booking.businessName} (${booking.managerName})`, 14, 115);

  doc.line(14, 122, pageWidth - 14, 122);

  doc.setFontSize(11);
  doc.text(`Package: ${booking.packageName}`, 14, 131);
  doc.setFontSize(9.5);
  doc.text(`Category: ${booking.categoryName}`, 14, 138);
  doc.text(`Fixed Price Per Person: ${formatBDT(booking.pricePerPerson)}`, 14, 144);
  doc.text(`Guest Count: ${booking.guestCount}`, 14, 150);
  doc.setFontSize(12);
  doc.setTextColor(15, 81, 50);
  doc.text(`Total Amount: ${formatBDT(booking.totalAmount)}`, 14, 160);

  doc.setTextColor(20, 25, 23);
  doc.setFontSize(11);
  doc.text('Included Menu Items', 14, 173);
  doc.setFontSize(9);
  let y = 181;
  for (const item of booking.menuSnapshot.slice(0, 12)) {
    if (y > 272) {
      doc.addPage();
      y = 20;
    }
    doc.text(`- ${item.name} (${item.category}): ${item.description}`, 14, y, {
      maxWidth: pageWidth - 28,
    });
    y += 8;
  }

  doc.setFontSize(8.5);
  doc.setTextColor(95, 107, 102);
  doc.text(
    'Pay After Service Completion: Full payment is due only after the catering event is marked Completed.',
    14,
    286,
  );

  doc.save(`CaterPro-${booking.bookingCode}.pdf`);
}
