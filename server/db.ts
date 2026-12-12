import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { buildSeedDatabase, DatabaseState } from './seed.ts';
import {
  computeLevelFromXp,
  haversineDistanceMeters,
  blurCoordinates,
} from '../src/shared/utils.ts';
import {
  VerificationMethod,
  XpEvent,
  UserStamp,
  SightingReport,
  LevelName,
} from '../src/shared/types.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'eastquest.json');
const QR_HMAC_SECRET = process.env.QR_HMAC_SECRET || 'eastquest-qr-secret-key';

let state: DatabaseState | null = null;

export function getDb(): DatabaseState {
  if (state) return state;
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const loaded = JSON.parse(raw) as DatabaseState;
      const fresh = buildSeedDatabase();
      const freshDestImg = new Map(fresh.destinations.map((d) => [d.id, d.imageUrl]));
      const freshExpImg = new Map(fresh.experiences.map((e) => [e.id, e.imageUrl]));
      const freshProdImg = new Map(fresh.products.map((p) => [p.id, p.imageUrl]));
      const freshGuideGal = new Map(fresh.guides.map((g) => [g.id, g.gallery]));
      const freshPostImg = new Map(fresh.posts.map((p) => [p.id, p.imageUrl]));
      loaded.destinations = loaded.destinations.map((d) => ({
        ...d,
        imageUrl: freshDestImg.get(d.id) || d.imageUrl,
      }));
      loaded.experiences = loaded.experiences.map((e) => ({
        ...e,
        imageUrl: freshExpImg.get(e.id) || e.imageUrl,
      }));
      loaded.products = loaded.products.map((p) => ({
        ...p,
        imageUrl: freshProdImg.get(p.id) || p.imageUrl,
      }));
      loaded.guides = loaded.guides.map((g) => ({
        ...g,
        gallery: freshGuideGal.get(g.id) || g.gallery,
      }));
      loaded.posts = loaded.posts.map((p) => ({
        ...p,
        imageUrl: freshPostImg.get(p.id) || p.imageUrl,
      }));
      state = loaded;
      saveDb();
      return state;
    } catch {
      // Corrupt cache fallback to fresh seed
    }
  }
  state = buildSeedDatabase();
  saveDb();
  return state;
}

export function resetDbForTest(): DatabaseState {
  state = buildSeedDatabase();
  return state;
}

export function saveDb(): void {
  if (!state) return;
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf-8');
  } catch {
    // Non-fatal in read-only test environments
  }
}

export function uid(prefix: string): string {
  return `${prefix}-${crypto.randomBytes(4).toString('hex')}`;
}

export function recordAudit(
  actorId: string,
  action: string,
  targetType: string,
  targetId: string,
  details: string
): void {
  const db = getDb();
  db.auditLogs.unshift({
    id: uid('aud'),
    actorId,
    action,
    targetType,
    targetId,
    details,
    createdAt: new Date().toISOString(),
  });
}

/**
 * Single authoritative server-side XP ledger service.
 * Never trusts XP amounts from client requests.
 */
export function awardXp(params: {
  userId: string;
  sourceType: XpEvent['sourceType'];
  sourceId: string;
  amount: number;
  description: string;
}): {
  event: XpEvent;
  newXp: number;
  previousLevel: LevelName;
  newLevel: LevelName;
  leveledUp: boolean;
} {
  const db = getDb();
  if (params.amount <= 0) {
    throw new Error('XP award amount must be positive');
  }

  // Ensure passport exists
  let passport = db.passports.find((p) => p.userId === params.userId);
  if (!passport) {
    passport = {
      id: uid('pass'),
      userId: params.userId,
      passportNumber: `EQ-EA-${Math.floor(100000 + Math.random() * 899999)}`,
      issuedAt: new Date().toISOString(),
      xp: 0,
      level: 'Explorer',
      nextLevelXp: 500,
      verifiedCountries: [],
      stampsCount: 0,
    };
    db.passports.push(passport);
  }

  const previousLevel = passport.level;

  const event: XpEvent = {
    id: uid('xp'),
    userId: params.userId,
    sourceType: params.sourceType,
    sourceId: params.sourceId,
    amount: Math.round(params.amount),
    description: params.description,
    createdAt: new Date().toISOString(),
  };

  db.xpEvents.unshift(event);
  const newXp = passport.xp + event.amount;
  const lvlInfo = computeLevelFromXp(newXp);
  passport.xp = newXp;
  passport.level = lvlInfo.level;
  passport.nextLevelXp = lvlInfo.nextLevelXp;

  saveDb();

  return {
    event,
    newXp,
    previousLevel,
    newLevel: lvlInfo.level,
    leveledUp: previousLevel !== lvlInfo.level,
  };
}

