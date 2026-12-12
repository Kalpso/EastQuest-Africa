import React, { useState } from 'react';
import { ShieldAlert, HeartHandshake, Zap, ArrowLeft, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { BookingDrawer } from './GuidesPage.tsx';
import { formatMoney } from '../shared/utils.ts';
import type { Experience } from '../shared/types.ts';

export const ExperiencesPage: React.FC<{
  mode?: 'all' | 'culture' | 'extreme';
  slug?: string;
}> = ({ mode = 'all', slug }) => {
  const { data, currency, navigate } = useApp();
  const [catFilter, setCatFilter] = useState<string>('ALL');
  const [bookingExp, setBookingExp] = useState<Experience | null>(null);

  if (!data) return null;

  if (slug) {
    const exp = data.experiences.find((e) => e.slug === slug) ?? data.experiences[0];
    const guide = data.guides.find((g) => g.id === exp.guideId) ?? data.guides[0];

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <button
          type="button"
          onClick={() => navigate('/experiences')}
          className="inline-flex items-center gap-1.5 text-xs font-medium hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Experiences
        </button>

        <div className="rounded-2xl bg-[#1B1E18] border border-white/10 overflow-hidden">
          <div className="relative h-64">
            <ResilientImage src={exp.imageUrl} alt={exp.title} className="w-full h-full object-cover" />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#1B1E18] via-transparent to-transparent"
              aria-hidden="true"
            />
          </div>
          <div className="p-6 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="font-stamp text-xs text-[#D4A33A]">
                  {exp.countryCode} · {exp.category} · {exp.durationDays} Day(s) · {exp.difficulty}
                </div>
                <h1 className="font-editorial text-3xl sm:text-4xl font-bold mt-1">{exp.title}</h1>
              </div>
              <div className="text-left sm:text-right">
                <div className="font-stamp text-2xl font-bold tabular-nums">
                  {formatMoney(exp.priceMinor, exp.currency, currency)}
                </div>
                <button
                  type="button"
                  onClick={() => setBookingExp(exp)}
                  className="mt-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#1B4332] text-white text-xs font-semibold cursor-pointer"
                >
                  Book ({exp.depositPercent}% Deposit)
                </button>
              </div>
            </div>

            <p className="text-sm text-[#B4B0A4] leading-relaxed">{exp.summary}</p>

            {exp.expertLedOnly && (
              <div className="p-4 rounded-xl bg-[#E06D53]/15 border border-[#E06D53] text-xs flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-[#E06D53] shrink-0 mt-0.5" />
                <div>
                  <strong>South Sudan Expert-Led Advisory:</strong> Strictly operated by admin-approved expedition guides with satellite comms and medical evacuation protocols.
                </div>
              </div>
            )}

            {exp.isCommunityHosted && exp.communityBenefitPercent && (
              <div className="p-5 rounded-xl bg-[#151713] border border-[#1B4332]/40 space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-[#D4A33A]">
                    <HeartHandshake className="w-4 h-4" /> Community-Hosted: {exp.communityHostName}
                  </span>
                  <span className="font-stamp">{exp.communityBenefitPercent}% Directly to Host Community</span>
                </div>
                <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full bg-[#D4A33A]" style={{ width: `${exp.communityBenefitPercent}%` }} />
                </div>
                {exp.whatWeShareStatement && (
                  <p className="text-xs text-[#B4B0A4]">
                    <strong>What We Share:</strong> {exp.whatWeShareStatement}
                  </p>
                )}
                {exp.etiquetteRules && (
                  <p className="text-xs text-[#B4B0A4]">
                    <strong>Cultural Etiquette & Consent:</strong> {exp.etiquetteRules.join(' · ')}
                  </p>
                )}
              </div>
            )}

            {exp.isExtreme && (
              <div className="p-5 rounded-xl bg-[#232018] border border-white/15 space-y-2 text-xs">
                <div className="font-semibold inline-flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-[#E06D53]" /> Extreme Adventure Safety & Waiver Requirements
                </div>
                <div><strong>Min Age:</strong> {exp.minAge || 16}+ · <strong>Fitness:</strong> {exp.fitnessRequirement}</div>
                <div><strong>Safety Certs:</strong> {exp.safetyCertifications?.join(' · ')} · <strong>Operator Rating:</strong> {exp.operatorSafetyRating}/5</div>
                <div><strong>Weather Dependent:</strong> {exp.weatherDependent ? 'Yes (full reschedule/refund if unsafe)' : 'Operates year-round'} · <strong>E-Waiver:</strong> Required at booking</div>
              </div>
            )}

            <div className="p-4 rounded-xl border border-white/10 text-xs flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#D4A33A] shrink-0 mt-0.5" />
              <span><strong>Wildlife & Conservation Ethics:</strong> {exp.ethicsRules.join(' · ')}</span>
            </div>
          </div>
        </div>

        {bookingExp && (
          <BookingDrawer
            experience={bookingExp}
            guide={guide}
            onClose={() => setBookingExp(null)}
          />
        )}
      </div>
    );
  }

  const list = data.experiences.filter((e) => {
    if (mode === 'culture') return e.isCommunityHosted || e.category === 'Cultural';
    if (mode === 'extreme') return e.isExtreme || e.category === 'Extreme' || e.category === 'Mountain';
    if (catFilter !== 'ALL') return e.category === catFilter;
    return true;
  });

  const heading =
    mode === 'culture'
      ? 'Cultural & Community Hosts'
      : mode === 'extreme'
      ? 'Extreme Adventure & High Peaks'
      : '30 Verified EastQuest Experiences';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-stamp text-xs text-[#8C6B23] dark:text-[#D4A33A]">
            {mode === 'culture'
              ? 'TRANSPARENT COMMUNITY BENEFIT METER'
              : mode === 'extreme'
              ? 'WAIVER, CERTIFICATIONS & SAFETY RATINGS'
              : 'SAFARI · CULTURAL · EXTREME · MOUNTAIN'}
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold mt-1">{heading}</h1>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {mode === 'all' &&
            ['ALL', 'Safari', 'Cultural', 'Extreme', 'Mountain', 'Water', 'Photography'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                  catFilter === cat
                    ? 'bg-[#1B4332] text-white border-[#1B4332]'
                    : 'border-white/15 bg-[#1B1E18] text-[#F3EFE4]'
                }`}
              >
                {cat}
              </button>
            ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {list.map((exp) => (
          <div
            key={exp.id}
            onClick={() => navigate(`/experiences/${exp.slug}`)}
            className="rounded-2xl bg-[#1B1E18] border border-white/10 overflow-hidden cursor-pointer hover:border-[#D4A33A]/60 transition-colors flex flex-col justify-between"
          >
            <div>
              <div className="relative h-44">
                <ResilientImage src={exp.imageUrl} alt={exp.title} className="w-full h-full object-cover" />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#1B1E18] via-transparent to-transparent"
                  aria-hidden="true"
                />
              </div>
              <div className="p-5">
                <div className="text-xs text-[#B4B0A4]">
                  <span>{exp.countryCode}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{exp.category}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{exp.durationDays}d</span>
                  <span aria-hidden="true"> · </span>
                  <span>{exp.difficulty}</span>
                </div>
                <h2 className="font-editorial text-xl font-bold mt-1">{exp.title}</h2>
                <p className="text-xs text-[#B4B0A4] mt-2 line-clamp-2">{exp.summary}</p>

                {exp.isCommunityHosted && exp.communityBenefitPercent && (
                  <div className="mt-3">
                    <div className="flex justify-between text-[11px] font-stamp text-[#D4A33A]">
                      <span>Community Benefit</span>
                      <span>{exp.communityBenefitPercent}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 mt-1">
                      <div className="h-full bg-[#D4A33A] rounded-full" style={{ width: `${exp.communityBenefitPercent}%` }} />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-white/10 flex items-center justify-between text-xs font-stamp">
              <span>{exp.expertLedOnly ? 'Expert-Led Only' : `${exp.depositPercent}% Deposit`}</span>
              <span className="font-semibold">{formatMoney(exp.priceMinor, exp.currency, currency)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
