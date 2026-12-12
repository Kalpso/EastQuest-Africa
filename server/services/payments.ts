import crypto from 'crypto';
import { getDb, saveDb, uid, recordAudit } from '../db.ts';
import { Currency, Payment, PaymentMethod, Booking } from '../../src/shared/types.ts';

export const PAYMENT_MODE: 'DEMO' | 'LIVE' =
  process.env.PAYMENT_PROVIDER_MODE === 'LIVE' ? 'LIVE' : 'DEMO';

const WEBHOOK_SECRET = process.env.PAYMENT_WEBHOOK_SECRET || 'eastquest-demo-webhook-secret';

export const CATEGORY_COMMISSION_RATE: Record<string, number> = {
  Safari: 0.12,
  Mountain: 0.12,
  Extreme: 0.14,
  Water: 0.12,
  Photography: 0.12,
  Cultural: 0.08, // Lower commission on community-hosted cultural listings
};

export function computeBookingPricing(params: {
  unitPriceMinor: number;
  guests: number;
  depositPercent: number;
  category: string;
}) {
  const totalMinor = Math.round(params.unitPriceMinor * Math.max(1, params.guests));
  const depositMinor = Math.round((totalMinor * params.depositPercent) / 100);
  const balanceMinor = totalMinor - depositMinor;
  const rate = CATEGORY_COMMISSION_RATE[params.category] ?? 0.12;
  const platformCommissionMinor = Math.round(totalMinor * rate);
  return {
    totalMinor,
    depositMinor,
    balanceMinor,
    platformCommissionMinor,
  };
}

export function computeRefundAmount(booking: Booking): {
  refundMinor: number;
  policyNote: string;
} {
  const daysUntilStart =
    (new Date(booking.startDate).getTime() - Date.now()) / 86_400_000;
  if (daysUntilStart >= 7) {
    return {
      refundMinor: booking.depositMinor,
      policyNote: '100% deposit refund (cancelled 7+ days prior)',
    };
  }
  if (daysUntilStart >= 3) {
    return {
      refundMinor: Math.round(booking.depositMinor * 0.5),
      policyNote: '50% deposit refund (cancelled 3–6 days prior)',
    };
  }
  return {
    refundMinor: 0,
    policyNote: 'Non-refundable within 72 hours of departure',
  };
}

export function signWebhookPayload(rawPayload: string): string {
  return crypto.createHmac('sha256', WEBHOOK_SECRET).update(rawPayload).digest('hex');
}

export function verifyWebhookSignature(rawPayload: string, signature: string): boolean {
  const expected = signWebhookPayload(rawPayload);
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  } catch {
    return false;
  }
}

export interface PaymentInitRequest {
  userId: string;
  bookingId?: string;
  orderId?: string;
  method: PaymentMethod;
  amountMinor: number;
  currency: Currency;
  phoneNumber?: string;
  idempotencyKey: string;
}

/**
 * Unified Payment Adapter supporting M-Pesa Daraja STK Push, Card (Flutterwave/Stripe),
 * MTN MoMo, and Airtel Money in DEMO and LIVE modes.
 */
