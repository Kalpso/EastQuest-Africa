import React, { useState } from 'react';
import { Award, CheckCircle2, ArrowRight, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { MapLibreView } from '../components/MapLibreView.tsx';
import { ResilientImage } from '../components/ResilientImage.tsx';

export const ChallengesPage: React.FC<{ slug?: string }> = ({ slug }) => {
  const { data, navigate, liteMode } = useApp();
  const [selectedSlug, setSelectedSlug] = useState<string>(slug || '');

  if (!data) return null;

  const active =
    data.challenges.find((c) => c.slug === (slug || selectedSlug)) ?? data.challenges[0];
  const earnedStampIds = new Set(data.userStamps.map((us) => us.stampId));
  const destMap = new Map(data.destinations.map((d) => [d.id, d]));

  const routeCoords: [number, number][] = active.steps
    .map((st) => destMap.get(st.destinationId))
    .filter(Boolean)
    .map((d) => [d!.lng, d!.lat]);

  const activeLeadDest = destMap.get(active.steps[0]?.destinationId || '');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <span className="font-stamp text-xs text-[#D4A33A]">
          MULTI-STEP BUCKET-LIST QUESTS
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold mt-1">
          EastQuest Challenges
        </h1>
        <p className="text-sm text-[#B4B0A4] mt-1 max-w-2xl">
          Complete all verified stops in a quest to earn rare digital badges, bonus XP, and leaderboard prestige.
        </p>
      </div>

      {/* Challenge Selector Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.challenges.map((ch) => {
          const doneCount = ch.steps.filter((s) => earnedStampIds.has(s.stampId)).length;
          const pct = Math.round((doneCount / ch.steps.length) * 100);
          const isSelected = active.id === ch.id;
          const leadDest = destMap.get(ch.steps[0]?.destinationId || '');
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => {
                setSelectedSlug(ch.slug);
                navigate(`/challenges/${ch.slug}`);
              }}
              className={`text-left rounded-2xl border overflow-hidden transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#1B4332] text-[#FAF8F3] border-[#D4A33A]'
                  : 'bg-[#1B1E18] border-white/10 hover:border-[#D4A33A]/60'
              }`}
            >
              <div className="relative h-28 w-full">
                <ResilientImage
                  src={leadDest?.imageUrl}
                  alt={`${ch.title} scenery`}
                  fallbackLabel={ch.title}
                  className="w-full h-full object-cover"
                />
                <div
                  className={`absolute inset-0 bg-gradient-to-t ${
                    isSelected ? 'from-[#1B4332]' : 'from-[#1B1E18]'
                  } via-black/35 to-transparent flex items-end px-5 pb-2`}
                >
                  <span className="text-xs font-stamp text-[#D4A33A]">
                    {ch.difficulty} · +{ch.bonusXp} BONUS XP · {doneCount}/{ch.steps.length} STEPS
                  </span>
                </div>
              </div>
              <div className="p-5 pt-2">
                <h2 className="font-editorial text-xl font-bold">{ch.title}</h2>
                <p className={`text-xs mt-1.5 ${isSelected ? 'text-white/80' : 'text-[#B4B0A4]'}`}>
                  {ch.subtitle}
                </p>
                <div className="mt-4 h-2 rounded-full bg-black/30 overflow-hidden">
                  <div className="h-full bg-[#D4A33A]" style={{ width: `${pct}%` }} />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Challenge Route Map & Step Breakdown */}
      <section className="rounded-2xl bg-[#1B1E18] border border-white/10 overflow-hidden">
        <div className="relative h-44 w-full">
          <ResilientImage
            src={activeLeadDest?.imageUrl}
            alt={`${active.title} landscape scenery`}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1B1E18] via-[#1B1E18]/50 to-transparent flex flex-col justify-end p-6">
            <div className="flex items-center gap-2 text-xs font-stamp text-[#D4A33A]">
              <Award className="w-4 h-4" />
              <span>BADGE: {active.badgeTitle}</span>
              <span aria-hidden="true">·</span>
              <span>{active.completerIds.length} FINISHERS</span>
            </div>
            <h2 className="font-editorial text-3xl font-bold mt-1">{active.title}</h2>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-sm text-[#B4B0A4]">{active.description}</p>
            {active.ethicsReminder && (
              <div className="p-3.5 rounded-xl bg-[#232018] text-xs flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#D4A33A] shrink-0 mt-0.5" />
                <span>{active.ethicsReminder}</span>
              </div>
            )}

            <div className="divide-y divide-white/10 pt-2">
              {active.steps.map((step) => {
                const done = earnedStampIds.has(step.stampId);
                const stepDest = destMap.get(step.destinationId);
                const exp = step.experienceId
                  ? data.experiences.find((e) => e.id === step.experienceId)
                  : undefined;
                return (
                  <div key={step.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <ResilientImage
                        src={stepDest?.imageUrl}
                        alt={step.title}
                        className="w-12 h-12 rounded-lg object-cover border border-white/15 shrink-0"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-stamp px-1.5 py-0.5 rounded ${
                              done ? 'bg-[#1B4332] text-[#D4A33A]' : 'bg-[#2A2E26] text-[#B4B0A4]'
                            }`}
                          >
                            {done ? 'VERIFIED' : `STOP ${step.order}`}
                          </span>
                          <p className="font-semibold text-sm">{step.title}</p>
                        </div>
                        <p className="text-xs text-[#B4B0A4] mt-0.5">
                          {done ? 'Verified in Passport' : exp ? `Experience: ${exp.title}` : 'Check in on-site'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {!done && (
                        <button
                          type="button"
                          onClick={() => navigate('/passport')}
                          className="px-3 py-1.5 rounded-lg border border-white/20 text-xs font-medium cursor-pointer"
                        >
                          Stamp
                        </button>
                      )}
                      {exp && (
                        <button
                          type="button"
                          onClick={() => navigate(`/experiences/${exp.slug}`)}
                          className="px-3 py-1.5 rounded-lg bg-[#1B4332] text-white text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                        >
                          Book <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-6">
            <MapLibreView
              liteMode={liteMode}
              heightClass="h-[420px]"
              routeCoordinates={routeCoords}
              center={routeCoords[0] || [35.5, -0.5]}
              zoom={5.5}
              markers={active.steps
                .map((s) => {
                  const d = destMap.get(s.destinationId);
                  if (!d) return null;
                  const done = earnedStampIds.has(s.stampId);
                  return {
                    id: d.id,
                    lat: d.lat,
                    lng: d.lng,
                    title: `${s.order}. ${s.title}`,
                    subtitle: done ? 'Completed' : 'Pending verification',
                    color: done ? '#D4A33A' : '#1B4332',
                  };
                })
                .filter(Boolean) as any[]}
            />
          </div>
        </div>
      </section>
    </div>
  );
};
