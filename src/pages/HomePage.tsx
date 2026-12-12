import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Compass, MapPin, ShieldAlert, Sun, Award, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { formatMoney, timeAgo, computeLevelFromXp } from '../shared/utils.ts';

function getGoldenHourGradient(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 9) {
    return 'from-[#233D2C] via-[#3A4F34] to-[#D4A33A]/35'; // Morning savanna dawn
  }
  if (hour >= 16 && hour < 20) {
    return 'from-[#2A1F1D] via-[#59342B] to-[#E06D53]/40'; // Sunset coral golden hour
  }
  return 'from-[#1B4332] via-[#213B2E] to-[#1C1D1A]'; // Deep equatorial forest
}

export const HomePage: React.FC = () => {
  const { data, navigate, currency } = useApp();

  if (!data) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-6 animate-pulse">
        <div className="h-96 rounded-2xl bg-[#1E211B]" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-52 rounded-2xl bg-[#1E211B]" />
          <div className="h-52 rounded-2xl bg-[#1E211B]" />
          <div className="h-52 rounded-2xl bg-[#1E211B]" />
        </div>
      </div>
    );
  }

  const guideOfMonth = data.guides.find((g) => g.isGuideOfMonth) ?? data.guides[0];
  const hiddenGems = data.destinations.filter((d) => d.isHiddenGem).slice(0, 3);
  const recentSightings = data.sightings.slice(0, 4);
  const featuredProducts = data.products.slice(0, 3);
  const passport = data.passport;
  const levelInfo = computeLevelFromXp(passport?.xp ?? 0);

  return (
    <div className="topo-bg">
      {/* 1. Editorial Hero Section with dynamic time-of-day golden-hour gradient */}
      <section className={`bg-gradient-to-br ${getGoldenHourGradient()} text-[#FAF8F3] border-b border-[#D4A33A]/20`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="font-stamp text-xs tracking-widest text-[#D4A33A]">
              EASTQUEST AFRICA · KENYA · TANZANIA · UGANDA · RWANDA · BURUNDI · SOUTH SUDAN
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] mt-3">
              Explore East Africa Like Never Before.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#FAF8F3]/85 max-w-2xl leading-relaxed">
              Track the Great Migration, conquer iconic peaks, discover hidden gems, earn adventure badges, and book unforgettable experiences with local guides from Kenya, Tanzania, Uganda, Rwanda, and beyond.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/passport')}
                className="px-6 py-3.5 min-h-[44px] rounded-xl bg-[#D4A33A] hover:bg-[#C2922E] text-[#1C1D1A] font-semibold text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Start Your Adventure
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/quiz')}
                className="px-6 py-3.5 min-h-[44px] rounded-xl border border-[#FAF8F3]/35 hover:bg-[#FAF8F3]/10 text-[#FAF8F3] font-medium text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#D4A33A]" />
                Take the Explorer Quiz
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative h-72 lg:h-full rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
              <ResilientImage
                src="/src/assets/images/hero_east_africa_savanna_1794842320628.jpg"
                alt="Great Migration herds crossing East African savanna beneath Mount Kilimanjaro"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-5">
                <span className="font-stamp text-xs text-[#D4A33A]">
                  MARA–SERENGETI CORRIDOR · LAST REPORT {timeAgo(recentSightings[0]?.reportedAt || new Date().toISOString())}
                </span>
                <p className="font-editorial text-lg font-semibold mt-1">
                  {recentSightings[0]?.speciesName} at {recentSightings[0]?.area}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width KPI / Passport Summary Strip below hero split */}
        <div className="border-t border-white/10 bg-black/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-[#FAF8F3]/65 block">Destinations & Gems</span>
              <span className="font-stamp text-base font-semibold tabular-nums">{data.destinations.length} Sites · 6 Nations</span>
            </div>
            <div>
              <span className="text-[#FAF8F3]/65 block">Verified Passport Stamps</span>
              <span className="font-stamp text-base font-semibold tabular-nums">{data.stamps.length} Collectible</span>
            </div>
            <div>
              <span className="text-[#FAF8F3]/65 block">Local Hero Guides</span>
              <span className="font-stamp text-base font-semibold tabular-nums">{data.guides.length} Certified Naturalists</span>
            </div>
            <div>
              <span className="text-[#FAF8F3]/65 block">Your Active Rank ({data.currentUser.name.split(' ')[0]})</span>
              <span className="font-stamp text-base font-semibold text-[#D4A33A] tabular-nums">
                {levelInfo.level} · {passport?.xp ?? 0} XP
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Quick Tool Strip: AI Safari Assistant, Wildlife ID, Sun Compass */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <button
            type="button"
            onClick={() => navigate('/assistant')}
            className="text-left p-6 rounded-2xl bg-[#1B1E18] border border-white/10 hover:border-[#D4A33A]/60 transition-colors cursor-pointer"
          >
            <div className="text-xs font-stamp text-[#D4A33A]">01. AI SAFARI PLANNER</div>
            <h2 className="font-editorial text-xl font-semibold mt-2">Plan Any Budget & Route</h2>
            <p className="mt-2 text-sm text-[#B4B0A4]">
              Ask for a 5-day Kenya itinerary on $1,000 — built with real DB prices, hidden gems, and bookable Local Hero Guides.
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate('/identify')}
            className="text-left p-6 rounded-2xl bg-[#1B1E18] border border-white/10 hover:border-[#D4A33A]/60 transition-colors cursor-pointer"
          >
            <div className="text-xs font-stamp text-[#D4A33A]">02. WILDLIFE IDENTIFIER</div>
            <h2 className="font-editorial text-xl font-semibold mt-2">Identify Species & Life List</h2>
            <p className="mt-2 text-sm text-[#B4B0A4]">
              Upload a field photo for conservation status, Swahili name, alternatives when unsure, and sighting reporting.
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate('/sun')}
            className="text-left p-6 rounded-2xl bg-[#1B1E18] border border-white/10 hover:border-[#D4A33A]/60 transition-colors cursor-pointer"
          >
            <div className="text-xs font-stamp text-[#D4A33A]">03. OFFLINE SUNCALC COMPASS</div>
            <h2 className="font-editorial text-xl font-semibold mt-2">Golden & Blue Hour Windows</h2>
            <p className="mt-2 text-sm text-[#B4B0A4]">
              Offline solar bearings for every park and crater rim — zero internet required in the bush.
            </p>
          </button>
        </div>
      </section>

      {/* 3. Digital Passport + Guide of the Month Asymmetric Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="lg:col-span-7 rounded-2xl paper-grain border border-white/10 p-6 sm:p-8 flex flex-col justify-between"
        >
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
            <div className="sm:col-span-5">
              <ResilientImage
                src="/src/assets/images/passport_leather_cover_1794842321396.jpg"
                alt="EastQuest Africa clothbound expedition passport and compass"
                className="w-full h-56 sm:h-64 object-cover rounded-xl border border-white/10"
              />
            </div>
            <div className="sm:col-span-7">
              <div className="text-xs font-stamp text-[#D4A33A]">
                DIGITAL EXPEDITION PASSPORT · {passport?.passportNumber}
              </div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold mt-2">
                {data.currentUser.name}
              </h2>
              <p className="mt-2 text-sm text-[#B4B0A4]">
                Every stamp requires GPS geofence check-in, a guide-signed QR code, EXIF geotagged photo, or completed EastQuest booking.
              </p>

              <div className="mt-4">
                <div className="flex justify-between text-xs font-stamp mb-1.5">
                  <span>{levelInfo.level}</span>
                  <span>
                    {passport?.xp ?? 0} / {levelInfo.nextLevelXp ?? 'MAX'} XP
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-[#D4A33A] transition-all"
                    style={{ width: `${levelInfo.progressPercent}%` }}
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/passport')}
                  className="px-4 py-2.5 min-h-[44px] rounded-lg bg-[#1B4332] text-[#FAF8F3] text-xs font-semibold cursor-pointer"
                >
                  Open Passport ({passport?.stampsCount ?? 0} Stamps)
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/challenges')}
                  className="px-4 py-2.5 min-h-[44px] rounded-lg border border-white/20 text-xs font-medium cursor-pointer"
                >
                  View 6 Challenges
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Guide of the Month */}
        <div className="lg:col-span-5 rounded-2xl bg-[#1B4332] text-[#FAF8F3] p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="text-xs font-stamp text-[#D4A33A]">
              GUIDE OF THE MONTH · ADVENTURE SCORE {guideOfMonth.adventureScore}/100
            </div>
            <div className="mt-4 flex items-center gap-4">
              <ResilientImage
                src={guideOfMonth.avatarUrl}
                alt={guideOfMonth.name}
                className="w-20 h-20 rounded-xl object-cover border border-[#D4A33A]/50 shrink-0"
              />
              <div>
                <h2 className="font-editorial text-2xl font-bold">{guideOfMonth.name}</h2>
                <p className="text-xs text-[#FAF8F3]/75 mt-1">
                  {guideOfMonth.baseLocation} · {guideOfMonth.languages.join(' / ')}
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm text-[#FAF8F3]/85 leading-relaxed">
              {guideOfMonth.bio}
            </p>
          </div>
          <div className="mt-6 pt-4 border-t border-white/15 flex items-center justify-between gap-4">
            <div className="font-stamp text-xs">
              <span className="block text-[#FAF8F3]/65">From / Day</span>
              <span className="text-base font-semibold text-[#D4A33A]">
                {formatMoney(guideOfMonth.dailyRateMinor, guideOfMonth.currency, currency)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigate(`/guides/${guideOfMonth.slug}`)}
              className="px-4 py-2.5 min-h-[44px] rounded-lg bg-[#D4A33A] text-[#1C1D1A] text-xs font-semibold cursor-pointer"
            >
              Book {guideOfMonth.name.split(' ')[0]}
            </button>
          </div>
        </div>
      </section>

      {/* 4. Hidden Gems & Signature Adventure Photography Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-stamp text-[#D4A33A]">
                ADVENTURES IN THE FIELD
              </span>
              <h2 className="font-editorial text-3xl font-bold mt-1">Expedition Moments Across East Africa</h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/experiences')}
              className="text-sm font-semibold text-[#D4A33A] inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              Browse 30 experiences <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <button
              type="button"
              onClick={() => navigate('/migration')}
              className="md:col-span-6 relative h-64 rounded-2xl overflow-hidden border border-white/10 text-left group cursor-pointer"
            >
              <ResilientImage
                src="/src/assets/images/adventure_balloon_safari_1794845082903.jpg"
                alt="Hot air balloons drifting over Maasai Mara wildebeest migration at sunrise"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#121411] via-[#121411]/35 to-transparent flex flex-col justify-end p-5">
                <span className="font-stamp text-[11px] text-[#D4A33A]">KENYA & TANZANIA · DAWN SAFARI</span>
                <h3 className="font-editorial text-2xl font-bold text-[#F3EFE4] mt-1">
                  Mara Dawn Balloon & 4x4 Overland
                </h3>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/extreme')}
              className="md:col-span-6 relative h-64 rounded-2xl overflow-hidden border border-white/10 text-left group cursor-pointer"
            >
              <ResilientImage
                src="/src/assets/images/adventure_rafting_nile_1794845081747.jpg"
                alt="Whitewater rafting crew navigating Grade V rapids on the Nile in Jinja Uganda"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#121411] via-[#121411]/35 to-transparent flex flex-col justify-end p-5">
                <span className="font-stamp text-[11px] text-[#D4A33A]">UGANDA · SOURCE OF THE NILE</span>
                <h3 className="font-editorial text-2xl font-bold text-[#F3EFE4] mt-1">
                  Jinja Grade V Whitewater Rafting
                </h3>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/experiences')}
              className="md:col-span-4 relative h-52 rounded-2xl overflow-hidden border border-white/10 text-left group cursor-pointer"
            >
              <ResilientImage
                src="/src/assets/images/adventure_gorilla_trek_1794845082419.jpg"
                alt="Trekkers observing a wild silverback mountain gorilla in Bwindi misty bamboo forest"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#121411] via-[#121411]/40 to-transparent flex flex-col justify-end p-4">
                <span className="font-stamp text-[11px] text-[#D4A33A]">UGANDA & RWANDA · PRIMATE TREK</span>
                <h3 className="font-editorial text-lg font-bold text-[#F3EFE4] mt-0.5">
                  Bwindi & Virunga Gorilla Tracking
                </h3>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/challenges')}
              className="md:col-span-4 relative h-52 rounded-2xl overflow-hidden border border-white/10 text-left group cursor-pointer"
            >
              <ResilientImage
                src="/src/assets/images/adventure_canyon_hike_1794845083375.jpg"
                alt="Hikers descending red volcanic basalt slot canyon in Hell's Gate Kenya"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#121411] via-[#121411]/40 to-transparent flex flex-col justify-end p-4">
                <span className="font-stamp text-[11px] text-[#D4A33A]">GREAT RIFT · GORGE EXPEDITION</span>
                <h3 className="font-editorial text-lg font-bold text-[#F3EFE4] mt-0.5">
                  Hell’s Gate Basalt Gorge Descent
                </h3>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/gems')}
              className="md:col-span-4 relative h-52 rounded-2xl overflow-hidden border border-white/10 text-left group cursor-pointer"
            >
              <ResilientImage
                src="/src/assets/images/adventure_kayak_coast_1794845082301.jpg"
                alt="Sea kayakers paddling through mangrove channels toward a Swahili dhow at dusk"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#121411] via-[#121411]/40 to-transparent flex flex-col justify-end p-4">
                <span className="font-stamp text-[11px] text-[#D4A33A]">LAMU & COAST · WATER TRAIL</span>
                <h3 className="font-editorial text-lg font-bold text-[#F3EFE4] mt-0.5">
                  Twilight Mangrove Kayak & Dhow Sail
                </h3>
              </div>
            </button>
          </div>
        </div>

        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-stamp text-[#D4A33A]">
                OFF THE BEATEN PATH
              </span>
              <h2 className="font-editorial text-3xl font-bold mt-1">Featured Hidden Gems</h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/gems')}
              className="text-sm font-semibold text-[#D4A33A] inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              Explore all 40+ gems <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {hiddenGems.map((gem) => (
              <div
                key={gem.id}
                onClick={() => navigate('/gems')}
                className="rounded-2xl bg-[#1B1E18] border border-white/10 overflow-hidden cursor-pointer hover:border-[#D4A33A]/60 transition-colors"
              >
                <div className="relative h-44">
                  <ResilientImage src={gem.imageUrl} alt={gem.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1B1E18] via-transparent to-transparent" aria-hidden="true" />
                </div>
                <div className="p-5">
                  <div className="text-xs text-[#B4B0A4]">
                    <span>{gem.countryCode}</span>
                    <span aria-hidden="true"> · </span>
                    <span>Off-Beaten {gem.offBeatenScore}/100</span>
                    <span aria-hidden="true"> · </span>
                    <span>{gem.crowdLevel} Crowds</span>
                  </div>
                  <h3 className="font-editorial text-xl font-semibold mt-1.5">{gem.name}</h3>
                  <p className="mt-2 text-sm text-[#B4B0A4] line-clamp-2">
                    {gem.summary}
                  </p>
                  <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs font-stamp">
                    <span>{gem.elevationMeters}m elev</span>
                    <span>{formatMoney(gem.averageDailyBudgetMinor, gem.currency, currency)}/day</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Community Sightings + Shop Spotlight + South Sudan Advisory */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 rounded-2xl bg-[#1B1E18] border border-white/10 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="text-xs font-stamp text-[#D4A33A]">
                COMMUNITY & GUIDE NETWORK
              </span>
              <h2 className="font-editorial text-2xl font-bold mt-1">Live Migration & Sightings</h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/migration')}
              className="text-xs font-semibold text-[#D4A33A] hover:underline cursor-pointer"
            >
              Open Tracker
            </button>
          </div>
          <div className="divide-y divide-white/10">
            {recentSightings.map((s) => (
              <div key={s.id} className="py-3 flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs text-[#B4B0A4]">
                    <span>{s.reporterType}</span>
                    <span aria-hidden="true"> · </span>
                    <span>Confidence {s.confidenceScore}%</span>
                    <span aria-hidden="true"> · </span>
                    <span>{timeAgo(s.reportedAt)}</span>
                  </div>
                  <p className="font-semibold text-sm mt-0.5">{s.speciesName} — {s.area}</p>
                  <p className="text-xs text-[#B4B0A4] mt-0.5">{s.notes}</p>
                </div>
                <span className="font-stamp text-xs text-[#D4A33A] shrink-0">
                  ▲ {s.upvotes}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="rounded-2xl bg-[#1B1E18] border border-white/10 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="text-xs font-stamp text-[#D4A33A]">
                  MADE IN EAST AFRICA
                </span>
                <h2 className="font-editorial text-2xl font-bold mt-1">Adventure Shop</h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="text-xs font-semibold text-[#D4A33A] hover:underline cursor-pointer"
              >
                Browse 20 Items
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {featuredProducts.map((p) => (
                <div
                  key={p.id}
                  onClick={() => navigate('/shop')}
                  className="cursor-pointer group"
                >
                  <ResilientImage src={p.imageUrl} alt={p.title} className="w-full h-28 object-cover rounded-xl" />
                  <h3 className="text-xs font-semibold mt-2 group-hover:underline line-clamp-2">{p.title}</h3>
                  <p className="font-stamp text-xs text-[#D4A33A] mt-1">
                    {formatMoney(p.priceMinor, p.currency, currency)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#232018] border border-[#E06D53]/35 p-5 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-[#E06D53] shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed">
              <strong className="block text-sm font-semibold">Country Travel Advisories & Wildlife Ethics</strong>
              <span className="text-[#C8C5BA]">
                South Sudan (Boma–Badingilo & Sudd) expeditions are strictly expert-led and admin-vetted. Rhino & pangolin sightings are automatically blurred and delayed 48 hours publicly.
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
