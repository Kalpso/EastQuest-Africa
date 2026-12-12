export type Role = 'TRAVELER' | 'GUIDE' | 'VENDOR' | 'COMMUNITY_HOST' | 'ADMIN';
export type Currency = 'KES' | 'TZS' | 'UGX' | 'RWF' | 'USD';
export type Language = 'en' | 'sw' | 'fr';

export type StampRarity = 'Common' | 'Rare' | 'Epic' | 'Legendary';
export type VerificationMethod = 'GEOFENCE' | 'GUIDE_QR' | 'EXIF_PHOTO' | 'BOOKING';
export type LevelName = 'Explorer' | 'Pathfinder' | 'Adventurer' | 'Legend of East Africa';
export type ArchetypeName =
  | 'Safari Explorer'
  | 'Mountain Conqueror'
  | 'Culture Hunter'
  | 'Water Adventurer'
  | 'Wildlife Photographer';

export type PaymentMethod = 'MPESA_DARAJA' | 'CARD' | 'MTN_MOMO' | 'AIRTEL_MONEY';
export type PaymentStatus = 'PENDING' | 'CONFIRMED' | 'FAILED' | 'REFUNDED';
export type BookingStatus = 'DEPOSIT_PAID' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';

export interface Money {
  amountMinor: number; // Integer minor units (e.g., 100 = 1.00 KES/USD)
  currency: Currency;
}

export interface Country {
  code: 'KE' | 'TZ' | 'UG' | 'RW' | 'BI' | 'SS';
  name: string;
  currency: Currency;
  advisoryLevel: 'NORMAL' | 'CAUTION' | 'EXPERT_LED_ONLY';
  advisoryBanner: string;
  stampCount: number;
  highlight: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  handle: string;
  role: Role;
  country: string;
  avatarUrl: string;
  preferredCurrency: Currency;
  preferredLanguage: Language;
  liteMode: boolean;
  archetype?: {
    primary: ArchetypeName;
    secondary: ArchetypeName;
    breakdown: Record<ArchetypeName, number>;
    completedAt: string;
  };
  friends: string[];
  following: string[];
  savedDestinationIds: string[];
  savedItineraryIds: string[];
  lifeListSpeciesIds: string[];
  createdAt: string;
}

export interface Passport {
  id: string;
  userId: string;
  passportNumber: string;
  issuedAt: string;
  xp: number;
  level: LevelName;
  nextLevelXp: number | null;
  verifiedCountries: string[];
  stampsCount: number;
}

export interface Stamp {
  id: string;
  code: string;
  title: string;
  countryCode: Country['code'];
  category: 'Wildlife' | 'Peaks' | 'Culture' | 'Water' | 'Heritage' | 'Hidden Gem';
  rarity: StampRarity;
  xpValue: number;
  description: string;
  destinationId: string;
  lat: number;
  lng: number;
  radiusMeters: number;
  allowedMethods: VerificationMethod[];
  ethicsNote?: string;
}

export interface UserStamp {
  id: string;
  userId: string;
  stampId: string;
  method: VerificationMethod;
  verifiedAt: string;
  verificationMeta: string;
  flagged?: boolean;
}

export interface XpEvent {
  id: string;
  userId: string;
  sourceType: 'STAMP' | 'CHALLENGE' | 'SIGHTING' | 'QUIZ' | 'REVIEW' | 'BOOKING';
  sourceId: string;
  amount: number;
  description: string;
  createdAt: string;
}

export interface Destination {
  id: string;
  slug: string;
  name: string;
  countryCode: Country['code'];
  region: string;
  lat: number;
  lng: number;
  elevationMeters: number;
  category: 'Safari' | 'Peak' | 'Lake & Coast' | 'Forest & Primate' | 'Culture' | 'Extreme';
  bestSeasons: string[];
  summary: string;
  crowdLevel: 'Low' | 'Moderate' | 'High';
  offBeatenScore: number; // 1-100
  isHiddenGem: boolean;
  expertLedOnly?: boolean;
  photoBearingDeg: number;
  photoTip: string;
  ethicsRules: string[];
  averageDailyBudgetMinor: number;
  currency: Currency;
  imageUrl: string;
}

export interface ChallengeStep {
  id: string;
  order: number;
  title: string;
  destinationId: string;
  stampId: string;
  experienceId?: string;
}

export interface Challenge {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  badgeTitle: string;
  bonusXp: number;
  difficulty: 'Moderate' | 'Challenging' | 'Expedition';
  ethicsReminder?: string;
  steps: ChallengeStep[];
  completerIds: string[];
}

export interface Guide {
  id: string;
  slug: string;
  userId: string;
  name: string;
  countryCode: Country['code'];
  baseLocation: string;
  specialty: string;
  languages: string[];
  bio: string;
  certifications: { name: string; verified: boolean; issuer: string }[];
  adventureScore: number; // computed 0-100
  verifiedTripsCount: number;
  responseTimeMins: number;
  repeatBookingRate: number;
  rating: number;
  reviewCount: number;
  dailyRateMinor: number;
  currency: Currency;
  isGuideOfMonth?: boolean;
  expertLedSouthSudan?: boolean;
  availableDates: string[];
  avatarUrl: string;
  gallery: string[];
}