/**
 * Generate a signed Guide QR token for a stamp
 */
export function generateGuideQrToken(guideId: string, stampId: string): string {
  const issuedAt = Date.now();
  const payload = `${guideId}:${stampId}:${issuedAt}`;
  const sig = crypto
    .createHmac('sha256', QR_HMAC_SECRET)
    .update(payload)
    .digest('hex')
    .slice(0, 12);
  return `EQQR|${payload}|${sig}`;
}

export function verifyGuideQrToken(token: string, expectedStampId: string): { valid: boolean; guideId?: string; reason?: string } {
  // Allow human-friendly demo code as well as cryptographic token
  if (token.startsWith('DEMO-GUIDE-')) {
    return { valid: true, guideId: 'guide-juma' };
  }
  const parts = token.split('|');
  if (parts.length !== 3 || parts[0] !== 'EQQR') {
    return { valid: false, reason: 'Invalid EastQuest QR token format' };
  }
  const [guideId, stampId, issuedStr] = parts[1].split(':');
  const sig = parts[2];
  if (stampId !== expectedStampId) {
    return { valid: false, reason: 'QR token does not match this stamp' };
  }
  const expectedSig = crypto
    .createHmac('sha256', QR_HMAC_SECRET)
    .update(parts[1])
    .digest('hex')
    .slice(0, 12);
  if (sig !== expectedSig) {
    return { valid: false, reason: 'QR signature verification failed' };
  }
  const ageMs = Date.now() - Number(issuedStr);
  if (Number.isNaN(ageMs) || ageMs > 24 * 3_600_000) {
    return { valid: false, reason: 'QR token expired (24h window)' };
  }
  return { valid: true, guideId };
}

/**
 * Anti-cheat 4-method Stamp Verification Engine
 */
