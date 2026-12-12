import React, { useState } from 'react';
import { ShieldAlert, ThumbsUp, Plus, X, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { MapLibreView } from '../components/MapLibreView.tsx';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { timeAgo } from '../shared/utils.ts';

const SEASONALITY = [
  {
    months: 'Dec – Mar',
    zone: 'Ndutu & Southern Serengeti',
    event: 'Calving Season (500,000+ calves)',
    imageUrl: '/src/assets/images/scenery_baobab_twilight_1794843755555.jpg',
  },
  {
    months: 'Apr – Jun',
    zone: 'Central Seronera & Western Corridor',
    event: 'Grumeti River Columns',
    imageUrl: '/src/assets/images/scenery_waterfalls_nile_1794843754823.jpg',
  },
  {
    months: 'Jul – Oct',
    zone: 'Northern Serengeti & Maasai Mara',
    event: 'Mara River Crossings',
    imageUrl: '/src/assets/images/hero_east_africa_savanna_1794842320628.jpg',
  },
  {
    months: 'Nov',
    zone: 'Eastern Mara & Loliondo',
    event: 'Short-Rains Return South',
    imageUrl: '/src/assets/images/scenery_rift_crater_1794843753986.jpg',
  },
];

export const MigrationTrackerPage: React.FC = () => {
  const { data, liteMode, apiFetch, refresh, showToast } = useApp();
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [areaFilter, setAreaFilter] = useState<string>('ALL');
  const [recencyHours, setRecencyHours] = useState<number>(720);
  const [modalOpen, setModalOpen] = useState(false);

  const [speciesId, setSpeciesId] = useState('sp-wildebeest');
  const [area, setArea] = useState('Mara River — Crossing Point 4');
  const [countryCode, setCountryCode] = useState<'KE' | 'TZ' | 'UG' | 'RW' | 'BI' | 'SS'>('KE');
  const [lat, setLat] = useState('-1.531');
  const [lng, setLng] = useState('35.025');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!data) return null;

  const cutoffMs = Date.now() - recencyHours * 3_600_000;
  const filtered = data.sightings.filter((s) => {
    if (categoryFilter !== 'ALL' && s.category !== categoryFilter) return false;
    if (areaFilter !== 'ALL' && !s.area.toLowerCase().includes(areaFilter.toLowerCase())) return false;
    if (new Date(s.reportedAt).getTime() < cutoffMs) return false;
    return true;
  });

  // Compute "Best Viewing Spots This Week" from recent sighting density & confidence
  const spotCounts = new Map<string, { area: string; count: number; avgConf: number }>();
  filtered.slice(0, 60).forEach((s) => {
    if (s.isSensitiveSpecies) return;
    const prev = spotCounts.get(s.area) || { area: s.area, count: 0, avgConf: 0 };
    const nextCount = prev.count + 1;
    spotCounts.set(s.area, {
      area: s.area,
      count: nextCount,
      avgConf: Math.round((prev.avgConf * prev.count + s.confidenceScore) / nextCount),
    });
  });
  const topSpots = Array.from(spotCounts.values())
    .sort((a, b) => b.count * b.avgConf - a.count * a.avgConf)
    .slice(0, 4);

  const handleUpvote = async (id: string) => {
    try {
      await apiFetch(`/api/sightings/${id}/upvote`, { method: 'POST' });
    } catch (err: any) {
      showToast(err.message);
    }
  };

  const handleSubmitSighting = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/sightings', {
        method: 'POST',
        body: JSON.stringify({
          speciesId,
          area,
          countryCode,
          lat: Number(lat),
          lng: Number(lng),
          notes: notes.trim() || 'Observed calmly from ethical distance.',
        }),
      });
      setModalOpen(false);
      setNotes('');
      await refresh();
      showToast(
        res.sensitiveNotice ||
          `Sighting published (${res.sighting.confidenceScore}% confidence) · +35 XP`
      );
    } catch (err: any) {
      showToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const selectedSpecies = data.species.find((sp) => sp.id === speciesId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-stamp text-xs text-[#D4A33A]">
            COMMUNITY & GUIDE SIGHTING NETWORK · LAST UPDATED {timeAgo(filtered[0]?.reportedAt || new Date().toISOString())}
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold mt-1 text-[#F3EFE4]">
            Live Migration & Sightings Tracker
          </h1>
          <p className="text-sm text-[#B4B0A4] mt-1 max-w-2xl">
            Confidence-weighted reports from verified guides, rangers, and travelers across Mara–Serengeti. Never satellite collar tracking.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="px-4 py-2.5 min-h-[44px] rounded-xl bg-[#1B4332] hover:bg-[#245943] text-white text-xs font-semibold inline-flex items-center gap-2 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Report Sighting (+35 XP)
        </button>
      </div>

      {/* Anti-poaching notice */}
      <div className="rounded-xl bg-[#232018] border border-[#E06D53]/40 p-4 flex items-start gap-3 text-xs text-[#F3EFE4]">
        <ShieldAlert className="w-4 h-4 text-[#E06D53] shrink-0 mt-0.5" />
        <div>
          <strong>Poaching-Risk Species Protection:</strong> Black Rhino and Pangolin sightings are automatically blurred to a 12km grid and held back 48 hours before public visibility. Zero baiting or off-road harassment.
        </div>
      </div>

      {/* Corridor Scenery & Seasonality Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {SEASONALITY.map((row) => (
          <div
            key={row.months}
            className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#1B1E18] h-36"
          >
            <ResilientImage
              src={row.imageUrl}
              alt={`${row.zone} scenery`}
              className="w-full h-full object-cover"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#121411] via-[#121411]/55 to-transparent"
              aria-hidden="true"
            />
            <div className="absolute inset-x-0 bottom-0 p-3.5">
              <div className="font-stamp text-[11px] font-semibold text-[#D4A33A]">{row.months}</div>
              <div className="font-editorial text-sm font-bold text-[#F3EFE4] leading-tight mt-0.5">
                {row.zone}
              </div>
              <div className="text-[11px] text-[#C8C5BA] mt-0.5 truncate">{row.event}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Map + Best Viewing Spots This Week */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <MapLibreView
            liteMode={liteMode}
            heightClass="h-[380px]"
            center={[34.95, -1.7]}
            zoom={6.8}
            markers={filtered.slice(0, 40).map((s) => ({
              id: s.id,
              lat: s.publicLat,
              lng: s.publicLng,
              title: `${s.speciesName} (${s.confidenceScore}%)`,
              subtitle: `${s.area} · ${timeAgo(s.reportedAt)}`,
              color: s.isSensitiveSpecies ? '#E06D53' : s.category === 'Migration Herd' ? '#D4A33A' : '#1B4332',
            }))}
          />
        </div>

        <div className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl bg-[#1B1E18] border border-white/10 p-5">
            <h2 className="font-editorial text-xl font-bold text-[#F3EFE4]">Best Viewing Spots This Week</h2>
            <div className="mt-3 divide-y divide-white/10">
              {topSpots.map((sp, i) => (
                <div key={sp.area} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-stamp text-[#D4A33A] mr-2">0{i + 1}.</span>
                    <span className="font-semibold text-[#F3EFE4]">{sp.area}</span>
                  </div>
                  <span className="font-stamp tabular-nums text-[#B4B0A4]">
                    {sp.count} rpts · {sp.avgConf}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#1B1E18] border border-white/10 p-5">
            <h2 className="font-editorial text-lg font-bold text-[#F3EFE4]">Migration Seasonality</h2>
            <div className="mt-2 space-y-2 text-xs">
              {SEASONALITY.map((row) => (
                <div key={row.months} className="flex justify-between gap-2">
                  <span className="font-stamp font-semibold text-[#D4A33A] shrink-0">{row.months}</span>
                  <span className="text-right text-[#B4B0A4]">{row.zone} — {row.event}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          aria-label="Filter by wildlife category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-white/15 bg-[#1B1E18] text-[#F3EFE4] text-xs"
        >
          <option value="ALL">All Wildlife ({data.sightings.length})</option>
          <option value="Migration Herd">Migration Herd</option>
          <option value="Big Cat">Big Cats</option>
          <option value="Primate">Primates</option>
          <option value="Mammal">Elephants & Mammals</option>
          <option value="Bird">Birds</option>
          <option value="Sensitive">Blurred Protected Sightings</option>
        </select>

        <select
          aria-label="Filter by area"
          value={areaFilter}
          onChange={(e) => setAreaFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-white/15 bg-[#1B1E18] text-[#F3EFE4] text-xs"
        >
          <option value="ALL">All Areas</option>
          <option value="Mara">Maasai Mara</option>
          <option value="Serengeti">Serengeti</option>
          <option value="Kogatende">Kogatende Crossing</option>
          <option value="Amboseli">Amboseli</option>
          <option value="Bwindi">Bwindi</option>
        </select>

        <select
          aria-label="Filter by recency"
          value={recencyHours}
          onChange={(e) => setRecencyHours(Number(e.target.value))}
          className="px-3 py-2 rounded-lg border border-white/15 bg-[#1B1E18] text-[#F3EFE4] text-xs"
        >
          <option value={24}>Last 24 hours</option>
          <option value={168}>Last 7 days</option>
          <option value={720}>Last 30 days</option>
        </select>
      </div>

      {/* Real-time Sightings Feed */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.slice(0, 24).map((s) => (
          <div
            key={s.id}
            className="rounded-2xl bg-[#1B1E18] border border-white/10 p-5 flex items-start justify-between gap-4"
          >
            <div>
              <div className="text-xs text-[#B4B0A4]">
                <span className="font-stamp font-semibold text-[#D4A33A]">{s.reporterType}</span>
                <span aria-hidden="true"> · </span>
                <span>Confidence {s.confidenceScore}%</span>
                <span aria-hidden="true"> · </span>
                <span>{timeAgo(s.reportedAt)}</span>
              </div>
              <h3 className="font-editorial text-lg font-bold mt-1 text-[#F3EFE4]">{s.speciesName}</h3>
              <p className="text-xs font-medium text-[#D4A33A] inline-flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5" /> {s.area} ({s.countryCode})
              </p>
              <p className="text-sm text-[#B4B0A4] mt-2">{s.notes}</p>
              <p className="text-[11px] font-stamp text-[#9A968A] mt-2">
                Reported by {s.reporterName} (Rep {s.reporterReputation}/100)
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleUpvote(s.id)}
              className="px-3 py-2 min-h-[40px] rounded-xl border border-white/15 hover:border-[#D4A33A] text-[#F3EFE4] flex items-center gap-1.5 text-xs font-stamp tabular-nums shrink-0 cursor-pointer"
            >
              <ThumbsUp className="w-3.5 h-3.5" />
              {s.upvotes}
            </button>
          </div>
        ))}
      </div>

      {/* Report Sighting Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#191B17] border border-white/15 p-6 text-[#F3EFE4]">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-2xl font-bold">Report Wildlife Sighting</h3>
              <button type="button" onClick={() => setModalOpen(false)} aria-label="Close" className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitSighting} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1 text-[#C8C5BA]">Species</label>
                <select
                  value={speciesId}
                  onChange={(e) => setSpeciesId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-white/20 bg-[#1E211B] text-[#F3EFE4] text-sm"
                >
                  {data.species.map((sp) => (
                    <option key={sp.id} value={sp.id}>
                      {sp.commonName} ({sp.swahiliName}){sp.isSensitive ? ' — Sensitive (48h blur)' : ''}
                    </option>
                  ))}
                </select>
                {selectedSpecies?.isSensitive && (
                  <p className="mt-1.5 text-xs text-[#E06D53] font-medium">
                    Sensitive species detected: coordinates will be blurred to a 12km grid and delayed 48 hours publicly.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1 text-[#C8C5BA]">Country</label>
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-lg border border-white/20 bg-[#1E211B] text-[#F3EFE4] text-sm"
                  >
                    <option value="KE">Kenya</option>
                    <option value="TZ">Tanzania</option>
                    <option value="UG">Uganda</option>
                    <option value="RW">Rwanda</option>
                    <option value="BI">Burundi</option>
                    <option value="SS">South Sudan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1 text-[#C8C5BA]">Area / Sector</label>
                  <input
                    type="text"
                    required
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-white/20 bg-[#1E211B] text-[#F3EFE4] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1 text-[#C8C5BA]">Latitude</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={lat}
                    onChange={(e) => setLat(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-white/20 bg-[#1E211B] text-[#F3EFE4] font-stamp text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1 text-[#C8C5BA]">Longitude</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={lng}
                    onChange={(e) => setLng(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-white/20 bg-[#1E211B] text-[#F3EFE4] font-stamp text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1 text-[#C8C5BA]">Field Notes & Distance</label>
                <textarea
                  required
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Describe herd direction, calm behavior, and ethical viewing distance..."
                  className="w-full px-3 py-2 rounded-lg border border-white/20 bg-[#1E211B] text-[#F3EFE4] text-sm"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg border border-white/15 text-xs text-[#B4B0A4] cursor-pointer">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-lg bg-[#1B4332] hover:bg-[#245943] text-white text-xs font-semibold cursor-pointer"
                >
                  {submitting ? 'Submitting...' : 'Submit Sighting'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