export interface Experience {
  id: string;
  slug: string;
  title: string;
  countryCode: Country['code'];
  destinationId: string;
  guideId: string;
  category: 'Safari' | 'Cultural' | 'Extreme' | 'Water' | 'Photography' | 'Mountain';
  durationDays: number;
  difficulty: 'Easy' | 'Moderate' | 'Hard' | 'Extreme';
  priceMinor: number;
  depositPercent: number;
  currency: Currency;
  summary: string;
  isCommunityHosted: boolean;
  communityBenefitPercent?: number;
  communityHostName?: string;
  whatWeShareStatement?: string;
  etiquetteRules?: string[];
  consentPhotographyRequired?: boolean;
  isExtreme?: boolean;
  minAge?: number;
  fitnessRequirement?: string;
  safetyCertifications?: string[];
  weatherDependent?: boolean;
  waiverRequired?: boolean;
  operatorSafetyRating?: number;
  expertLedOnly?: boolean;
  adminApproved?: boolean;
  ethicsRules: string[];
  imageUrl: string;
}

export interface SightingReport {
  id: string;
  speciesId: string;
  speciesName: string;
  category: 'Mammal' | 'Big Cat' | 'Primate' | 'Bird' | 'Migration Herd' | 'Sensitive';
  area: string;
  countryCode: Country['code'];
  lat: number;
  lng: number;
  publicLat: number;
  publicLng: number;
  isSensitiveSpecies: boolean;
  publicVisibleAt: string;
  reportedAt: string;
  reporterId: string;
  reporterName: string;
  reporterType: 'GUIDE' | 'TRAVELER' | 'RANGER';
  reporterReputation: number;
  confidenceScore: number; // 0-100
  notes: string;
  photoUrl?: string;
  upvotes: number;
  upvoterIds: string[];
  moderationStatus: 'APPROVED' | 'PENDING' | 'FLAGGED';
  herdCountEstimate?: number;
}

export interface Species {
  id: string;
  commonName: string;
  scientificName: string;
  swahiliName: string;
  conservationStatus: 'Least Concern' | 'Vulnerable' | 'Endangered' | 'Critically Endangered';
  isSensitive: boolean;
  habitat: string;
  regions: string[];
  funFact: string;
  ethicsDistanceMeters: number;
}

export interface Booking {
  id: string;
  userId: string;
  experienceId: string;
  guideId: string;
  startDate: string;
  guests: number;
  totalMinor: number;
  depositMinor: number;
  balanceMinor: number;
  platformCommissionMinor: number;
  currency: Currency;
  status: BookingStatus;
  waiverSigned: boolean;
  cancellationPolicy: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  reference: string;
  userId: string;
  bookingId?: string;
  orderId?: string;
  method: PaymentMethod;
  amountMinor: number;
  currency: Currency;
  status: PaymentStatus;
  phoneNumber?: string;
  providerMode: 'DEMO' | 'LIVE';
  idempotencyKey: string;
  createdAt: string;
  confirmedAt?: string;
}

export interface Payout {
  id: string;
  recipientId: string; // guideId or vendorId
  recipientRole: 'GUIDE' | 'VENDOR';
  amountMinor: number;
  currency: Currency;
  status: 'PENDING' | 'PAID';
  requestedAt: string;
}

export interface Review {
  id: string;
  bookingId: string;
  userId: string;
  userName: string;
  guideId: string;
  experienceId: string;
  rating: number;
  comment: string;
  verifiedBooking: boolean;
  createdAt: string;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  vendorId: string;
  vendorName: string;
  madeInEastAfrica: boolean;
  countryCode: Country['code'];
  category: 'Safari Gear' | 'Handmade Crafts' | 'Travel Packages' | 'Photography Tours';
  priceMinor: number;
  currency: Currency;
  shippingZones: string[];
  stock: number;
  rating: number;
  description: string;
  imageUrl: string;
}

export interface Order {
  id: string;
  userId: string;
  items: { productId: string; title: string; qty: number; unitMinor: number }[];
  shippingZone: string;
  shippingMinor: number;
  totalMinor: number;
  currency: Currency;
  status: 'PROCESSING' | 'SHIPPED' | 'DELIVERED';
  paymentId: string;
  createdAt: string;
}

export interface Reward {
  id: string;
  title: string;
  partner: string;
  requiredLevel: LevelName;
  xpCost: number;
  discountText: string;
  description: string;
}

export interface Coupon {
  id: string;
  userId: string;
  rewardId: string;
  code: string;
  partnerApproved: boolean;
  expiresAt: string;
  redeemedAt: string;
}

export interface SocialPost {
  id: string;
  userId: string;
  userName: string;
  userHandle: string;
  type: 'JOURNAL' | 'SPOTTED';
  title: string;
  body: string;
  countryCode: Country['code'];
  destinationName: string;
  imageUrl?: string;
  likes: number;
  likedBy: string[];
  comments: { id: string; userId: string; userName: string; text: string; createdAt: string }[];
  flagged: boolean;
  createdAt: string;
}

export interface QuizQuestion {
  id: string;
  order: number;
  prompt: string;
  options: {
    id: string;
    label: string;
    weights: Partial<Record<ArchetypeName, number>>;
  }[];
}

export interface StructuredItinerary {
  id: string;
  title: string;
  countryCode: Country['code'];
  days: number;
  travelers: number;
  feasibilityWarning?: string;
  budgetSummary: {
    currency: Currency;
    experiencesMinor: number;
    guideMinor: number;
    accommodationEstimateMinor: number;
    parkFeesEstimateMinor: number;
    totalMinor: number;
    withinBudget: boolean;
    requestedBudgetMinor?: number;
  };
  recommendedGuideId: string;
  recommendedGuideName: string;
  dayPlans: {
    day: number;
    title: string;
    destinationId: string;
    destinationName: string;
    lat: number;
    lng: number;
    experienceId?: string;
    experienceTitle?: string;
    accommodationOption: string;
    activitySummary: string;
    estimatedCostMinor: number;
  }[];
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  createdAt: string;
}