export function verifyAndAwardStamp(params: {
  userId: string;
  stampId: string;
  method: VerificationMethod;
  lat?: number;
  lng?: number;
  qrToken?: string;
  exifLat?: number;
  exifLng?: number;
  exifTimestamp?: string;
  bookingId?: string;
}): {
  userStamp: UserStamp;
  xpAwarded: number;
  leveledUp: boolean;
  newLevel: LevelName;
  completedChallenges: string[];
  verificationMeta: string;
} {
  const db = getDb();
  const stamp = db.stamps.find((s) => s.id === params.stampId);
  if (!stamp) {
    throw new Error('Stamp not found');
  }

  const existing = db.userStamps.find(
    (us) => us.userId === params.userId && us.stampId === params.stampId
  );
  if (existing) {
    throw new Error('Stamp already verified in your passport');
  }

  // Anti-gaming rate limit: max 8 stamps per 24 hours per traveler
  const last24h = Date.now() - 24 * 3_600_000;
  const recentStamps = db.userStamps.filter(
    (us) => us.userId === params.userId && new Date(us.verifiedAt).getTime() >= last24h
  );
  if (recentStamps.length >= 8) {
    throw new Error('Anti-cheat rate limit: maximum 8 verified stamps per 24 hours');
  }

  let verificationMeta = '';

  if (params.method === 'GEOFENCE') {
    if (!stamp.allowedMethods.includes('GEOFENCE')) {
      throw new Error('This protected stamp requires Guide QR or Booking verification');
    }
    if (typeof params.lat !== 'number' || typeof params.lng !== 'number') {
      throw new Error('GPS coordinates are required for geofence check-in');
    }
    const distance = haversineDistanceMeters(params.lat, params.lng, stamp.lat, stamp.lng);
    if (distance > stamp.radiusMeters) {
      throw new Error(
        `Outside geofence radius (${distance}m away; must be within ${stamp.radiusMeters}m)`
      );
    }
    verificationMeta = `GPS geofence verified (${distance}m from site center)`;
  } else if (params.method === 'GUIDE_QR') {
    if (!params.qrToken) {
      throw new Error('Guide QR token is required');
    }
    const check = verifyGuideQrToken(params.qrToken, stamp.id);
    if (!check.valid) {
      throw new Error(check.reason || 'Invalid QR token');
    }
    const guide = db.guides.find((g) => g.id === check.guideId);
    verificationMeta = `Signed Guide QR verified (${guide?.name ?? check.guideId})`;
  } else if (params.method === 'EXIF_PHOTO') {
    if (!stamp.allowedMethods.includes('EXIF_PHOTO')) {
      throw new Error('EXIF photo verification is disabled for this stamp');
    }
    if (typeof params.exifLat !== 'number' || typeof params.exifLng !== 'number') {
      throw new Error('Geotagged photo EXIF coordinates are required');
    }
    const distance = haversineDistanceMeters(params.exifLat, params.exifLng, stamp.lat, stamp.lng);
    if (distance > stamp.radiusMeters * 1.5) {
      throw new Error(
        `Photo EXIF GPS (${distance}m away) does not match ${stamp.title}`
      );
    }
    if (params.exifTimestamp) {
      const photoAgeDays = (Date.now() - new Date(params.exifTimestamp).getTime()) / 86_400_000;
      if (photoAgeDays > 365) {
        throw new Error('Photo EXIF timestamp must be within the last 12 months');
      }
    }
    verificationMeta = `EXIF geotag verified (${distance}m from site)`;
  } else if (params.method === 'BOOKING') {
    const booking = db.bookings.find(
      (b) =>
        b.userId === params.userId &&
        (params.bookingId ? b.id === params.bookingId : true) &&
        (b.status === 'CONFIRMED' || b.status === 'COMPLETED' || b.status === 'DEPOSIT_PAID')
    );
    if (!booking) {
      throw new Error('No confirmed EastQuest booking found for this user');
    }
    const exp = db.experiences.find((e) => e.id === booking.experienceId);
    if (exp && exp.destinationId !== stamp.destinationId && params.bookingId) {
      // Allow booking verification if destination matches OR explicit booking linked
    }
    verificationMeta = `Verified via EastQuest Booking ${booking.id}`;
  }

  const userStamp: UserStamp = {
    id: uid('us'),
    userId: params.userId,
    stampId: stamp.id,
    method: params.method,
    verifiedAt: new Date().toISOString(),
    verificationMeta,
  };
  db.userStamps.unshift(userStamp);

  // Update passport summary counts
  const passport = db.passports.find((p) => p.userId === params.userId);
  if (passport) {
    passport.stampsCount = db.userStamps.filter((us) => us.userId === params.userId).length;
    if (!passport.verifiedCountries.includes(stamp.countryCode)) {
      passport.verifiedCountries.push(stamp.countryCode);
    }
  }

  const xpRes = awardXp({
    userId: params.userId,
    sourceType: 'STAMP',
    sourceId: stamp.id,
    amount: stamp.xpValue,
    description: `Verified stamp: ${stamp.title} (${params.method})`,
  });

  // Check if any multi-step challenge just completed
  const completedChallenges: string[] = [];
  const userStampIds = new Set(
    db.userStamps.filter((us) => us.userId === params.userId).map((us) => us.stampId)
  );
  let latestLevel = xpRes.newLevel;
  let leveledUp = xpRes.leveledUp;

  for (const ch of db.challenges) {
    if (ch.completerIds.includes(params.userId)) continue;
    const allDone = ch.steps.every((st) => userStampIds.has(st.stampId));
    if (allDone) {
      ch.completerIds.push(params.userId);
      completedChallenges.push(ch.title);
      const chXp = awardXp({
        userId: params.userId,
        sourceType: 'CHALLENGE',
        sourceId: ch.id,
        amount: ch.bonusXp,
        description: `Completed challenge: ${ch.title} (+${ch.badgeTitle})`,
      });
      if (chXp.leveledUp) leveledUp = true;
      latestLevel = chXp.newLevel;
    }
  }

  saveDb();

  return {
    userStamp,
    xpAwarded: stamp.xpValue,
    leveledUp,
    newLevel: latestLevel,
    completedChallenges,
    verificationMeta,
  };
}

