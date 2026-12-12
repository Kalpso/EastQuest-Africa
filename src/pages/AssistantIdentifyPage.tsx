import React, { useState } from 'react';
import { Send, Bookmark, Camera, ShieldAlert, CheckCircle2, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { MapLibreView } from '../components/MapLibreView.tsx';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { formatMoney } from '../shared/utils.ts';
import type { StructuredItinerary } from '../shared/types.ts';

const SAMPLE_WILDLIFE_PHOTO: Record<string, string> = {
  'African Lion': '/src/assets/images/hero_east_africa_savanna_1794842320628.jpg',
  'Mountain Gorilla': '/src/assets/images/adventure_gorilla_trek_1794845082419.jpg',
  'Shoebill Stork': '/src/assets/images/scenery_waterfalls_nile_1794843754823.jpg',
  "Grevy's Zebra": '/src/assets/images/scenery_baobab_twilight_1794843755555.jpg',
  'unclear blurry silhouette': '/src/assets/images/scenery_rainforest_mist_1794843752274.jpg',
};

export const AssistantView: React.FC = () => {
  const { data, currency, liteMode, apiFetch, refresh, showToast, navigate } = useApp();
  const [prompt, setPrompt] = useState('I have $1,000 and 5 days in Kenya. What adventure should I do?');
  const [loading, setLoading] = useState(false);
  const [reply, setReply] = useState<string | null>(null);
  const [itinerary, setItinerary] = useState<StructuredItinerary | null>(null);
  const [aiMode, setAiMode] = useState<string>('DEMO');

  const quickPrompts = [
    'I have $1,000 and 5 days in Kenya. What adventure should I do?',
    'Plan a 4-day Uganda gorilla and Sipi coffee adventure for 2 travelers',
    '7 days Tanzania hidden gems Kitulo & Zanzibar on $1,600',
  ];

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const res = await apiFetch('/api/assistant', {
        method: 'POST',
        body: JSON.stringify({ prompt, currency }),
      });
      setReply(res.reply);
      setItinerary(res.itinerary);
      setAiMode(res.mode);
    } catch (err: any) {
      showToast(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTrip = async () => {
    if (!itinerary) return;
    try {
      await apiFetch('/api/itineraries/save', {
        method: 'POST',
        body: JSON.stringify(itinerary),
      });
      await refresh();
      showToast('Itinerary saved to My Trips');
    } catch (err: any) {
      showToast(err.message);
    }
  };

  const recommendedGuide = itinerary
    ? data?.guides.find((g) => g.id === itinerary.recommendedGuideId)
    : undefined;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <span className="font-stamp text-xs text-[#D4A33A]">
          SERVER-SIDE AI PLANNER ({aiMode}) · DATABASE-COMPUTED PRICING
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold mt-1">
          Safari Assistant
        </h1>
        <p className="text-sm text-[#B4B0A4] mt-1 max-w-2xl">
          Describe your budget, days, country, and interests. All costs and totals are computed strictly from verified database tariffs.
        </p>
      </div>

      <form onSubmit={handleAsk} className="rounded-2xl bg-[#1B1E18] border border-white/10 p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          {quickPrompts.map((qp) => (
            <button
              key={qp}
              type="button"
              onClick={() => setPrompt(qp)}
              className="px-3 py-1.5 rounded-lg bg-[#151713] border border-white/10 text-xs hover:border-[#D4A33A]/60 cursor-pointer"
            >
              {qp}
            </button>
          ))}
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask about days, budget, season, fitness, or kids..."
            className="flex-1 px-4 py-3 rounded-xl border border-white/20 bg-[#151713] text-[#F3EFE4] text-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 min-h-[44px] rounded-xl bg-[#1B4332] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            {loading ? 'Planning...' : 'Build Expedition'}
          </button>
        </div>
      </form>

      {itinerary && (
        <section className="space-y-6">
          {reply && (
            <div className="p-5 rounded-2xl bg-[#232018] border border-[#D4A33A]/40 text-sm">
              <strong className="font-semibold inline-flex items-center gap-1.5 mr-2">
                <Sparkles className="w-4 h-4 text-[#D4A33A]" /> Assistant Brief:
              </strong>
              {reply}
            </div>
          )}

          {itinerary.feasibilityWarning && (
            <div className="p-4 rounded-xl bg-[#E06D53]/15 border border-[#E06D53] text-xs flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-[#E06D53] shrink-0 mt-0.5" />
              <span>{itinerary.feasibilityWarning}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-editorial text-2xl font-bold">{itinerary.title}</h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleSaveTrip}
                    className="px-4 py-2 rounded-lg border border-white/20 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Bookmark className="w-3.5 h-3.5" /> Save Trip
                  </button>
                  {recommendedGuide && (
                    <button
                      type="button"
                      onClick={() => navigate(`/guides/${recommendedGuide.slug}`)}
                      className="px-4 py-2 rounded-lg bg-[#1B4332] text-white text-xs font-semibold cursor-pointer"
                    >
                      Book {recommendedGuide.name.split(' ')[0]}
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                {itinerary.dayPlans.map((day) => {
                  const destMatch = data?.destinations.find((d) => d.id === day.destinationId);
                  return (
                    <div
                      key={day.day}
                      className="rounded-xl bg-[#1B1E18] border border-white/10 p-4 flex gap-4 items-start"
                    >
                      {destMatch?.imageUrl && (
                        <ResilientImage
                          src={destMatch.imageUrl}
                          alt={day.destinationName}
                          className="w-20 h-20 rounded-lg object-cover border border-white/10 shrink-0 hidden sm:block"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between text-xs font-stamp text-[#D4A33A]">
                          <span>DAY {day.day} · {day.destinationName}</span>
                          <span>Est {formatMoney(day.estimatedCostMinor, itinerary.budgetSummary.currency, currency)}</span>
                        </div>
                        <h3 className="font-editorial text-lg font-semibold mt-1">{day.title}</h3>
                        <p className="text-xs text-[#B4B0A4] mt-1">{day.activitySummary}</p>
                        <div className="mt-2 text-xs">
                          <strong>Stay:</strong> {day.accommodationOption}
                          {day.experienceTitle && (
                            <span> · <strong>Activity:</strong> {day.experienceTitle}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div className="rounded-2xl bg-[#1B1E18] border border-white/10 p-5 space-y-2.5 text-xs">
                <h3 className="font-editorial text-xl font-bold">DB-Verified Budget Breakdown</h3>
                <div className="flex justify-between">
                  <span>Local Hero Guide ({itinerary.days}d)</span>
                  <span className="font-stamp">{formatMoney(itinerary.budgetSummary.guideMinor, itinerary.budgetSummary.currency, currency)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Curated Experiences</span>
                  <span className="font-stamp">{formatMoney(itinerary.budgetSummary.experiencesMinor, itinerary.budgetSummary.currency, currency)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Accommodation Estimate</span>
                  <span className="font-stamp">{formatMoney(itinerary.budgetSummary.accommodationEstimateMinor, itinerary.budgetSummary.currency, currency)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Conservation / Park Fees</span>
                  <span className="font-stamp">{formatMoney(itinerary.budgetSummary.parkFeesEstimateMinor, itinerary.budgetSummary.currency, currency)}</span>
                </div>
                <div className="pt-2 border-t border-[#1C1D1A]/10 dark:border-white/10 flex justify-between font-bold text-sm">
                  <span>Total Estimated Cost</span>
                  <span className="font-stamp text-[#1B4332] dark:text-[#D4A33A]">
                    {formatMoney(itinerary.budgetSummary.totalMinor, itinerary.budgetSummary.currency, currency)}
                  </span>
                </div>
              </div>

              <MapLibreView
                liteMode={liteMode}
                heightClass="h-72"
                center={[itinerary.dayPlans[0]?.lng || 36, itinerary.dayPlans[0]?.lat || -1]}
                zoom={5.8}
                routeCoordinates={itinerary.dayPlans.map((d) => [d.lng, d.lat])}
                markers={itinerary.dayPlans.map((d) => ({
                  id: d.destinationId,
                  lat: d.lat,
                  lng: d.lng,
                  title: `Day ${d.day}: ${d.destinationName}`,
                  color: '#1B4332',
                }))}
              />
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export const IdentifyView: React.FC = () => {
  const { apiFetch, refresh, showToast, navigate } = useApp();
  const [presetHint, setPresetHint] = useState('African Lion');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4_000_000) {
      showToast('Max image size is 4MB');
      return;
    }
    setMimeType(file.type || 'image/jpeg');
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleIdentify = async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/api/identify', {
        method: 'POST',
        body: JSON.stringify({
          imageBase64: imagePreview || undefined,
          mimeType,
          presetHint,
        }),
      });
      setResult(res);
    } catch (err: any) {
      showToast(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddLifeList = async () => {
    if (!result || result.isUncertain) return;
    try {
      await apiFetch('/api/lifelist', {
        method: 'POST',
        body: JSON.stringify({ speciesName: result.species }),
      });
      await refresh();
      showToast(`Added ${result.species} to your Life List`);
    } catch (err: any) {
      showToast(err.message);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <span className="font-stamp text-xs text-[#D4A33A]">
          SERVER-SIDE VISION NATURALIST · HONEST CONFIDENCE GUARD
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold mt-1">
          Wildlife Identifier
        </h1>
        <p className="text-sm text-[#B4B0A4] mt-1">
          Upload a field photo or test a sample sighting. Low-confidence photos return "Not sure" with alternatives rather than guessing.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-5 rounded-2xl bg-[#1B1E18] border border-white/10 p-6 space-y-4">
          <label className="block border-2 border-dashed border-white/20 rounded-xl p-6 text-center cursor-pointer hover:border-[#D4A33A]">
            <Camera className="w-8 h-8 mx-auto text-[#D4A33A] mb-2" />
            <span className="text-xs font-medium block">Upload Animal, Bird, or Plant Photo (JPG/PNG)</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} className="hidden" />
          </label>

          {imagePreview ? (
            <img src={imagePreview} alt="Uploaded wildlife preview" className="w-full h-44 object-cover rounded-xl border border-white/10" />
          ) : (
            <ResilientImage
              src={SAMPLE_WILDLIFE_PHOTO[presetHint] || SAMPLE_WILDLIFE_PHOTO['African Lion']}
              alt={`${presetHint} field sample`}
              className="w-full h-44 object-cover rounded-xl border border-white/10"
            />
          )}

          <div>
            <label className="block text-xs font-medium mb-1">Or Select Field Sample (DEMO / Preset)</label>
            <select
              value={presetHint}
              onChange={(e) => setPresetHint(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-white/20 bg-[#1E211B] text-[#F3EFE4] text-xs"
            >
              <option value="African Lion">Savanna Lion Silhouette</option>
              <option value="Mountain Gorilla">Bwindi Silverback Gorilla</option>
              <option value="Shoebill Stork">Sudd Shoebill Stork</option>
              <option value="Grevy's Zebra">Samburu Grevy’s Zebra</option>
              <option value="unclear blurry silhouette">Test Low-Confidence / Blurry Photo</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleIdentify}
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#1B4332] text-white text-xs font-semibold cursor-pointer"
          >
            {loading ? 'Analyzing Specimen...' : 'Identify Species'}
          </button>
        </div>

        <div className="md:col-span-7 rounded-2xl bg-[#1B1E18] border border-white/10 p-6">
          {result ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-stamp">
                <span className={result.isUncertain ? 'text-[#E06D53]' : 'text-[#D4A33A]'}>
                  {result.isUncertain ? 'LOW CONFIDENCE — NOT SURE' : 'SPECIES IDENTIFIED'} · {result.confidence}%
                </span>
                <span>{result.conservationStatus}</span>
              </div>

              <h2 className="font-editorial text-3xl font-bold">{result.species}</h2>
              <p className="text-xs italic text-[#B4B0A4]">{result.scientificName}</p>

              <div className="text-xs space-y-2 pt-2">
                <div><strong>2 Alternatives:</strong> {result.alternatives.join(' · ')}</div>
                <div><strong>Habitat:</strong> {result.habitat}</div>
                <div><strong>East Africa Locations:</strong> {result.eastAfricaLocations.join(', ')}</div>
                <div><strong>Field Note:</strong> {result.funFact}</div>
                <div className="p-3 rounded-lg bg-[#232018] border border-white/10 text-xs">
                  <strong>Ethics:</strong> {result.ethicsReminder}
                </div>
              </div>

              <div className="pt-3 flex flex-wrap gap-3">
                {!result.isUncertain && (
                  <button
                    type="button"
                    onClick={handleAddLifeList}
                    className="px-4 py-2 rounded-lg bg-[#1B4332] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Add to My Life List
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => navigate('/migration')}
                  className="px-4 py-2 rounded-lg border border-white/20 text-xs font-medium cursor-pointer"
                >
                  Report as Sighting
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/passport')}
                  className="px-4 py-2 rounded-lg border border-white/20 text-xs font-medium cursor-pointer"
                >
                  Verify Passport Stamp Separately
                </button>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 text-xs text-[#B4B0A4]">
              <Camera className="w-8 h-8 text-[#D4A33A] mb-2" />
              <p>Upload a photo or select a field sample to identify species.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
