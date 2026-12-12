import express, { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import {
  getDb,
  saveDb,
  uid,
  awardXp,
  verifyAndAwardStamp,
  generateGuideQrToken,
  getPublicSightings,
  buildLeaderboard,
  createSensitiveSighting,
  recordAudit,
} from './db.ts';
import {
  initiatePayment,
  computeBookingPricing,
  computeRefundAmount,
  processPaymentWebhook,
  PAYMENT_MODE,
} from './services/payments.ts';
import { runSafariAssistant, runWildlifeIdentifier, AI_MODE } from './services/ai.ts';
import { ArchetypeName, Country, Currency, Role } from '../src/shared/types.ts';
import { computeSunTimes, LEVEL_THRESHOLDS } from '../src/shared/utils.ts';

// Simple in-memory sliding window rate limiter
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function rateLimit(maxPerMin: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = `${req.ip}:${req.path}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || bucket.resetAt < now) {
      rateBuckets.set(key, { count: 1, resetAt: now + 60_000 });
      return next();
    }
    if (bucket.count >= maxPerMin) {
      return res.status(429).json({ error: 'Rate limit exceeded. Please wait a moment.' });
    }
    bucket.count++;
    return next();
  };
}

function getActorId(req: Request): string {
  return (req.headers['x-user-id'] as string) || 'user-amani';
}

function requireRole(roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const db = getDb();
    const actor = db.users.find((u) => u.id === getActorId(req));
    if (!actor || !roles.includes(actor.role)) {
      return res.status(403).json({ error: `Forbidden: requires role ${roles.join(' or ')}` });
    }
    return next();
  };
}

export function createApiRouter(broadcast: (event: string, payload: unknown) => void) {
  const router = express.Router();

  router.get('/health', (_req, res) => {
    res.json({
      ok: true,
      appMode: process.env.APP_MODE || 'DEMO',
      aiMode: AI_MODE,
      paymentMode: PAYMENT_MODE,
    });
  });

  router.get('/bootstrap', (req, res) => {
    const db = getDb();
    const actorId = getActorId(req);
    const currentUser = db.users.find((u) => u.id === actorId) ?? db.users[0];
    const passport = db.passports.find((p) => p.userId === currentUser.id) ?? null;
    const userStamps = db.userStamps.filter((us) => us.userId === currentUser.id);
    const xpEvents = db.xpEvents.filter((e) => e.userId === currentUser.id).slice(0, 40);
    const bookings = db.bookings.filter(
      (b) => currentUser.role === 'ADMIN' || b.userId === currentUser.id || db.guides.some((g) => g.userId === currentUser.id && g.id === b.guideId)
    );
    const payments = db.payments.filter(
      (p) => currentUser.role === 'ADMIN' || p.userId === currentUser.id
    );
    const orders = db.orders.filter(
      (o) => currentUser.role === 'ADMIN' || currentUser.role === 'VENDOR' || o.userId === currentUser.id
    );
    const coupons = db.coupons.filter((c) => c.userId === currentUser.id);

    res.json({
      modes: {
        app: process.env.APP_MODE || 'DEMO',
        ai: AI_MODE,
        payment: PAYMENT_MODE,
      },
      currentUser,
      allDemoUsers: db.users.map((u) => ({ id: u.id, name: u.name, role: u.role, handle: u.handle })),
      passport,
      userStamps,
      xpEvents,
      countries: db.countries,
      destinations: db.destinations,
      stamps: db.stamps,
      challenges: db.challenges,
      guides: db.guides,
      experiences: db.experiences,
      products: db.products,
      species: db.species,
      sightings:
        currentUser.role === 'ADMIN'
          ? db.sightings
          : getPublicSightings(),
      quizQuestions: db.quizQuestions,
      rewards: db.rewards,
      reviews: db.reviews,
      bookings,
      payments,
      payouts: db.payouts,
      orders,
      coupons,
      posts: db.posts,
      savedItineraries: db.savedItineraries.filter((i) => i.userId === currentUser.id),
      auditLogs: currentUser.role === 'ADMIN' ? db.auditLogs.slice(0, 50) : [],
      leaderboard: buildLeaderboard({ scope: 'global', currentUserId: currentUser.id }),
    });
  });

  // Auth: switch demo user or register traveler
  router.post('/auth/register', (req, res) => {
    const schema = z.object({
      name: z.string().min(2).max(80),
      email: z.string().email(),
      country: z.string().min(2).max(40).default('Kenya'),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });

    const db = getDb();
    const existing = db.users.find((u) => u.email.toLowerCase() === parsed.data.email.toLowerCase());
    if (existing) {
      return res.json({ user: existing, passport: db.passports.find((p) => p.userId === existing.id) });
    }

    const userId = uid('user');
    const handle = parsed.data.name.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 18);
    const newUser = {
      id: userId,
      email: parsed.data.email,
      name: parsed.data.name,
      handle: `${handle}_${Math.floor(10 + Math.random() * 89)}`,
      role: 'TRAVELER' as const,
      country: parsed.data.country,
      avatarUrl: '/src/assets/images/guide_portrait_kenya_1794842321444.jpg',
      preferredCurrency: 'KES' as Currency,
      preferredLanguage: 'en' as const,
      liteMode: false,
      friends: ['user-amani'],
      following: ['guide-juma'],
      savedDestinationIds: [],
      savedItineraryIds: [],
      lifeListSpeciesIds: [],
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    const passport = {
      id: uid('pass'),
      userId,
      passportNumber: `EQ-EA-${Math.floor(100000 + Math.random() * 899999)}`,
      issuedAt: new Date().toISOString(),
      xp: 0,
      level: 'Explorer' as const,
      nextLevelXp: 500,
      verifiedCountries: [],
      stampsCount: 0,
    };
    db.passports.push(passport);
    saveDb();
    res.status(201).json({ user: newUser, passport });
  });

  router.post('/auth/otp', (req, res) => {
    const schema = z.object({ phone: z.string().min(8).max(20) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Valid phone number required' });
    res.json({ sent: true, demoOtp: '482910', message: `OTP dispatched via Africa's Talking (${process.env.SMS_PROVIDER_MODE || 'DEMO'} mode). Demo code: 482910` });
  });

  router.patch('/user/preferences', (req, res) => {
    const schema = z.object({
      preferredCurrency: z.enum(['KES', 'TZS', 'UGX', 'RWF', 'USD']).optional(),
      preferredLanguage: z.enum(['en', 'sw', 'fr']).optional(),
      liteMode: z.boolean().optional(),
      toggleSaveDestinationId: z.string().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });

    const db = getDb();
    const user = db.users.find((u) => u.id === getActorId(req));
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (parsed.data.preferredCurrency) user.preferredCurrency = parsed.data.preferredCurrency;
    if (parsed.data.preferredLanguage) user.preferredLanguage = parsed.data.preferredLanguage;
    if (typeof parsed.data.liteMode === 'boolean') user.liteMode = parsed.data.liteMode;
    if (parsed.data.toggleSaveDestinationId) {
      const id = parsed.data.toggleSaveDestinationId;
      if (user.savedDestinationIds.includes(id)) {
        user.savedDestinationIds = user.savedDestinationIds.filter((x) => x !== id);
      } else {
        user.savedDestinationIds.push(id);
      }
    }
    saveDb();
    res.json({ user });
  });

  // Stamp Verification (4 anti-cheat methods)
  router.post('/stamps/verify', rateLimit(20), (req, res) => {
    const schema = z.object({
      stampId: z.string(),
      method: z.enum(['GEOFENCE', 'GUIDE_QR', 'EXIF_PHOTO', 'BOOKING']),
      lat: z.number().optional(),
      lng: z.number().optional(),
      qrToken: z.string().optional(),
      exifLat: z.number().optional(),
      exifLng: z.number().optional(),
      exifTimestamp: z.string().optional(),
      bookingId: z.string().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });

    try {
      const userId = getActorId(req);
      const result = verifyAndAwardStamp({
        userId,
        ...parsed.data,
      });
      const db = getDb();
      const passport = db.passports.find((p) => p.userId === userId);
      const leaderboard = buildLeaderboard({ scope: 'global', currentUserId: userId });
      broadcast('leaderboard:updated', leaderboard);
      broadcast('stamp:verified', { userId, stampId: parsed.data.stampId, xpAwarded: result.xpAwarded });

      res.json({ ...result, passport, leaderboard });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // Guide QR Generator
  router.post('/guides/:id/qr', requireRole(['GUIDE', 'ADMIN', 'COMMUNITY_HOST']), (req, res) => {
    const schema = z.object({ stampId: z.string() });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'stampId required' });
    const token = generateGuideQrToken(req.params.id, parsed.data.stampId);
    res.json({ token, expiresInHours: 24 });
  });

  // Hybrid Hidden Gems Recommender
  router.get('/gems/recommend', (req, res) => {
    const db = getDb();
    const user = db.users.find((u) => u.id === getActorId(req));
    const countryCode = req.query.country as Country['code'] | undefined;
    const category = req.query.category as string | undefined;
    const maxBudgetUsd = req.query.maxBudgetUsd ? Number(req.query.maxBudgetUsd) : undefined;
    const archetype = user?.archetype?.primary ?? 'Safari Explorer';

    const scored = db.destinations
      .filter((d) => d.isHiddenGem)
      .filter((d) => !countryCode || d.countryCode === countryCode)
      .filter((d) => !category || d.category === category)
      .map((d) => {
        let score = d.offBeatenScore;
        const reasons: string[] = [];

        if (archetype === 'Mountain Conqueror' && d.category === 'Peak') {
          score += 18;
          reasons.push('Matches your Mountain Conqueror archetype');
        } else if (archetype === 'Culture Hunter' && d.category === 'Culture') {
          score += 18;
          reasons.push('Aligned with your Culture Hunter profile');
        } else if (archetype === 'Water Adventurer' && d.category === 'Lake & Coast') {
          score += 18;
          reasons.push('Ideal freshwater/coastal match for Water Adventurer');
        } else if (archetype === 'Wildlife Photographer' && d.crowdLevel === 'Low') {
          score += 14;
          reasons.push('Low-crowd golden-hour framing for Wildlife Photographers');
        } else if (archetype === 'Safari Explorer' && d.category === 'Safari') {
          score += 15;
          reasons.push('Strong fit for your Safari Explorer profile');
        }

        if (d.crowdLevel === 'Low') {
          score += 8;
          reasons.push('Low crowd index');
        }
        if (maxBudgetUsd && d.currency === 'USD' && d.averageDailyBudgetMinor / 100 > maxBudgetUsd) {
          score -= 20;
        }
        if (reasons.length === 0) {
          reasons.push(`Off-the-beaten-path score ${d.offBeatenScore}/100`);
        }

        return {
          ...d,
          matchScore: Math.min(99, score),
          whyItFits: reasons.join(' · '),
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore);

    res.json({ gems: scored, archetype });
  });

  // Leaderboard query
  router.get('/leaderboard', (req, res) => {
    const scope = (req.query.scope as 'global' | 'country' | 'monthly' | 'friends') || 'global';
    const countryCode = req.query.country as string | undefined;
    res.json({
      scope,
      rows: buildLeaderboard({ scope, countryCode, currentUserId: getActorId(req) }),
    });
  });

  // Bookings + Payments (deposit now, balance later)
  router.post('/bookings', rateLimit(15), (req, res) => {
    const schema = z.object({
      experienceId: z.string(),
      startDate: z.string().min(8),
      guests: z.number().int().min(1).max(12),
      paymentMethod: z.enum(['MPESA_DARAJA', 'CARD', 'MTN_MOMO', 'AIRTEL_MONEY']),
      phoneNumber: z.string().optional(),
      waiverSigned: z.boolean().default(false),
      idempotencyKey: z.string().min(4),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });

    const db = getDb();
    const userId = getActorId(req);
    const exp = db.experiences.find((e) => e.id === parsed.data.experienceId);
    if (!exp) return res.status(404).json({ error: 'Experience not found' });

    if (exp.waiverRequired && !parsed.data.waiverSigned) {
      return res.status(400).json({ error: 'E-signed safety waiver is required for this adventure' });
    }
    if (exp.expertLedOnly && !exp.adminApproved) {
      return res.status(403).json({ error: 'South Sudan expeditions require Admin security approval' });
    }

    const pricing = computeBookingPricing({
      unitPriceMinor: exp.priceMinor,
      guests: parsed.data.guests,
      depositPercent: exp.depositPercent,
      category: exp.category,
    });

    const booking = {
      id: uid('book'),
      userId,
      experienceId: exp.id,
      guideId: exp.guideId,
      startDate: parsed.data.startDate,
      guests: parsed.data.guests,
      ...pricing,
      currency: exp.currency,
      status: 'DEPOSIT_PAID' as const,
      waiverSigned: parsed.data.waiverSigned,
      cancellationPolicy: 'Free cancellation 7+ days prior; 50% refund 3–6 days prior.',
      createdAt: new Date().toISOString(),
    };
    db.bookings.unshift(booking);

    const { payment, instructions } = initiatePayment(
      {
        userId,
        bookingId: booking.id,
        method: parsed.data.paymentMethod,
        amountMinor: pricing.depositMinor,
        currency: exp.currency,
        phoneNumber: parsed.data.phoneNumber,
        idempotencyKey: parsed.data.idempotencyKey,
      },
      (confirmedPayment) => {
        broadcast('payment:confirmed', {
          paymentId: confirmedPayment.id,
          bookingId: booking.id,
          reference: confirmedPayment.reference,
        });
      }
    );

    awardXp({
      userId,
      sourceType: 'BOOKING',
      sourceId: booking.id,
      amount: 75,
      description: `Booked Local Hero expedition: ${exp.title}`,
    });

    saveDb();
    res.status(201).json({ booking, payment, instructions });
  });

  router.post('/bookings/:id/cancel', (req, res) => {
    const db = getDb();
    const booking = db.bookings.find((b) => b.id === req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    const refund = computeRefundAmount(booking);
    booking.status = 'CANCELLED';
    recordAudit(getActorId(req), 'BOOKING_CANCELLED', 'Booking', booking.id, refund.policyNote);
    saveDb();
    res.json({ booking, ...refund });
  });

  router.get('/payments/:id', (req, res) => {
    const db = getDb();
    const payment = db.payments.find((p) => p.id === req.params.id);
    if (!payment) return res.status(404).json({ error: 'Payment not found' });
    const booking = payment.bookingId ? db.bookings.find((b) => b.id === payment.bookingId) : undefined;
    res.json({ payment, booking });
  });

  router.post('/payments/webhook', (req, res) => {
    const sig = (req.headers['x-eastquest-signature'] as string) || '';
    const schema = z.object({
      reference: z.string(),
      status: z.enum(['CONFIRMED', 'FAILED']),
      idempotencyKey: z.string(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid webhook payload' });

    try {
      const result = processPaymentWebhook({
        rawBody: JSON.stringify(req.body),
        signature: sig,
        ...parsed.data,
      });
      broadcast('payment:confirmed', result.payment);
      res.json(result);
    } catch (err: any) {
      res.status(401).json({ error: err.message });
    }
  });

  // Verified Reviews only
  router.post('/reviews', (req, res) => {
    const schema = z.object({
      bookingId: z.string(),
      rating: z.number().int().min(1).max(5),
      comment: z.string().min(5).max(500),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });

    const db = getDb();
    const userId = getActorId(req);
    const booking = db.bookings.find(
      (b) =>
        b.id === parsed.data.bookingId &&
        b.userId === userId &&
        (b.status === 'COMPLETED' || b.status === 'CONFIRMED')
    );
    if (!booking) {
      return res.status(403).json({ error: 'Reviews are restricted to verified EastQuest bookings' });
    }
    const user = db.users.find((u) => u.id === userId)!;
    const review = {
      id: uid('rev'),
      bookingId: booking.id,
      userId,
      userName: user.name,
      guideId: booking.guideId,
      experienceId: booking.experienceId,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
      verifiedBooking: true,
      createdAt: new Date().toISOString(),
    };
    db.reviews.unshift(review);
    awardXp({
      userId,
      sourceType: 'REVIEW',
      sourceId: review.id,
      amount: 40,
      description: 'Submitted verified guide review',
    });
    saveDb();
    res.status(201).json({ review });
  });

  // Live Migration & Community Sightings
  router.post('/sightings', rateLimit(15), (req, res) => {
    const schema = z.object({
      speciesId: z.string(),
      area: z.string().min(2).max(120),
      countryCode: z.enum(['KE', 'TZ', 'UG', 'RW', 'BI', 'SS']),
      lat: z.number().min(-15).max(15),
      lng: z.number().min(25).max(45),
      notes: z.string().min(3).max(400),
      herdCountEstimate: z.number().int().positive().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });

    const db = getDb();
    const user = db.users.find((u) => u.id === getActorId(req)) ?? db.users[0];
    const report = createSensitiveSighting({
      ...parsed.data,
      reporterId: user.id,
      reporterName: user.name,
      reporterType: user.role === 'GUIDE' ? 'GUIDE' : 'TRAVELER',
    });

    if (!report.isSensitiveSpecies) {
      broadcast('sighting:created', report);
    }

    res.status(201).json({
      sighting: report,
      sensitiveNotice: report.isSensitiveSpecies
        ? 'Anti-poaching protection active: exact coordinates blurred to 12km grid and delayed 48 hours publicly.'
        : undefined,
    });
  });

  router.post('/sightings/:id/upvote', (req, res) => {
    const db = getDb();
    const userId = getActorId(req);
    const s = db.sightings.find((x) => x.id === req.params.id);
    if (!s) return res.status(404).json({ error: 'Sighting not found' });
    if (!s.upvoterIds.includes(userId)) {
      s.upvoterIds.push(userId);
      s.upvotes++;
      s.confidenceScore = Math.min(99, s.confidenceScore + 2);
      saveDb();
      broadcast('sighting:upvoted', { id: s.id, upvotes: s.upvotes, confidenceScore: s.confidenceScore });
    }
    res.json({ sighting: s });
  });

  // Explorer Matchmaking Quiz
  router.post('/quiz/submit', (req, res) => {
    const schema = z.object({
      answers: z.array(z.object({ questionId: z.string(), optionId: z.string() })).min(1),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Quiz answers required' });

    const db = getDb();
    const scores: Record<ArchetypeName, number> = {
      'Safari Explorer': 0,
      'Mountain Conqueror': 0,
      'Culture Hunter': 0,
      'Water Adventurer': 0,
      'Wildlife Photographer': 0,
    };

    for (const ans of parsed.data.answers) {
      const q = db.quizQuestions.find((x) => x.id === ans.questionId);
      const opt = q?.options.find((o) => o.id === ans.optionId);
      if (opt) {
        for (const [arch, w] of Object.entries(opt.weights)) {
          scores[arch as ArchetypeName] += w ?? 0;
        }
      }
    }

    const total = Object.values(scores).reduce((a, b) => a + b, 0) || 1;
    const breakdown = Object.fromEntries(
      Object.entries(scores).map(([k, v]) => [k, Math.round((v / total) * 100)])
    ) as Record<ArchetypeName, number>;

    const sorted = (Object.entries(breakdown) as [ArchetypeName, number][]).sort((a, b) => b[1] - a[1]);
    const primary = sorted[0][0];
    const secondary = sorted[1][0];

    const userId = getActorId(req);
    const user = db.users.find((u) => u.id === userId);
    if (user) {
      user.archetype = {
        primary,
        secondary,
        breakdown,
        completedAt: new Date().toISOString(),
      };
      awardXp({
        userId,
        sourceType: 'QUIZ',
        sourceId: uid('quiz'),
        amount: 100,
        description: `Completed Matchmaking Quiz: ${primary}`,
      });
    }
    saveDb();
    res.json({ primary, secondary, breakdown, user });
  });

  // Server-side AI Safari Assistant
  router.post('/assistant', rateLimit(12), async (req, res) => {
    const schema = z.object({
      prompt: z.string().min(3).max(600),
      currency: z.enum(['KES', 'TZS', 'UGX', 'RWF', 'USD']).default('USD'),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });

    const result = await runSafariAssistant({
      prompt: parsed.data.prompt,
      displayCurrency: parsed.data.currency,
    });
    res.json(result);
  });

  router.post('/itineraries/save', (req, res) => {
    const db = getDb();
    const userId = getActorId(req);
    const itinerary = { ...req.body, userId, savedAt: new Date().toISOString() };
    db.savedItineraries.unshift(itinerary);
    saveDb();
    res.status(201).json({ itinerary });
  });

  // Server-side AI Wildlife Identifier
  router.post('/identify', rateLimit(15), async (req, res) => {
    const schema = z.object({
      imageBase64: z.string().max(4_500_000).optional(),
      mimeType: z.string().optional(),
      presetHint: z.string().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid upload payload' });

    const result = await runWildlifeIdentifier(parsed.data);
    res.json(result);
  });

  router.post('/lifelist', (req, res) => {
    const schema = z.object({ speciesName: z.string() });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'speciesName required' });

    const db = getDb();
    const user = db.users.find((u) => u.id === getActorId(req));
    if (!user) return res.status(404).json({ error: 'User not found' });

    const sp = db.species.find(
      (s) => s.commonName.toLowerCase() === parsed.data.speciesName.toLowerCase()
    ) ?? db.species[0];

    if (!user.lifeListSpeciesIds.includes(sp.id)) {
      user.lifeListSpeciesIds.push(sp.id);
      db.lifeListEntries.push({
        id: uid('ll'),
        userId: user.id,
        speciesId: sp.id,
        addedAt: new Date().toISOString(),
      });
      saveDb();
    }
    res.json({ lifeListSpeciesIds: user.lifeListSpeciesIds, species: sp });
  });

  // Offline SunCalc tracker
  router.get('/sun', (req, res) => {
    const lat = Number(req.query.lat ?? -1.4061);
    const lng = Number(req.query.lng ?? 35.0169);
    const dateStr = req.query.date as string | undefined;
    const date = dateStr ? new Date(dateStr) : new Date();
    res.json(computeSunTimes(lat, lng, date));
  });

  // Adventure Marketplace Checkout
  router.post('/orders', rateLimit(15), (req, res) => {
    const schema = z.object({
      items: z.array(z.object({ productId: z.string(), qty: z.number().int().min(1).max(20) })).min(1),
      shippingZone: z.string().min(2),
      paymentMethod: z.enum(['MPESA_DARAJA', 'CARD', 'MTN_MOMO', 'AIRTEL_MONEY']),
      phoneNumber: z.string().optional(),
      idempotencyKey: z.string().min(4),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });

    const db = getDb();
    const userId = getActorId(req);
    const orderItems: { productId: string; title: string; qty: number; unitMinor: number }[] = [];
    let subtotalKes = 0;

    for (const item of parsed.data.items) {
      const prod = db.products.find((p) => p.id === item.productId);
      if (!prod) return res.status(404).json({ error: `Product ${item.productId} not found` });
      orderItems.push({
        productId: prod.id,
        title: prod.title,
        qty: item.qty,
        unitMinor: prod.priceMinor,
      });
      // Normalize shipping zone base in KES
      subtotalKes += prod.currency === 'KES' ? prod.priceMinor * item.qty : Math.round(prod.priceMinor * 0.05 * item.qty);
    }

    const shippingMinor = parsed.data.shippingZone === 'International Air' ? 350000 : 85000;
    const totalMinor = subtotalKes + shippingMinor;
    const orderId = uid('ord');

    const { payment, instructions } = initiatePayment({
      userId,
      orderId,
      method: parsed.data.paymentMethod,
      amountMinor: totalMinor,
      currency: 'KES',
      phoneNumber: parsed.data.phoneNumber,
      idempotencyKey: parsed.data.idempotencyKey,
    });

    const order = {
      id: orderId,
      userId,
      items: orderItems,
      shippingZone: parsed.data.shippingZone,
      shippingMinor,
      totalMinor,
      currency: 'KES' as Currency,
      status: 'PROCESSING' as const,
      paymentId: payment.id,
      createdAt: new Date().toISOString(),
    };
    db.orders.unshift(order);
    saveDb();
    res.status(201).json({ order, payment, instructions });
  });

  // Rewards Redemption
  router.post('/rewards/redeem', (req, res) => {
    const schema = z.object({ rewardId: z.string() });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'rewardId required' });

    const db = getDb();
    const userId = getActorId(req);
    const reward = db.rewards.find((r) => r.id === parsed.data.rewardId);
    const passport = db.passports.find((p) => p.userId === userId);
    if (!reward || !passport) return res.status(404).json({ error: 'Reward or passport not found' });

    const reqTier = LEVEL_THRESHOLDS.findIndex((l) => l.name === reward.requiredLevel);
    const userTier = LEVEL_THRESHOLDS.findIndex((l) => l.name === passport.level);
    if (userTier < reqTier) {
      return res.status(403).json({ error: `Requires ${reward.requiredLevel} level to unlock` });
    }
    if (passport.xp < reward.xpCost) {
      return res.status(400).json({ error: 'Insufficient XP balance' });
    }

    const coupon = {
      id: uid('cpn'),
      userId,
      rewardId: reward.id,
      code: `EQ-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      partnerApproved: true,
      expiresAt: new Date(Date.now() + 90 * 86_400_000).toISOString(),
      redeemedAt: new Date().toISOString(),
    };
    db.coupons.unshift(coupon);
    saveDb();
    res.status(201).json({ coupon, reward });
  });

  // Social Layer: Journals & Spotted Feed
  router.post('/social/posts', (req, res) => {
    const schema = z.object({
      type: z.enum(['JOURNAL', 'SPOTTED']),
      title: z.string().min(3).max(120),
      body: z.string().min(5).max(1000),
      countryCode: z.enum(['KE', 'TZ', 'UG', 'RW', 'BI', 'SS']),
      destinationName: z.string().min(2).max(100),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });

    const db = getDb();
    const user = db.users.find((u) => u.id === getActorId(req))!;
    const post = {
      id: uid('post'),
      userId: user.id,
      userName: user.name,
      userHandle: user.handle,
      ...parsed.data,
      likes: 1,
      likedBy: [user.id],
      comments: [],
      flagged: false,
      createdAt: new Date().toISOString(),
    };
    db.posts.unshift(post);
    saveDb();
    res.status(201).json({ post });
  });

  router.post('/social/posts/:id/like', (req, res) => {
    const db = getDb();
    const userId = getActorId(req);
    const post = db.posts.find((p) => p.id === req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (post.likedBy.includes(userId)) {
      post.likedBy = post.likedBy.filter((x) => x !== userId);
      post.likes = Math.max(0, post.likes - 1);
    } else {
      post.likedBy.push(userId);
      post.likes++;
    }
    saveDb();
    res.json({ post });
  });

  router.post('/social/posts/:id/comment', (req, res) => {
    const schema = z.object({ text: z.string().min(1).max(300) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Comment text required' });

    const db = getDb();
    const user = db.users.find((u) => u.id === getActorId(req))!;
    const post = db.posts.find((p) => p.id === req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    post.comments.push({
      id: uid('cmt'),
      userId: user.id,
      userName: user.name,
      text: parsed.data.text,
      createdAt: new Date().toISOString(),
    });
    saveDb();
    res.json({ post });
  });

  router.post('/social/posts/:id/flag', (req, res) => {
    const db = getDb();
    const post = db.posts.find((p) => p.id === req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    post.flagged = true;
    recordAudit(getActorId(req), 'POST_FLAGGED', 'SocialPost', post.id, 'Flagged for moderation');
    saveDb();
    res.json({ post });
  });

  // Guide & Vendor Portal Actions
  router.post('/guide/payouts', requireRole(['GUIDE', 'VENDOR', 'COMMUNITY_HOST', 'ADMIN']), (req, res) => {
    const schema = z.object({ amountMinor: z.number().int().positive(), currency: z.enum(['KES', 'TZS', 'UGX', 'RWF', 'USD']) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Valid amount required' });

    const db = getDb();
    const user = db.users.find((u) => u.id === getActorId(req))!;
    const payout = {
      id: uid('payout'),
      recipientId: user.id,
      recipientRole: user.role === 'VENDOR' ? ('VENDOR' as const) : ('GUIDE' as const),
      amountMinor: parsed.data.amountMinor,
      currency: parsed.data.currency,
      status: 'PENDING' as const,
      requestedAt: new Date().toISOString(),
    };
    db.payouts.unshift(payout);
    saveDb();
    res.status(201).json({ payout });
  });

  router.post('/vendor/products', requireRole(['VENDOR', 'ADMIN']), (req, res) => {
    const schema = z.object({
      title: z.string().min(3).max(100),
      category: z.enum(['Safari Gear', 'Handmade Crafts', 'Travel Packages', 'Photography Tours']),
      priceMinor: z.number().int().positive(),
      currency: z.enum(['KES', 'TZS', 'UGX', 'RWF', 'USD']),
      countryCode: z.enum(['KE', 'TZ', 'UG', 'RW', 'BI', 'SS']),
      madeInEastAfrica: z.boolean().default(true),
      description: z.string().min(5).max(500),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });

    const db = getDb();
    const user = db.users.find((u) => u.id === getActorId(req))!;
    const product = {
      id: uid('prod'),
      slug: parsed.data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      ...parsed.data,
      vendorId: user.id,
      vendorName: user.name,
      shippingZones: ['Kenya', 'Tanzania', 'Uganda', 'Rwanda'],
      stock: 20,
      rating: 5.0,
      imageUrl: '/src/assets/images/craft_beadwork_gear_1794842321460.jpg',
    };
    db.products.unshift(product);
    saveDb();
    res.status(201).json({ product });
  });

  // Admin Moderation & Verification
  router.post('/admin/sightings/:id/moderate', requireRole(['ADMIN']), (req, res) => {
    const schema = z.object({ status: z.enum(['APPROVED', 'FLAGGED']) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid status' });

    const db = getDb();
    const s = db.sightings.find((x) => x.id === req.params.id);
    if (!s) return res.status(404).json({ error: 'Sighting not found' });
    s.moderationStatus = parsed.data.status;
    recordAudit(getActorId(req), 'MODERATE_SIGHTING', 'SightingReport', s.id, `Set status ${parsed.data.status}`);
    saveDb();
    res.json({ sighting: s });
  });

  router.post('/admin/guides/:id/verify', requireRole(['ADMIN']), (req, res) => {
    const db = getDb();
    const g = db.guides.find((x) => x.id === req.params.id);
    if (!g) return res.status(404).json({ error: 'Guide not found' });
    g.certifications = g.certifications.map((c) => ({ ...c, verified: true }));
    g.adventureScore = Math.min(99, g.adventureScore + 1);
    recordAudit(getActorId(req), 'VERIFY_GUIDE', 'Guide', g.id, `Verified certifications for ${g.name}`);
    saveDb();
    res.json({ guide: g });
  });

  // Kenya DPA 2019 & GDPR Compliance: Export & Delete
  router.get('/privacy/export', (req, res) => {
    const db = getDb();
    const userId = getActorId(req);
    const user = db.users.find((u) => u.id === userId);
    const passport = db.passports.find((p) => p.userId === userId);
    const stamps = db.userStamps.filter((us) => us.userId === userId);
    const xpEvents = db.xpEvents.filter((x) => x.userId === userId);
    const bookings = db.bookings.filter((b) => b.userId === userId);
    res.json({
      exportedAt: new Date().toISOString(),
      compliance: 'Kenya Data Protection Act 2019 & GDPR Portable Export',
      user,
      passport,
      stamps,
      xpEvents,
      bookings,
    });
  });

  router.post('/privacy/delete', (req, res) => {
    const userId = getActorId(req);
    recordAudit(userId, 'ACCOUNT_DELETION_REQUESTED', 'User', userId, 'DPA 2019 erasure request logged');
    saveDb();
    res.json({
      scheduled: true,
      message: 'Your personal data export & erasure request has been logged per Kenya DPA 2019.',
    });
  });

  return router;
}
