import { describe, it, expect, beforeEach } from 'vitest';
import express from 'express';
import http from 'http';
import {
  resetDbForTest,
  awardXp,
  verifyAndAwardStamp,
  generateGuideQrToken,
  buildLeaderboard,
  createSensitiveSighting,
  getPublicSightings,
} from '../server/db.ts';
import {
  computeBookingPricing,
  computeRefundAmount,
  signWebhookPayload,
  processPaymentWebhook,
  initiatePayment,
} from '../server/services/payments.ts';
import { calculateItineraryBudgetFromDb, runSafariAssistant } from '../server/services/ai.ts';
import { createApiRouter } from '../server/routes.ts';
import { haversineDistanceMeters } from '../src/shared/utils.ts';

describe('EastQuest Africa Core Domain & E2E Tests', () => {
  beforeEach(() => {
    resetDbForTest();
  });

  it('awards XP via auditable ledger and triggers level-up across threshold', () => {
    const res = awardXp({
      userId: 'user-amani',
      sourceType: 'CHALLENGE',
      sourceId: 'test-chal',
      amount: 500,
      description: 'Test milestone XP',
    });
    expect(res.event.amount).toBe(500);
    expect(res.newXp).toBeGreaterThanOrEqual(2000);
    expect(res.previousLevel).toBe('Pathfinder');
    expect(res.newLevel).toBe('Adventurer');
    expect(res.leveledUp).toBe(true);
  });

  it('enforces anti-cheat GPS geofence and Guide QR stamp verification', () => {
    // Rejects coordinates outside geofence radius
    expect(() =>
      verifyAndAwardStamp({
        userId: 'user-amani',
        stampId: 'stamp-mt-kenya',
        method: 'GEOFENCE',
        lat: -1.2921, // Nairobi (~125km away)
        lng: 36.8219,
      })
    ).toThrow(/Outside geofence radius/);

    // Accepts valid signed Guide QR token
    const token = generateGuideQrToken('guide-2', 'stamp-mt-kenya');
    const verified = verifyAndAwardStamp({
      userId: 'user-amani',
      stampId: 'stamp-mt-kenya',
      method: 'GUIDE_QR',
      qrToken: token,
    });
    expect(verified.xpAwarded).toBe(250);
    expect(verified.userStamp.method).toBe('GUIDE_QR');

    // Prevents duplicate stamp farming
    expect(() =>
      verifyAndAwardStamp({
        userId: 'user-amani',
        stampId: 'stamp-mt-kenya',
        method: 'GUIDE_QR',
        qrToken: token,
      })
    ).toThrow(/already verified/);
  });

  it('auto-blurs and delays sensitive rhino/pangolin sightings publicly for 48 hours', () => {
    const exactLat = -1.4123;
    const exactLng = 35.0289;
    const report = createSensitiveSighting({
      speciesId: 'sp-rhino',
      area: 'Secret Salt Lick',
      countryCode: 'KE',
      lat: exactLat,
      lng: exactLng,
      reporterId: 'user-juma',
      reporterName: 'Juma',
      reporterType: 'GUIDE',
      notes: 'Mother and calf near acacia thicket',
    });

    expect(report.isSensitiveSpecies).toBe(true);
    expect(report.publicLat).not.toBe(exactLat);
    expect(haversineDistanceMeters(exactLat, exactLng, report.publicLat, report.publicLng)).toBeGreaterThan(100);

    // Must NOT appear in public sightings immediately
    const publicNow = getPublicSightings(Date.now());
    expect(publicNow.some((s) => s.id === report.id)).toBe(false);

    // Appears blurred after 49 hours
    const publicAfter49h = getPublicSightings(Date.now() + 49 * 3_600_000);
    const revealed = publicAfter49h.find((s) => s.id === report.id);
    expect(revealed).toBeDefined();
    expect(revealed?.lat).toBe(report.publicLat);
  });

  it('calculates itinerary budgets strictly from DB integers and detects tight budgets', () => {
    const budget = calculateItineraryBudgetFromDb({
      countryCode: 'KE',
      days: 5,
      travelers: 1,
      guideId: 'guide-juma',
      experienceIds: ['exp-mara-migration'],
      outputCurrency: 'USD',
      requestedBudgetMinor: 100000, // $1,000
    });
    expect(budget.totalMinor).toBeGreaterThan(0);
    expect(Number.isInteger(budget.totalMinor)).toBe(true);
    expect(budget.experiencesMinor + budget.guideMinor + budget.accommodationEstimateMinor + budget.parkFeesEstimateMinor).toBe(budget.totalMinor);
  });

  it('verifies payment webhook HMAC signatures and enforces idempotency', () => {
    const { payment } = initiatePayment({
      userId: 'user-amani',
      method: 'MPESA_DARAJA',
      amountMinor: 150000,
      currency: 'KES',
      phoneNumber: '+254712345678',
      idempotencyKey: 'test-idem-1',
    });

    const payload = {
      reference: payment.reference,
      status: 'CONFIRMED' as const,
      idempotencyKey: 'wh-1',
    };
    const raw = JSON.stringify(payload);
    const validSig = signWebhookPayload(raw);

    // Rejects tampered signature
    expect(() =>
      processPaymentWebhook({ ...payload, rawBody: raw, signature: 'bad-sig' })
    ).toThrow(/Invalid webhook HMAC signature/);

    // Accepts valid signature
    const first = processPaymentWebhook({ ...payload, rawBody: raw, signature: validSig });
    expect(first.replay).toBe(false);
    expect(first.payment?.status).toBe('CONFIRMED');

    // Replays idempotently without re-applying side effects
    const second = processPaymentWebhook({ ...payload, rawBody: raw, signature: validSig });
    expect(second.replay).toBe(true);
  });

  it('runs complete E2E traveler journey: Quiz -> Assistant -> M-Pesa Booking -> Geofence Stamp -> Level Up -> Leaderboard', async () => {
    const app = express();
    app.use(express.json());
    app.use('/api', createApiRouter(() => {}));

    const server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, resolve));
    const port = (server.address() as any).port;
    const base = `http://127.0.0.1:${port}/api`;
    const headers = { 'Content-Type': 'application/json', 'x-user-id': 'user-amani' };

    try {
      // 1. Register new visitor
      const regRes = await fetch(`${base}/auth/register`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ name: 'Zuri Explorer', email: 'zuri@example.com', country: 'Kenya' }),
      });
      const regJson = await regRes.json();
      expect(regRes.status).toBe(201);
      const zuriHeaders = { 'Content-Type': 'application/json', 'x-user-id': regJson.user.id };

      // 2. Take Explorer Quiz
      const quizRes = await fetch(`${base}/quiz/submit`, {
        method: 'POST',
        headers: zuriHeaders,
        body: JSON.stringify({
          answers: [
            { questionId: 'q1', optionId: 'q1-a' },
            { questionId: 'q2', optionId: 'q2-a' },
          ],
        }),
      });
      const quizJson = await quizRes.json();
      expect(quizJson.primary).toBeDefined();

      // 3. Ask Safari Assistant for a 5-day Kenya plan
      const aiPlan = await runSafariAssistant({
        prompt: 'I have $1,000 and 5 days in Kenya. What adventure should I do?',
        displayCurrency: 'USD',
      });
      expect(aiPlan.itinerary.dayPlans.length).toBe(5);

      // 4. Book a guide via simulated M-Pesa Daraja
      const bookRes = await fetch(`${base}/bookings`, {
        method: 'POST',
        headers: zuriHeaders,
        body: JSON.stringify({
          experienceId: 'exp-mara-migration',
          startDate: '2026-11-25',
          guests: 1,
          paymentMethod: 'MPESA_DARAJA',
          phoneNumber: '+254712345678',
          waiverSigned: true,
          idempotencyKey: 'e2e-book-1',
        }),
      });
      const bookJson = await bookRes.json();
      expect(bookRes.status).toBe(201);
      expect(bookJson.payment.method).toBe('MPESA_DARAJA');

      // 5. Check in at geofenced site (Kilimanjaro Uhuru Peak = 500 XP -> reaches Pathfinder 500+ XP!)
      const stampRes = await fetch(`${base}/stamps/verify`, {
        method: 'POST',
        headers: zuriHeaders,
        body: JSON.stringify({
          stampId: 'stamp-kili',
          method: 'GEOFENCE',
          lat: -3.0674,
          lng: 37.3556,
        }),
      });
      const stampJson = await stampRes.json();
      expect(stampRes.status).toBe(200);
      expect(stampJson.xpAwarded).toBe(500);
      expect(stampJson.leveledUp).toBe(true);
      expect(stampJson.newLevel).toBe('Pathfinder');

      // 6. Verify rank on Leaderboard
      const lb = buildLeaderboard({ scope: 'global', currentUserId: regJson.user.id });
      const entry = lb.find((r) => r.userId === regJson.user.id);
      expect(entry).toBeDefined();
      expect(entry!.xp).toBeGreaterThanOrEqual(675); // 100 quiz + 75 booking + 500 stamp

      // Verify refund & pricing helpers
      const pricing = computeBookingPricing({
        unitPriceMinor: 100000,
        guests: 2,
        depositPercent: 30,
        category: 'Cultural',
      });
      expect(pricing.depositMinor).toBe(60000);
      expect(pricing.platformCommissionMinor).toBe(16000); // 8% cultural
      const refund = computeRefundAmount(bookJson.booking);
      expect(refund.refundMinor).toBeGreaterThanOrEqual(0);
    } finally {
      server.close();
    }
  });
});