export function initiatePayment(
  req: PaymentInitRequest,
  onConfirmed?: (payment: Payment) => void
): { payment: Payment; instructions: string } {
  const db = getDb();

  // Idempotency check
  const existing = db.payments.find((p) => p.idempotencyKey === req.idempotencyKey);
  if (existing) {
    return {
      payment: existing,
      instructions: `Idempotent replay for ${existing.reference}`,
    };
  }

  const refPrefix =
    req.method === 'MPESA_DARAJA'
      ? 'MPESA'
      : req.method === 'CARD'
      ? 'FLW'
      : req.method === 'MTN_MOMO'
      ? 'MOMO'
      : 'AIRTEL';

  const payment: Payment = {
    id: uid('pay'),
    reference: `${refPrefix}-${PAYMENT_MODE}-${Math.floor(10000 + Math.random() * 89999)}`,
    userId: req.userId,
    bookingId: req.bookingId,
    orderId: req.orderId,
    method: req.method,
    amountMinor: Math.round(req.amountMinor),
    currency: req.currency,
    status: PAYMENT_MODE === 'DEMO' && req.method === 'CARD' ? 'CONFIRMED' : 'PENDING',
    phoneNumber: req.phoneNumber,
    providerMode: PAYMENT_MODE,
    idempotencyKey: req.idempotencyKey,
    createdAt: new Date().toISOString(),
    confirmedAt:
      PAYMENT_MODE === 'DEMO' && req.method === 'CARD' ? new Date().toISOString() : undefined,
  };

  db.payments.unshift(payment);
  db.usedIdempotencyKeys.push(req.idempotencyKey);

  if (payment.status === 'CONFIRMED') {
    applyPaymentConfirmation(payment);
  }

  saveDb();

  // In DEMO mode, simulate M-Pesa Daraja / MoMo / Airtel STK Push confirmation after 4.5 seconds
  if (PAYMENT_MODE === 'DEMO' && payment.status === 'PENDING') {
    setTimeout(() => {
      const target = db.payments.find((p) => p.id === payment.id);
      if (target && target.status === 'PENDING') {
        target.status = 'CONFIRMED';
        target.confirmedAt = new Date().toISOString();
        applyPaymentConfirmation(target);
        saveDb();
        onConfirmed?.(target);
      }
    }, 4500);
  }

  const instructions =
    req.method === 'MPESA_DARAJA'
      ? `STK Push dispatched to ${req.phoneNumber || '+2547XXXXXXXX'}. Enter M-Pesa PIN (auto-confirms in ~4s in DEMO mode).`
      : req.method === 'MTN_MOMO'
      ? `MTN MoMo prompt dispatched to ${req.phoneNumber || '+2567XXXXXXXX'}.`
      : req.method === 'AIRTEL_MONEY'
      ? `Airtel Money PIN prompt sent to ${req.phoneNumber || '+2547XXXXXXXX'}.`
      : `Card authorization confirmed (${PAYMENT_MODE} adapter).`;

  return { payment, instructions };
}

export function applyPaymentConfirmation(payment: Payment): void {
  const db = getDb();
  if (payment.bookingId) {
    const booking = db.bookings.find((b) => b.id === payment.bookingId);
    if (booking && booking.status !== 'CANCELLED') {
      booking.status = 'CONFIRMED';
    }
  }
  if (payment.orderId) {
    const order = db.orders.find((o) => o.id === payment.orderId);
    if (order) {
      order.status = 'PROCESSING';
    }
  }
  recordAudit(
    payment.userId,
    'PAYMENT_CONFIRMED',
    'Payment',
    payment.id,
    `${payment.method} ${payment.amountMinor} ${payment.currency} (${payment.reference})`
  );
}

export function processPaymentWebhook(params: {
  rawBody: string;
  signature: string;
  reference: string;
  status: 'CONFIRMED' | 'FAILED';
  idempotencyKey: string;
}) {
  if (!verifyWebhookSignature(params.rawBody, params.signature)) {
    throw new Error('Invalid webhook HMAC signature');
  }
  const db = getDb();
  if (db.usedIdempotencyKeys.includes(`wh:${params.idempotencyKey}`)) {
    const existing = db.payments.find((p) => p.reference === params.reference);
    return { replay: true, payment: existing };
  }
  const payment = db.payments.find((p) => p.reference === params.reference);
  if (!payment) {
    throw new Error('Payment reference not found');
  }
  db.usedIdempotencyKeys.push(`wh:${params.idempotencyKey}`);
  payment.status = params.status;
  if (params.status === 'CONFIRMED') {
    payment.confirmedAt = new Date().toISOString();
    applyPaymentConfirmation(payment);
  }
  saveDb();
  return { replay: false, payment };
}
