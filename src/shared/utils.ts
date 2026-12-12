import * as SunCalc from 'suncalc';
import type { Currency, Language, LevelName } from './types.ts';

// Exchange rates relative to 1 USD (minor units scaling handled per currency)
// All stored amounts are minor units (100 minor = 1 major unit for all 5 currencies for clean integer math).
export const FX_PER_USD: Record<Currency, number> = {
  USD: 1,
  KES: 129,
  TZS: 2680,
  UGX: 3720,
  RWF: 1360,
};

export function convertMinorAmount(amountMinor: number, from: Currency, to: Currency): number {
  if (from === to) return Math.round(amountMinor);
  const usdMinor = amountMinor / FX_PER_USD[from];
  return Math.round(usdMinor * FX_PER_USD[to]);
}

export function formatMoney(amountMinor: number, fromCurrency: Currency, displayCurrency: Currency = fromCurrency): string {
  const convertedMinor = convertMinorAmount(amountMinor, fromCurrency, displayCurrency);
  const major = convertedMinor / 100;
  const fractionDigits = displayCurrency === 'USD' ? 2 : 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: displayCurrency,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(major);
}

export const LEVEL_THRESHOLDS: { name: LevelName; minXp: number; perks: string[] }[] = [
  {
    name: 'Explorer',
    minXp: 0,
    perks: ['Digital EastQuest Passport', 'Access to 40+ Hidden Gems', 'Wildlife Sighting Reports'],
  },
  {
    name: 'Pathfinder',
    minXp: 500,
    perks: ['5% Off Local Hero Guides', 'Priority Golden-Hour Alerts', 'Pathfinder Brass Emblem'],
  },
  {
    name: 'Adventurer',
    minXp: 2000,
    perks: ['10% Off Extreme & Cultural Quests', 'Custom Shareable OG Passport', 'Early Migration Zone Briefs'],
  },
  {
    name: 'Legend of East Africa',
    minXp: 6000,
    perks: ['15% Partner Lodge & Gear Discounts', 'Complimentary Conservation Entry Voucher', 'Verified Legend Status'],
  },
];

export function computeLevelFromXp(xp: number): {
  level: LevelName;
  currentMinXp: number;
  nextLevelXp: number | null;
  progressPercent: number;
  perks: string[];
} {
  let current = LEVEL_THRESHOLDS[0];
  let next: (typeof LEVEL_THRESHOLDS)[number] | null = LEVEL_THRESHOLDS[1];

  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (xp >= LEVEL_THRESHOLDS[i].minXp) {
      current = LEVEL_THRESHOLDS[i];
      next = LEVEL_THRESHOLDS[i + 1] ?? null;
    }
  }

  if (!next) {
    return {
      level: current.name,
      currentMinXp: current.minXp,
      nextLevelXp: null,
      progressPercent: 100,
      perks: current.perks,
    };
  }

  const span = next.minXp - current.minXp;
  const earnedInTier = Math.max(0, xp - current.minXp);
  const progressPercent = Math.min(100, Math.round((earnedInTier / span) * 100));

  return {
    level: current.name,
    currentMinXp: current.minXp,
    nextLevelXp: next.minXp,
    progressPercent,
    perks: current.perks,
  };
}

/**
 * Haversine distance in meters (PostGIS ST_DistanceSphere equivalent)
 */
export function haversineDistanceMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/**
 * Blur sensitive coordinates (e.g. Black Rhino, Pangolin) to a ~12km grid cell
 */
export function blurCoordinates(lat: number, lng: number): { publicLat: number; publicLng: number } {
  const grid = 0.11; // ~12 km
  return {
    publicLat: Number((Math.round(lat / grid) * grid).toFixed(2)),
    publicLng: Number((Math.round(lng / grid) * grid).toFixed(2)),
  };
}

/**
 * SunCalc offline solar & golden hour calculation
 */
export function computeSunTimes(lat: number, lng: number, date: Date = new Date()) {
  const times = SunCalc.getTimes(date, lat, lng);
  const sunriseDate = times.sunrise ?? date;
  const sunsetDate = times.sunset ?? date;
  const sunrisePos = SunCalc.getPosition(sunriseDate, lat, lng);
  const sunsetPos = SunCalc.getPosition(sunsetDate, lat, lng);

  const toBearing = (rad: number) => Math.round(((rad * 180) / Math.PI + 180) % 360);

  return {
    sunrise: sunriseDate.toISOString(),
    sunset: sunsetDate.toISOString(),
    goldenHourMorningEnd: (times.goldenHourEnd ?? sunriseDate).toISOString(),
    goldenHourEveningStart: (times.goldenHour ?? sunsetDate).toISOString(),
    blueHourMorningStart: (times.dawn ?? sunriseDate).toISOString(),
    blueHourEveningEnd: (times.dusk ?? sunsetDate).toISOString(),
    solarNoon: times.solarNoon.toISOString(),
    sunriseBearingDeg: toBearing(sunrisePos.azimuth),
    sunsetBearingDeg: toBearing(sunsetPos.azimuth),
  };
}

export function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr${hrs > 1 ? 's' : ''} ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export const I18N: Record<Language, Record<string, string>> = {
  en: {
    brand: 'EastQuest Africa',
    tagline: 'Earn Your Adventure Across East Africa',
    navExplore: 'Explore',
    navPassport: 'Passport',
    navMigration: 'Migration',
    navGuides: 'Guides',
    navShop: 'Shop',
    ctaStart: 'Start Your Adventure',
    ctaQuiz: 'Take the Explorer Quiz',
    heroTitle: 'Explore East Africa Like Never Before.',
    heroSubtitle:
      'Track the Great Migration, conquer iconic peaks, discover hidden gems, earn adventure badges, and book unforgettable experiences with local guides from Kenya, Tanzania, Uganda, Rwanda, and beyond.',
  },
  sw: {
    brand: 'EastQuest Africa',
    tagline: 'Pata Safari Yako Afrika Mashariki',
    navExplore: 'Gundua',
    navPassport: 'Pasipoti',
    navMigration: 'Uhamiaji',
    navGuides: 'Waongozaji',
    navShop: 'Duka',
    ctaStart: 'Anza Safari Yako',
    ctaQuiz: 'Fanya Jaribio la Mgunduzi',
    heroTitle: 'Gundua Afrika Mashariki Kama Hujawahi Kuona.',
    heroSubtitle:
      'Fuatilia Uhamiaji Mkuu, panda vilele maarufu, gundua maeneo yaliyofichika, pata stempu za ushujaa, na uweke nafasi na waongozaji wa ndani kutoka Kenya, Tanzania, Uganda, Rwanda na kwingineko.',
  },
  fr: {
    brand: 'EastQuest Africa',
    tagline: 'Vivez Votre Aventure en Afrique de l’Est',
    navExplore: 'Explorer',
    navPassport: 'Passeport',
    navMigration: 'Migration',
    navGuides: 'Guides',
    navShop: 'Boutique',
    ctaStart: 'Commencer l’Aventure',
    ctaQuiz: 'Quiz Explorateur',
    heroTitle: 'Explorez l’Afrique de l’Est Comme Jamais.',
    heroSubtitle:
      'Suivez la Grande Migration, gravissez des sommets emblématiques, découvrez des joyaux cachés, gagnez des tampons vérifiés et réservez avec des guides locaux du Kenya, de Tanzanie, d’Ouganda, du Rwanda et au-delà.',
  },
};
