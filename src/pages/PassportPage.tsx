import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  animate,
  useMotionValue,
  useTransform,
  useReducedMotion,
} from 'motion/react';
import {
  Award,
  MapPin,
  QrCode,
  Camera,
  Briefcase,
  CheckCircle2,
  Share2,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { computeLevelFromXp, LEVEL_THRESHOLDS } from '../shared/utils.ts';
import type { LevelName, Stamp, VerificationMethod } from '../shared/types.ts';

interface LevelUpMilestoneState {
  newLevel: LevelName;
  previousLevel: LevelName;
  totalXp: number;
  xpAwarded: number;
  perks: string[];
}

export const PassportPage: React.FC = () => {
  const { data, apiFetch, refresh, showToast, route, navigate } = useApp();
  const shouldReduceMotion = useReducedMotion();
  const [countryTab, setCountryTab] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'stamps' | 'ledger' | 'share'>(
    route === '/passport/stamps' ? 'stamps' : 'stamps'
  );
  const [verifyingStamp, setVerifyingStamp] = useState<Stamp | null>(null);
  const [verifyMethod, setVerifyMethod] = useState<VerificationMethod>('GEOFENCE');
  const [latInput, setLatInput] = useState<string>('');
  const [lngInput, setLngInput] = useState<string>('');
  const [qrInput, setQrInput] = useState<string>('');
  const [bookingInput, setBookingInput] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [justStampedId, setJustStampedId] = useState<string | null>(null);
  const [xpDeltaBadge, setXpDeltaBadge] = useState<number | null>(null);
  const [isMilestoneFlashing, setIsMilestoneFlashing] = useState(false);
  const [levelUpModal, setLevelUpModal] = useState<LevelUpMilestoneState | null>(null);

  const initialXp = data?.passport?.xp ?? 0;
  const initialLevelInfo = computeLevelFromXp(initialXp);

  const xpMotion = useMotionValue(initialXp);
  const barPercentMotion = useMotionValue(initialLevelInfo.progressPercent);
  const barWidth = useTransform(barPercentMotion, (val) => `${Math.max(0, Math.min(100, val))}%`);
  const formattedXp = useTransform(xpMotion, (val) => Math.round(val).toLocaleString());

  const sequenceCancelRef = useRef<(() => void) | null>(null);
  const trackedUserIdRef = useRef<string | null>(data?.currentUser.id ?? null);

  useEffect(() => {
    const currentUserId = data?.currentUser.id ?? null;
    const currentXp = data?.passport?.xp ?? 0;
    const currentLevelInfo = computeLevelFromXp(currentXp);

    if (currentUserId !== trackedUserIdRef.current) {
      sequenceCancelRef.current?.();
      trackedUserIdRef.current = currentUserId;
      xpMotion.set(currentXp);
      barPercentMotion.set(currentLevelInfo.progressPercent);
      setXpDeltaBadge(null);
      setIsMilestoneFlashing(false);
      setLevelUpModal(null);
      return;
    }

    if (!sequenceCancelRef.current && Math.round(xpMotion.get()) !== currentXp) {
      xpMotion.set(currentXp);
      barPercentMotion.set(currentLevelInfo.progressPercent);
    }
  }, [data?.currentUser.id, data?.passport?.xp, xpMotion, barPercentMotion]);

  useEffect(() => {
    return () => {
      sequenceCancelRef.current?.();
    };
  }, []);

  const runXpSequence = async (
    fromXp: number,
    toXp: number,
    xpAwarded: number,
    leveledUp: boolean,
    newLevel: LevelName
  ) => {
    sequenceCancelRef.current?.();
    let cancelled = false;
    const controls: Array<{ stop: () => void }> = [];
    const timers: number[] = [];

    sequenceCancelRef.current = () => {
      cancelled = true;
      controls.forEach((c) => c.stop());
      timers.forEach((t) => window.clearTimeout(t));
    };

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(resolve, ms);
        timers.push(id);
      });

    const fromInfo = computeLevelFromXp(fromXp);
    const toInfo = computeLevelFromXp(toXp);
    const crossedMilestone = leveledUp || fromInfo.level !== toInfo.level;

    setXpDeltaBadge(xpAwarded);

    if (shouldReduceMotion) {
      xpMotion.set(toXp);
      barPercentMotion.set(toInfo.progressPercent);
      if (crossedMilestone) {
        const tierObj = LEVEL_THRESHOLDS.find((t) => t.name === newLevel) ?? LEVEL_THRESHOLDS[1];
        setLevelUpModal({
          newLevel,
          previousLevel: fromInfo.level,
          totalXp: toXp,
          xpAwarded,
          perks: tierObj.perks,
        });
      }
      await wait(1800);
      if (!cancelled) setXpDeltaBadge(null);
      sequenceCancelRef.current = null;
      return;
    }

    if (crossedMilestone) {
      const milestoneXp = fromInfo.nextLevelXp ?? toXp;

      const xpStep1 = animate(xpMotion, milestoneXp, {
        duration: 0.65,
        ease: [0.16, 1, 0.3, 1],
      });
      const barStep1 = animate(barPercentMotion, 100, {
        duration: 0.65,
        ease: [0.16, 1, 0.3, 1],
      });
      controls.push(xpStep1, barStep1);
      await Promise.all([xpStep1.finished, barStep1.finished]);
      if (cancelled) return;

      setIsMilestoneFlashing(true);
      await wait(240);
      if (cancelled) return;
      setIsMilestoneFlashing(false);

      barPercentMotion.set(0);

      const xpStep2 = animate(xpMotion, toXp, {
        duration: 0.65,
        ease: [0.16, 1, 0.3, 1],
      });
      const barStep2 = animate(barPercentMotion, toInfo.progressPercent, {
        duration: 0.7,
        ease: [0.16, 1, 0.3, 1],
      });
      controls.push(xpStep2, barStep2);
      await Promise.all([xpStep2.finished, barStep2.finished]);
      if (cancelled) return;

      const tierObj = LEVEL_THRESHOLDS.find((t) => t.name === newLevel) ?? toInfo;
      setLevelUpModal({
        newLevel,
        previousLevel: fromInfo.level,
        totalXp: toXp,
        xpAwarded,
        perks: tierObj.perks,
      });
    } else {
      const xpAnim = animate(xpMotion, toXp, {
        duration: 0.85,
        ease: [0.16, 1, 0.3, 1],
      });
      const barAnim = animate(barPercentMotion, toInfo.progressPercent, {
        duration: 0.85,
        ease: [0.16, 1, 0.3, 1],
      });
      controls.push(xpAnim, barAnim);
      await Promise.all([xpAnim.finished, barAnim.finished]);
      if (cancelled) return;
    }

    await wait(1400);
    if (!cancelled) {
      setXpDeltaBadge(null);
      sequenceCancelRef.current = null;
    }
  };

  if (!data) return null;

  const passport = data.passport;
  const levelInfo = computeLevelFromXp(passport?.xp ?? 0);
  const earnedMap = new Map(data.userStamps.map((us) => [us.stampId, us]));
  const destMap = new Map(data.destinations.map((d) => [d.id, d]));

  const filteredStamps = data.stamps.filter(
    (s) => countryTab === 'ALL' || s.countryCode === countryTab
  );

  const openVerifyModal = (stamp: Stamp) => {
    setVerifyingStamp(stamp);
    setVerifyMethod(stamp.allowedMethods[0] || 'GEOFENCE');
    setLatInput(String(stamp.lat));
    setLngInput(String(stamp.lng));
    setQrInput('DEMO-GUIDE-VERIFIED');
    setBookingInput(data.bookings[0]?.id || '');
  };

  const handleUseBrowserGps = () => {
    if (!navigator.geolocation) {
      showToast('Browser geolocation unavailable; using site coordinates for preview.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatInput(pos.coords.latitude.toFixed(5));
        setLngInput(pos.coords.longitude.toFixed(5));
        showToast('Captured device GPS coordinates');
      },
      () => {
        showToast('Location permission declined; enter coordinates or use Guide QR.');
      }
    );
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyingStamp) return;
    const previousXp = passport?.xp ?? 0;
    setSubmitting(true);
    try {
      const payload: any = {
        stampId: verifyingStamp.id,
        method: verifyMethod,
      };
      if (verifyMethod === 'GEOFENCE') {
        payload.lat = Number(latInput);
        payload.lng = Number(lngInput);
      } else if (verifyMethod === 'GUIDE_QR') {
        payload.qrToken = qrInput.trim();
      } else if (verifyMethod === 'EXIF_PHOTO') {
        payload.exifLat = Number(latInput);
        payload.exifLng = Number(lngInput);
        payload.exifTimestamp = new Date().toISOString();
      } else if (verifyMethod === 'BOOKING') {
        payload.bookingId = bookingInput.trim() || undefined;
      }

      const res = await apiFetch('/api/stamps/verify', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setJustStampedId(verifyingStamp.id);
      setVerifyingStamp(null);
      await refresh();

      showToast(
        `Stamp verified (+${res.xpAwarded} XP)${
          res.completedChallenges?.length ? ` · Challenge completed: ${res.completedChallenges[0]}!` : ''
        }`
      );

      const nextXp = res.passport?.xp ?? previousXp + (res.xpAwarded || 0);
      void runXpSequence(
        previousXp,
        nextXp,
        res.xpAwarded || 0,
        Boolean(res.leveledUp),
        res.newLevel || computeLevelFromXp(nextXp).level
      );
    } catch (err: any) {
      showToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Clothbound Passport Cover & Profile Header */}
      <section className="rounded-2xl bg-[#1B4332] text-[#FAF8F3] p-6 sm:p-8 border border-[#D4A33A]/35 shadow-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7">
            <div className="font-stamp text-xs tracking-widest text-[#D4A33A]">
              EASTQUEST AFRICA · EXPEDITION PASSPORT · {passport?.passportNumber}
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl font-bold mt-2">
              {data.currentUser.name}
            </h1>
            <p className="text-sm text-[#FAF8F3]/80 mt-1">
              @{data.currentUser.handle} · {data.currentUser.country} ·{' '}
              {data.currentUser.archetype?.primary || 'Take quiz for archetype'}
            </p>

            {/* Trail-marker Level Progress */}
            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-stamp mb-2">
                <div className="flex items-center gap-2">
                  <span>RANK: {levelInfo.level}</span>
                  {levelInfo.nextLevelXp && (
                    <span className="text-[#FAF8F3]/65">
                      ({Math.max(0, levelInfo.nextLevelXp - (passport?.xp ?? 0))} XP to next milestone)
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 tabular-nums">
                  <AnimatePresence>
                    {xpDeltaBadge !== null && (
                      <motion.span
                        key={`delta-${xpDeltaBadge}-${passport?.xp}`}
                        initial={{ opacity: 0, y: 8, scale: 0.85 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.9 }}
                        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                        className="px-2 py-0.5 rounded bg-[#D4A33A] text-[#12261C] font-bold"
                      >
                        +{xpDeltaBadge} XP
                      </motion.span>
                    )}
                  </AnimatePresence>
                  <span>
                    <motion.span>{formattedXp}</motion.span> XP{' '}
                    {levelInfo.nextLevelXp ? `/ ${levelInfo.nextLevelXp.toLocaleString()} XP` : '(MAX TIER)'}
                  </span>
                </div>
              </div>
              <motion.div
                animate={
                  isMilestoneFlashing
                    ? { scaleY: [1, 1.35, 1], boxShadow: ['0 0 0 rgba(212,163,58,0)', '0 0 18px rgba(212,163,58,0.85)', '0 0 0 rgba(212,163,58,0)'] }
                    : { scaleY: 1 }
                }
                transition={{ duration: 0.25 }}
                className="relative h-3 rounded-full bg-black/30 overflow-hidden"
              >
                <motion.div
                  className="h-full bg-gradient-to-r from-[#D4A33A] via-[#E9C46A] to-[#D4A33A]"
                  style={{ width: barWidth }}
                />
              </motion.div>
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-stamp text-[#FAF8F3]/75">
                {LEVEL_THRESHOLDS.map((tier) => {
                  const isCurrent = levelInfo.level === tier.name;
                  return (
                    <motion.div
                      key={tier.name}
                      animate={isCurrent ? { scale: [1, 1.04, 1] } : undefined}
                      transition={{ duration: 0.35 }}
                      className={isCurrent ? 'text-[#D4A33A] font-semibold' : ''}
                    >
                      {tier.name} ({tier.minXp.toLocaleString()} XP)
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-3 gap-3 text-center">
            <div className="p-4 rounded-xl bg-black/25 border border-white/10">
              <span className="font-stamp text-2xl font-bold text-[#D4A33A] tabular-nums">
                {data.userStamps.length}
              </span>
              <span className="block text-xs text-[#FAF8F3]/75 mt-1">Verified Stamps</span>
            </div>
            <div className="p-4 rounded-xl bg-black/25 border border-white/10">
              <span className="font-stamp text-2xl font-bold tabular-nums">
                {passport?.verifiedCountries.length ?? 0}/6
              </span>
              <span className="block text-xs text-[#FAF8F3]/75 mt-1">Countries</span>
            </div>
            <div className="p-4 rounded-xl bg-black/25 border border-white/10">
              <span className="font-stamp text-2xl font-bold tabular-nums">
                {data.currentUser.lifeListSpeciesIds.length}
              </span>
              <span className="block text-xs text-[#FAF8F3]/75 mt-1">Life List</span>
            </div>
          </div>
        </div>
      </section>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#1E211B] border border-white/10">
          <button
            type="button"
            onClick={() => setViewMode('stamps')}
            className={`px-4 py-2 min-h-[40px] rounded-lg text-xs font-semibold cursor-pointer ${
              viewMode === 'stamps' ? 'bg-[#2A2E26] text-[#F3EFE4] shadow-sm' : 'text-[#B4B0A4]'
            }`}
          >
            Stamp Pages ({data.stamps.length})
          </button>
          <button
            type="button"
            onClick={() => setViewMode('ledger')}
            className={`px-4 py-2 min-h-[40px] rounded-lg text-xs font-semibold cursor-pointer ${
              viewMode === 'ledger' ? 'bg-[#2A2E26] text-[#F3EFE4] shadow-sm' : 'text-[#B4B0A4]'
            }`}
          >
            XP Audit Ledger ({data.xpEvents.length})
          </button>
          <button
            type="button"
            onClick={() => setViewMode('share')}
            className={`px-4 py-2 min-h-[40px] rounded-lg text-xs font-semibold cursor-pointer ${
              viewMode === 'share' ? 'bg-[#2A2E26] text-[#F3EFE4] shadow-sm' : 'text-[#B4B0A4]'
            }`}
          >
            Shareable Card
          </button>
        </div>

        {viewMode === 'stamps' && (
          <div className="flex flex-wrap gap-1.5">
            {['ALL', 'KE', 'TZ', 'UG', 'RW', 'BI', 'SS'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCountryTab(c)}
                className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-stamp border cursor-pointer ${
                  countryTab === c
                    ? 'bg-[#1B4332] text-white border-[#1B4332]'
                    : 'border-white/15 bg-[#1B1E18] hover:bg-[#1E211B]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Stamp Pages Grid */}
      {viewMode === 'stamps' && (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredStamps.map((stamp) => {
            const earned = earnedMap.get(stamp.id);
            const linkedDest = destMap.get(stamp.destinationId);
            const isFresh = justStampedId === stamp.id;
            return (
              <motion.div
                key={stamp.id}
                initial={isFresh ? { scale: 1.18, opacity: 0.4 } : false}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className={`paper-grain rounded-2xl overflow-hidden border flex flex-col justify-between ${
                  earned
                    ? 'border-[#D4A33A]'
                    : 'border-white/10 opacity-95'
                }`}
              >
                <div>
                  <div className="relative h-32 w-full">
                    <ResilientImage
                      src={linkedDest?.imageUrl}
                      alt={`${stamp.title} scenery`}
                      fallbackLabel={linkedDest?.name || stamp.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1D201A] via-[#1D201A]/35 to-transparent flex items-end justify-between px-4 pb-2.5 text-xs font-stamp text-[#FAF8F3]">
                      <span>{stamp.code} · {stamp.countryCode}</span>
                      <span className="text-[#D4A33A]">{stamp.rarity} · +{stamp.xpValue} XP</span>
                    </div>
                  </div>

                  <div className="p-5 pb-0">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="font-editorial text-xl font-semibold">{stamp.title}</h2>
                      {earned && (
                        <div className="w-12 h-12 rounded-full border-2 border-dashed border-[#D4A33A] flex flex-col items-center justify-center text-[9px] font-stamp font-bold text-[#D4A33A] rotate-[-8deg] shrink-0">
                          <CheckCircle2 className="w-4 h-4" />
                          STAMPED
                        </div>
                      )}
                    </div>

                    <p className="mt-2 text-sm text-[#B4B0A4]">
                      {stamp.description}
                    </p>
                    {stamp.ethicsNote && (
                      <p className="mt-2 text-xs text-[#E06D53] font-medium">
                        Ethics: {stamp.ethicsNote}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mx-5 mb-5 mt-5 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                  {earned ? (
                    <div className="text-xs font-stamp text-[#D4A33A]">
                      {earned.method} · {new Date(earned.verifiedAt).toLocaleDateString()}
                    </div>
                  ) : (
                    <>
                      <span className="text-xs text-[#B4B0A4]">
                        {stamp.allowedMethods.join(' / ')}
                      </span>
                      <button
                        type="button"
                        onClick={() => openVerifyModal(stamp)}
                        className="px-3.5 py-2 min-h-[40px] rounded-lg bg-[#1B4332] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Check In & Stamp
                      </button>
                    </>
                  )}
                </div>
              </motion.div>
            );
          })}
        </section>
      )}

      {/* Auditable XP Ledger */}
      {viewMode === 'ledger' && (
        <section className="rounded-2xl bg-[#1B1E18] border border-white/10 overflow-hidden">
          <div className="p-5 border-b border-white/10 flex items-center justify-between">
            <div>
              <h2 className="font-editorial text-xl font-bold">Server-Verified XP Ledger</h2>
              <p className="text-xs text-[#B4B0A4] mt-0.5">
                Every XP credit is minted server-side after anti-cheat verification.
              </p>
            </div>
            <ShieldCheck className="w-5 h-5 text-[#D4A33A]" />
          </div>
          <div className="divide-y divide-white/10">
            {data.xpEvents.map((ev) => (
              <div key={ev.id} className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm">
                <div>
                  <span className="font-medium block">{ev.description}</span>
                  <span className="text-xs font-stamp text-[#B4B0A4]">
                    {ev.sourceType} · {new Date(ev.createdAt).toLocaleString()}
                  </span>
                </div>
                <span className="font-stamp font-semibold text-[#D4A33A] tabular-nums shrink-0">
                  +{ev.amount} XP
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Shareable Passport OpenGraph Preview */}
      {viewMode === 'share' && (
        <section className="max-w-2xl mx-auto rounded-2xl bg-gradient-to-br from-[#1B4332] to-[#12261C] text-[#FAF8F3] p-8 border-2 border-[#D4A33A] shadow-xl">
          <div className="flex items-center justify-between">
            <span className="font-stamp text-xs text-[#D4A33A]">EASTQUEST AFRICA · PUBLIC PASSPORT</span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
                showToast('Copied shareable passport link');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-xs"
            >
              <Share2 className="w-3.5 h-3.5" /> Copy Share Link
            </button>
          </div>
          <h2 className="font-editorial text-3xl font-bold mt-4">{data.currentUser.name}</h2>
          <p className="font-stamp text-sm text-[#D4A33A] mt-1">
            {levelInfo.level} · {passport?.xp} XP · {passport?.stampsCount} Verified Stamps
          </p>
          <div className="mt-6 grid grid-cols-3 gap-4 border-t border-white/15 pt-5 text-xs font-stamp">
            <div>
              <span className="text-white/60 block">COUNTRIES</span>
              <span className="text-lg font-bold">{passport?.verifiedCountries.join(', ') || 'KE'}</span>
            </div>
            <div>
              <span className="text-white/60 block">ARCHETYPE</span>
              <span className="text-sm font-bold">{data.currentUser.archetype?.primary || 'Explorer'}</span>
            </div>
            <div>
              <span className="text-white/60 block">PASSPORT NO</span>
              <span className="text-sm font-bold">{passport?.passportNumber}</span>
            </div>
          </div>
        </section>
      )}

      {/* Anti-Cheat Stamp Verification Modal */}
      {verifyingStamp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#191B17] border border-white/15 p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-stamp text-xs text-[#D4A33A]">
                  ANTI-CHEAT VERIFICATION · +{verifyingStamp.xpValue} XP
                </span>
                <h3 className="font-editorial text-2xl font-bold mt-1">{verifyingStamp.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setVerifyingStamp(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleVerifySubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(['GEOFENCE', 'GUIDE_QR', 'EXIF_PHOTO', 'BOOKING'] as VerificationMethod[]).map((m) => {
                  const allowed = verifyingStamp.allowedMethods.includes(m);
                  const Icon = m === 'GEOFENCE' ? MapPin : m === 'GUIDE_QR' ? QrCode : m === 'EXIF_PHOTO' ? Camera : Briefcase;
                  return (
                    <button
                      key={m}
                      type="button"
                      disabled={!allowed}
                      onClick={() => setVerifyMethod(m)}
                      className={`p-2.5 rounded-xl border text-xs font-medium flex flex-col items-center gap-1 cursor-pointer disabled:opacity-35 ${
                        verifyMethod === m
                          ? 'bg-[#1B4332] text-white border-[#1B4332]'
                          : 'border-white/15'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{m === 'GEOFENCE' ? 'GPS' : m === 'GUIDE_QR' ? 'Guide QR' : m === 'EXIF_PHOTO' ? 'EXIF Photo' : 'Booking'}</span>
                    </button>
                  );
                })}
              </div>

              {(verifyMethod === 'GEOFENCE' || verifyMethod === 'EXIF_PHOTO') && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#B4B0A4]">
                      Site center: {verifyingStamp.lat}, {verifyingStamp.lng} (±{verifyingStamp.radiusMeters}m)
                    </span>
                    <button
                      type="button"
                      onClick={handleUseBrowserGps}
                      className="text-[#D4A33A] font-semibold underline cursor-pointer"
                    >
                      Use My GPS
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs mb-1">Latitude</label>
                      <input
                        type="number"
                        step="any"
                        required
                        value={latInput}
                        onChange={(e) => setLatInput(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-white/20 bg-[#1E211B] font-stamp text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs mb-1">Longitude</label>
                      <input
                        type="number"
                        step="any"
                        required
                        value={lngInput}
                        onChange={(e) => setLngInput(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-white/20 bg-[#1E211B] font-stamp text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {verifyMethod === 'GUIDE_QR' && (
                <div>
                  <label className="block text-xs mb-1">Guide-Issued Signed QR Code</label>
                  <input
                    type="text"
                    required
                    value={qrInput}
                    onChange={(e) => setQrInput(e.target.value)}
                    placeholder="Paste EQQR|... or DEMO-GUIDE-VERIFIED"
                    className="w-full px-3 py-2 rounded-lg border border-white/20 bg-[#1E211B] font-stamp text-xs"
                  />
                  <p className="text-[11px] text-[#B4B0A4] mt-1">
                    Guides generate cryptographic tokens in the Guide Portal (`/guide/dashboard`).
                  </p>
                </div>
              )}

              {verifyMethod === 'BOOKING' && (
                <div>
                  <label className="block text-xs mb-1">EastQuest Booking Reference</label>
                  <input
                    type="text"
                    value={bookingInput}
                    onChange={(e) => setBookingInput(e.target.value)}
                    placeholder="e.g. book-101"
                    className="w-full px-3 py-2 rounded-lg border border-white/20 bg-[#1E211B] font-stamp text-xs"
                  />
                  {data.bookings.length === 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setVerifyingStamp(null);
                        navigate('/guides');
                      }}
                      className="mt-2 text-xs text-[#D4A33A] underline"
                    >
                      No bookings yet — browse Local Hero Guides
                    </button>
                  )}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setVerifyingStamp(null)}
                  className="px-4 py-2.5 rounded-lg border border-white/20 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-lg bg-[#1B4332] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Verifying...' : 'Verify & Mint Stamp'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sequenced Framer Motion Level Up Milestone Modal */}
      <AnimatePresence>
        {levelUpModal && (
          <motion.div
            key="passport-levelup-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="passport-levelup-title"
          >
            <motion.div
              key="passport-levelup-card"
              initial={{ opacity: 0, scale: 0.86, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 12 }}
              transition={{ type: 'spring', stiffness: 300, damping: 24 }}
              className="relative w-full max-w-md rounded-2xl paper-grain border-2 border-[#D4A33A] p-7 text-center shadow-2xl overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setLevelUpModal(null)}
                aria-label="Close Level Up modal"
                className="absolute top-3 right-3 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#C8C5BA] hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <motion.div
                initial={{ scale: 0.5, rotate: -18 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.1, type: 'spring', stiffness: 260, damping: 18 }}
                className="w-16 h-16 mx-auto rounded-full bg-[#1B4332] text-[#D4A33A] border-2 border-[#D4A33A] flex items-center justify-center mb-4 shadow-lg"
              >
                <Award className="w-8 h-8" />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18, duration: 0.3 }}
                className="inline-flex items-center gap-1.5 font-stamp text-xs tracking-widest text-[#D4A33A]"
              >
                <Sparkles className="w-3.5 h-3.5" />
                LEVEL UP · MILESTONE REACHED
              </motion.div>

              <motion.h2
                id="passport-levelup-title"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.24, duration: 0.35 }}
                className="font-editorial text-3xl font-bold mt-2 text-[#F3EFE4]"
              >
                Level Up: {levelUpModal.newLevel}
              </motion.h2>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.3 }}
                className="mt-2 font-stamp text-xs text-[#B4B0A4] tabular-nums"
              >
                {levelUpModal.previousLevel} → {levelUpModal.newLevel} · {levelUpModal.totalXp.toLocaleString()} XP (+{levelUpModal.xpAwarded} XP)
              </motion.p>

              <div className="mt-5 rounded-xl bg-black/25 border border-white/10 p-4 text-left">
                <div className="font-stamp text-[11px] uppercase tracking-wider text-[#D4A33A] mb-2">
                  Unlocked Milestone Perks
                </div>
                <ul className="space-y-2 text-xs text-[#E7E3D7]">
                  {levelUpModal.perks.map((perk, idx) => (
                    <motion.li
                      key={perk}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.36 + idx * 0.08, duration: 0.3 }}
                      className="flex items-start gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#D4A33A] shrink-0 mt-0.5" />
                      <span>{perk}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap gap-3 justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setLevelUpModal(null);
                    navigate('/rewards');
                  }}
                  className="px-5 py-2.5 min-h-[44px] rounded-lg bg-[#1B4332] text-white text-sm font-medium cursor-pointer"
                >
                  View Unlocked Perks
                </button>
                <button
                  type="button"
                  onClick={() => setLevelUpModal(null)}
                  className="px-5 py-2.5 min-h-[44px] rounded-lg border border-white/20 text-sm font-medium cursor-pointer"
                >
                  Continue
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
