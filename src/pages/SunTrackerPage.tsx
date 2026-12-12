import React, { useState } from 'react';
import { Sun, Compass, Bell } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { computeSunTimes } from '../shared/utils.ts';

export const SunTrackerPage: React.FC = () => {
  const { data, showToast } = useApp();
  const [selectedDestId, setSelectedDestId] = useState<string>('dest-mara');
  const [dateStr, setDateStr] = useState<string>(new Date().toISOString().slice(0, 10));
  const [alertsEnabled, setAlertsEnabled] = useState<boolean>(true);

  if (!data) return null;

  const dest = data.destinations.find((d) => d.id === selectedDestId) ?? data.destinations[0];
  const sun = computeSunTimes(dest.lat, dest.lng, new Date(`${dateStr}T12:00:00Z`));

  const fmtTime = (iso: string) =>
    new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <span className="font-stamp text-xs text-[#D4A33A]">
          OFFLINE SUNCALC SOLAR ENGINE · ZERO API REQUIRED
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold mt-1">
          Sunrise-to-Sunset & Golden Hour Compass
        </h1>
        <p className="text-sm text-[#B4B0A4] mt-1">
          Exact solar windows and recommended camera compass bearings calculated offline for every EastQuest destination.
        </p>
      </div>

      <div className="rounded-2xl bg-[#1B1E18] border border-white/10 overflow-hidden">
        <div className="relative h-44 w-full">
          <ResilientImage
            src={dest.imageUrl}
            alt={`${dest.name} golden hour landscape`}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1B1E18] via-[#1B1E18]/35 to-transparent flex flex-col justify-end p-5">
            <span className="font-stamp text-xs text-[#D4A33A]">{dest.countryCode} · {dest.region} · {dest.elevationMeters}m</span>
            <h2 className="font-editorial text-2xl font-bold text-[#F3EFE4]">{dest.name}</h2>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Destination</label>
                <select
                  value={dest.id}
                  onChange={(e) => setSelectedDestId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-white/20 bg-[#1E211B] text-[#F3EFE4] text-xs"
                >
                  {data.destinations.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.countryCode})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Date</label>
                <input
                  type="date"
                  value={dateStr}
                  onChange={(e) => setDateStr(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-white/20 bg-[#1E211B] text-[#F3EFE4] font-stamp text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-stamp">
              <div className="p-3 rounded-xl bg-[#151713] border border-white/10">
                <span className="text-[#9A968A] block">Blue Hour AM</span>
                <span className="text-base font-bold tabular-nums">{fmtTime(sun.blueHourMorningStart)}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#151713] border border-white/10">
                <span className="text-[#9A968A] block">Sunrise</span>
                <span className="text-base font-bold text-[#D4A33A] tabular-nums">{fmtTime(sun.sunrise)}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#151713] border border-white/10">
                <span className="text-[#9A968A] block">Morning Gold End</span>
                <span className="text-base font-bold tabular-nums">{fmtTime(sun.goldenHourMorningEnd)}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#151713] border border-white/10">
                <span className="text-[#9A968A] block">Evening Gold Start</span>
                <span className="text-base font-bold text-[#E06D53] tabular-nums">{fmtTime(sun.goldenHourEveningStart)}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#151713] border border-white/10">
                <span className="text-[#9A968A] block">Sunset</span>
                <span className="text-base font-bold text-[#E06D53] tabular-nums">{fmtTime(sun.sunset)}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#151713] border border-white/10">
                <span className="text-[#9A968A] block">Blue Hour PM</span>
                <span className="text-base font-bold tabular-nums">{fmtTime(sun.blueHourEveningEnd)}</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#232018] border border-white/10 text-xs space-y-1">
              <div className="font-semibold inline-flex items-center gap-1.5">
                <Sun className="w-4 h-4 text-[#D4A33A]" /> Location Photography Tip
              </div>
              <p className="text-[#B4B0A4]">{dest.photoTip}</p>
            </div>

            <button
              type="button"
              onClick={() => {
                setAlertsEnabled(!alertsEnabled);
                showToast(
                  !alertsEnabled
                    ? `Golden-hour push alert enabled for ${dest.name}`
                    : `Golden-hour alert paused for ${dest.name}`
                );
              }}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer ${
                alertsEnabled ? 'bg-[#1B4332] text-white' : 'border border-white/20 text-[#F3EFE4]'
              }`}
            >
              <Bell className="w-4 h-4" />
              {alertsEnabled ? 'Golden-Hour Alert Active (30m prior)' : 'Enable Golden-Hour Alert'}
            </button>
          </div>

          {/* Compass Bearing SVG */}
          <div className="md:col-span-5 flex flex-col items-center justify-center p-6 rounded-2xl bg-[#1B4332] text-[#FAF8F3] border border-[#D4A33A]/30">
            <span className="font-stamp text-xs text-[#D4A33A]">OPTIMAL PHOTO BEARING</span>
            <div className="relative w-48 h-48 my-4 rounded-full border-2 border-[#D4A33A]/50 flex items-center justify-center">
              <span className="absolute top-2 font-stamp text-xs">N 0°</span>
              <span className="absolute right-3 font-stamp text-xs">E</span>
              <span className="absolute bottom-2 font-stamp text-xs">S</span>
              <span className="absolute left-3 font-stamp text-xs">W</span>
              <div
                className="w-1 h-24 origin-bottom transition-transform duration-500"
                style={{
                  transform: `translateY(-50%) rotate(${dest.photoBearingDeg}deg)`,
                }}
              >
                <div className="w-3 h-16 -ml-1 bg-gradient-to-t from-[#FAF8F3] to-[#D4A33A] rounded-t-full" />
              </div>
              <Compass className="w-6 h-6 text-[#FAF8F3]" />
            </div>
            <span className="font-stamp text-2xl font-bold text-[#D4A33A] tabular-nums">
              {dest.photoBearingDeg}°
            </span>
            <span className="text-xs text-white/75 mt-1">
              Sunrise {sun.sunriseBearingDeg}° · Sunset {sun.sunsetBearingDeg}°
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