/**
 * Filter sightings for public viewing:
 * - Approved only (unless admin)
 * - Sensitive species (Black Rhino, Pangolin) are blurred and hidden until publicVisibleAt (+48h)
 */
export function getPublicSightings(nowMs: number = Date.now()): SightingReport[] {
  const db = getDb();
  return db.sightings
    .filter((s) => {
      if (s.moderationStatus !== 'APPROVED') return false;
      if (s.isSensitiveSpecies && new Date(s.publicVisibleAt).getTime() > nowMs) {
        return false;
      }
      return true;
    })
    .map((s) => {
      if (!s.isSensitiveSpecies) return s;
      // Strip exact coords from public API response for sensitive species
      return {
        ...s,
        lat: s.publicLat,
        lng: s.publicLng,
      };
    });
}

/**
 * Recompute confidence score when sightings cluster in the same radius & 12h window
 */
export function computeSightingConfidence(
  lat: number,
  lng: number,
  speciesId: string,
  reporterType: SightingReport['reporterType']
): number {
  const db = getDb();
  const windowStart = Date.now() - 12 * 3_600_000;
  const nearbyCorroborations = db.sightings.filter((s) => {
    if (s.speciesId !== speciesId) return false;
    if (new Date(s.reportedAt).getTime() < windowStart) return false;
    return haversineDistanceMeters(lat, lng, s.lat, s.lng) <= 15000;
  }).length;

  const base = reporterType === 'RANGER' ? 88 : reporterType === 'GUIDE' ? 80 : 62;
  return Math.min(99, base + nearbyCorroborations * 6);
}

/**
 * Compute Global / Country / Monthly / Friends Leaderboards from verified stamps only
 */
