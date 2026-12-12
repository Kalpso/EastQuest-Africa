import React, { useEffect, useState } from 'react';
import { Compass, ShieldAlert, Bookmark, Sun, Search } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { MapLibreView } from '../components/MapLibreView.tsx';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { formatMoney } from '../shared/utils.ts';
import type { Destination } from '../shared/types.ts';

export const ExploreGemsPage: React.FC<{ defaultGemsOnly?: boolean }> = ({ defaultGemsOnly = false }) => {
  const { data, currency, liteMode, apiFetch, refresh, showToast, navigate } = useApp();
  const [countryFilter, setCountryFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [gemsOnly, setGemsOnly] = useState<boolean>(defaultGemsOnly);
  const [query, setQuery] = useState<string>('');
  const [selectedDest, setSelectedDest] = useState<Destination | null>(null);
  const [recommendations, setRecommendations] = useState<any[]>([]);

  useEffect(() => {
    setGemsOnly(defaultGemsOnly);
  }, [defaultGemsOnly]);

  useEffect(() => {
    apiFetch('/api/gems/recommend')
      .then((res) => setRecommendations(res.gems || []))
      .catch(() => {});
  }, [apiFetch, data?.currentUser?.archetype]);

  if (!data) return null;

  const activeAdvisory =
    countryFilter !== 'ALL'
      ? data.countries.find((c) => c.code === countryFilter)
      : data.countries.find((c) => c.code === 'SS');

  const filtered = data.destinations.filter((d) => {
    if (gemsOnly && !d.isHiddenGem) return false;
    if (countryFilter !== 'ALL' && d.countryCode !== countryFilter) return false;
    if (categoryFilter !== 'ALL' && d.category !== categoryFilter) return false;
    if (query.trim() && !`${d.name} ${d.region} ${d.summary}`.toLowerCase().includes(query.toLowerCase())) {
      return false;
    }
    return true;
  });

  const handleToggleSave = async (destId: string) => {
    try {
      await apiFetch('/api/user/preferences', {
        method: 'PATCH',
        body: JSON.stringify({ toggleSaveDestinationId: destId }),
      });
      await refresh();
      showToast('Updated saved places & golden-hour alerts');
    } catch (err: any) {
      showToast(err.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="font-stamp text-xs text-[#8C6B23] dark:text-[#D4A33A]">
            {gemsOnly ? 'HYBRID HIDDEN GEMS ENGINE' : '84 DESTINATIONS ACROSS 6 NATIONS'}
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold mt-1">
            {gemsOnly ? 'Off-the-Beaten-Path Gems' : 'Explore East Africa'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setGemsOnly(!gemsOnly)}
            className={`px-4 py-2 min-h-[40px] rounded-lg text-xs font-semibold border cursor-pointer ${
              gemsOnly
                ? 'bg-[#1B4332] text-white border-[#1B4332]'
                : 'border-[#1C1D1A]/15 dark:border-white/15'
            }`}
          >
            {gemsOnly ? 'Showing Hidden Gems (40+)' : 'Filter: Hidden Gems Only'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/assistant')}
            className="px-4 py-2 min-h-[40px] rounded-lg bg-[#D4A33A] text-[#1C1D1A] text-xs font-semibold cursor-pointer"
          >
            Ask AI Planner
          </button>
        </div>
      </div>

      {/* Country Travel Advisory Banner */}
      {activeAdvisory && (
        <div
          className={`rounded-xl p-4 border flex items-start gap-3 text-xs ${
            activeAdvisory.advisoryLevel === 'EXPERT_LED_ONLY'
              ? 'bg-[#E06D53]/15 border-[#E06D53] text-[#FAF8F3]'
              : 'bg-[#1E211B] border-white/10 text-[#F3EFE4]'
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-[#E06D53] shrink-0 mt-0.5" />
          <div>
            <strong className="font-semibold">{activeAdvisory.name} Advisory ({activeAdvisory.advisoryLevel}): </strong>
            <span>{activeAdvisory.advisoryBanner}</span>
          </div>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-[#B4B0A4]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search craters, islands, forests, peaks..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-white/15 bg-[#1B1E18] text-[#F3EFE4] placeholder:text-[#9A968A] text-sm"
          />
        </div>
        <div className="md:col-span-4 flex flex-wrap gap-1.5">
          {['ALL', 'KE', 'TZ', 'UG', 'RW', 'BI', 'SS'].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCountryFilter(c)}
              className={`px-3 py-2 rounded-lg text-xs font-stamp border cursor-pointer ${
                countryFilter === c
                  ? 'bg-[#1B4332] text-white border-[#1B4332]'
                  : 'border-white/15 bg-[#1B1E18] text-[#F3EFE4] hover:border-[#D4A33A]/50'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="md:col-span-3">
          <select
            aria-label="Category filter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-white/15 bg-[#1B1E18] text-[#F3EFE4] text-xs"
          >
            <option value="ALL">All Categories</option>
            <option value="Safari">Safari</option>
            <option value="Peak">Peaks</option>
            <option value="Lake & Coast">Lake & Coast</option>
            <option value="Forest & Primate">Forest & Primate</option>
            <option value="Culture">Culture</option>
            <option value="Extreme">Extreme</option>
          </select>
        </div>
      </div>

      {/* Personalized "Why this fits you" Strip */}
      {recommendations.length > 0 && (
        <section className="rounded-2xl bg-[#1B1E18] border border-white/10 p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="font-stamp text-xs text-[#D4A33A]">
              PERSONALIZED FOR YOUR ARCHETYPE ({data.currentUser.archetype?.primary || 'Safari Explorer'})
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recommendations.slice(0, 3).map((rec) => (
              <button
                key={rec.id}
                type="button"
                onClick={() => setSelectedDest(rec)}
                className="text-left rounded-xl bg-[#151713] border border-white/10 hover:border-[#D4A33A] overflow-hidden cursor-pointer transition-colors"
              >
                <div className="relative h-28 w-full">
                  <ResilientImage src={rec.imageUrl} alt={rec.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#151713] via-[#151713]/35 to-transparent" />
                </div>
                <div className="p-3.5">
                  <div className="font-stamp text-[11px] text-[#D4A33A]">
                    {rec.countryCode} · Match {rec.matchScore}/100 · {rec.crowdLevel} Crowds
                  </div>
                  <div className="font-semibold text-sm mt-1 text-[#F3EFE4]">{rec.name}</div>
                  <div className="text-xs text-[#B4B0A4] mt-1">{rec.whyItFits}</div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* MapLibre Map + Selected Detail Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <MapLibreView
            liteMode={liteMode}
            heightClass="h-[420px]"
            markers={filtered.map((d) => ({
              id: d.id,
              lat: d.lat,
              lng: d.lng,
              title: d.name,
              subtitle: `${d.countryCode} · Off-Beaten ${d.offBeatenScore}/100 · ${d.crowdLevel} crowds`,
              color: d.expertLedOnly ? '#E06D53' : d.isHiddenGem ? '#D4A33A' : '#1B4332',
            }))}
            onSelectMarker={(id) => {
              const found = data.destinations.find((d) => d.id === id);
              if (found) setSelectedDest(found);
            }}
          />
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-[#1B1E18] border border-white/10 overflow-hidden flex flex-col justify-between">
          {selectedDest ? (
            <>
              <div className="relative h-44 w-full shrink-0">
                <ResilientImage
                  src={selectedDest.imageUrl}
                  alt={`${selectedDest.name} scenery`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1B1E18] via-black/30 to-transparent flex flex-col justify-end p-4">
                  <div className="flex items-center justify-between text-xs font-stamp text-[#D4A33A]">
                    <span>{selectedDest.countryCode} · {selectedDest.region}</span>
                    <span>Off-Beaten {selectedDest.offBeatenScore}/100</span>
                  </div>
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h2 className="font-editorial text-2xl font-bold">{selectedDest.name}</h2>
                  {selectedDest.expertLedOnly && (
                    <p className="mt-2 text-xs font-semibold text-[#E06D53]">
                      Expert-led vetted operator & admin clearance mandatory.
                    </p>
                  )}
                  <p className="mt-2 text-sm text-[#B4B0A4]">{selectedDest.summary}</p>
                  <div className="mt-4 space-y-1.5 text-xs text-[#E7E3D7]">
                    <div><strong>Best Seasons:</strong> {selectedDest.bestSeasons.join(', ')}</div>
                    <div><strong>Photo Bearing:</strong> {selectedDest.photoBearingDeg}° · {selectedDest.photoTip}</div>
                    <div><strong>Ethics:</strong> {selectedDest.ethicsRules.join(' · ')}</div>
                    <div><strong>Daily Est:</strong> {formatMoney(selectedDest.averageDailyBudgetMinor, selectedDest.currency, currency)}</div>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleSave(selectedDest.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/20 text-xs font-medium cursor-pointer"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    {data.currentUser.savedDestinationIds.includes(selectedDest.id) ? 'Saved' : 'Save & Alert'}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/sun')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B4332] text-white text-xs font-medium cursor-pointer"
                  >
                    <Sun className="w-3.5 h-3.5" /> Sun & Bearing
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center p-6 py-10">
              <Compass className="w-8 h-8 text-[#D4A33A] mb-2" />
              <p className="font-editorial text-lg font-semibold">Select any marker or card</p>
              <p className="text-xs text-[#B4B0A4] mt-1">
                Inspect landscape scenery, Off-the-Beaten-Path score, photo bearings, and ethics rules.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Filtered Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((d) => (
          <div
            key={d.id}
            onClick={() => setSelectedDest(d)}
            className="rounded-2xl bg-[#1B1E18] border border-white/10 overflow-hidden cursor-pointer hover:border-[#D4A33A]/60 transition-colors"
          >
            <div className="relative h-44 w-full">
              <ResilientImage src={d.imageUrl} alt={`${d.name} scenery`} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1B1E18] via-black/25 to-transparent flex items-end justify-between px-4 pb-2.5 text-[11px] font-stamp text-[#F3EFE4]/90">
                <span>{d.region}</span>
                <span>{d.photoBearingDeg}° Sun Bearing</span>
              </div>
            </div>
            <div className="p-4">
              <div className="text-xs text-[#B4B0A4]">
                <span>{d.countryCode}</span>
                <span aria-hidden="true"> · </span>
                <span>{d.category}</span>
                <span aria-hidden="true"> · </span>
                <span>Off-Beaten {d.offBeatenScore}</span>
                <span aria-hidden="true"> · </span>
                <span>{d.crowdLevel}</span>
              </div>
              <h3 className="font-editorial text-lg font-semibold mt-1">{d.name}</h3>
              <p className="mt-1.5 text-xs text-[#B4B0A4] line-clamp-2">{d.summary}</p>
              <div className="mt-3 pt-2.5 border-t border-white/10 flex justify-between text-xs font-stamp">
                <span>{d.elevationMeters}m</span>
                <span>{formatMoney(d.averageDailyBudgetMinor, d.currency, currency)}/day</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