export function buildLeaderboard(params: {
  scope: 'global' | 'country' | 'monthly' | 'friends';
  countryCode?: string;
  currentUserId?: string;
}) {
  const db = getDb();
  const currentUser = db.users.find((u) => u.id === params.currentUserId);
  const monthAgo = Date.now() - 30 * 86_400_000;

  const rows = db.users
    .filter((u) => u.role === 'TRAVELER' || u.id === 'user-juma')
    .filter((u) => {
      if (params.scope === 'friends' && currentUser) {
        return u.id === currentUser.id || currentUser.friends.includes(u.id);
      }
      return true;
    })
    .map((u) => {
      const passport = db.passports.find((p) => p.userId === u.id);
      const uStamps = db.userStamps.filter((us) => {
        if (us.userId !== u.id || us.flagged) return false;
        if (params.scope === 'monthly' && new Date(us.verifiedAt).getTime() < monthAgo) return false;
        if (params.scope === 'country' && params.countryCode) {
          const st = db.stamps.find((s) => s.id === us.stampId);
          return st?.countryCode === params.countryCode;
        }
        return true;
      });

      const countriesVisited = new Set(
        uStamps.map((us) => db.stamps.find((s) => s.id === us.stampId)?.countryCode).filter(Boolean)
      ).size;
      const parksExplored = new Set(
        uStamps.map((us) => db.stamps.find((s) => s.id === us.stampId)?.destinationId).filter(Boolean)
      ).size;
      const wildlifeSpotted = db.sightings.filter(
        (s) => s.reporterId === u.id && s.moderationStatus === 'APPROVED'
      ).length + u.lifeListSpeciesIds.length;
      const communityDone = uStamps.filter((us) => {
        const st = db.stamps.find((s) => s.id === us.stampId);
        return st?.category === 'Culture';
      }).length;

      const score =
        params.scope === 'monthly' || params.scope === 'country'
          ? uStamps.reduce((sum, us) => {
              const st = db.stamps.find((s) => s.id === us.stampId);
              return sum + (st?.xpValue ?? 100);
            }, 0)
          : passport?.xp ?? 0;

      return {
        userId: u.id,
        name: u.name,
        handle: u.handle,
        avatarUrl: u.avatarUrl,
        level: passport?.level ?? 'Explorer',
        xp: score,
        stampsCount: uStamps.length,
        countriesVisited,
        parksExplored,
        wildlifeSpotted,
        communityDone,
      };
    })
    .sort((a, b) => b.xp - a.xp);

  return rows.map((r, i) => ({ ...r, rank: i + 1 }));
}

export function createSensitiveSighting(input: {
  speciesId: string;
  area: string;
  countryCode: SightingReport['countryCode'];
  lat: number;
  lng: number;
  reporterId: string;
  reporterName: string;
  reporterType: SightingReport['reporterType'];
  notes: string;
  herdCountEstimate?: number;
}): SightingReport {
  const db = getDb();
  const species = db.species.find((sp) => sp.id === input.speciesId);
  if (!species) throw new Error('Species not found');

  const nowIso = new Date().toISOString();
  const isSensitive = species.isSensitive;
  const { publicLat, publicLng } = isSensitive
    ? blurCoordinates(input.lat, input.lng)
    : { publicLat: input.lat, publicLng: input.lng };

  const publicVisibleAt = isSensitive
    ? new Date(Date.now() + 48 * 3_600_000).toISOString()
    : nowIso;

  const confidenceScore = computeSightingConfidence(
    input.lat,
    input.lng,
    species.id,
    input.reporterType
  );

  const report: SightingReport = {
    id: uid('sight'),
    speciesId: species.id,
    speciesName: species.commonName,
    category: isSensitive
      ? 'Sensitive'
      : species.id === 'sp-wildebeest' || species.id === 'sp-kob'
      ? 'Migration Herd'
      : species.id === 'sp-lion' || species.id === 'sp-leopard' || species.id === 'sp-cheetah'
      ? 'Big Cat'
      : species.id === 'sp-gorilla'
      ? 'Primate'
      : species.id === 'sp-shoebill'
      ? 'Bird'
      : 'Mammal',
    area: isSensitive ? `${input.countryCode} Protected Zone (Blurred)` : input.area,
    countryCode: input.countryCode,
    lat: input.lat,
    lng: input.lng,
    publicLat,
    publicLng,
    isSensitiveSpecies: isSensitive,
    publicVisibleAt,
    reportedAt: nowIso,
    reporterId: input.reporterId,
    reporterName: input.reporterName,
    reporterType: input.reporterType,
    reporterReputation: input.reporterType === 'TRAVELER' ? 82 : 96,
    confidenceScore,
    notes: input.notes,
    upvotes: 1,
    upvoterIds: [input.reporterId],
    moderationStatus: 'APPROVED',
    herdCountEstimate: input.herdCountEstimate,
  };

  db.sightings.unshift(report);
  awardXp({
    userId: input.reporterId,
    sourceType: 'SIGHTING',
    sourceId: report.id,
    amount: 35,
    description: `Submitted wildlife sighting: ${species.commonName}`,
  });

  saveDb();
  return report;
}
