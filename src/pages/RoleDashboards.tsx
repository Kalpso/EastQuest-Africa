import React, { useState } from 'react';
import QRCode from 'qrcode';
import { Download, ShieldCheck, QrCode, CheckCircle2, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { formatMoney } from '../shared/utils.ts';
import type { Country, Product } from '../shared/types.ts';

export const BookingsTripsPage: React.FC = () => {
  const { data, currency, apiFetch, refresh, showToast, navigate } = useApp();
  if (!data) return null;

  const handleCancel = async (bookingId: string) => {
    try {
      const res = await apiFetch(`/api/bookings/${bookingId}/cancel`, { method: 'POST' });
      await refresh();
      showToast(res.policyNote);
    } catch (err: any) {
      showToast(err.message);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <span className="font-stamp text-xs text-[#D4A33A]">MY EXPEDITIONS</span>
        <h1 className="font-editorial text-3xl font-bold mt-1 text-[#F3EFE4]">Bookings & Saved Trips</h1>
      </div>

      <section className="space-y-4">
        <h2 className="font-editorial text-2xl font-bold text-[#F3EFE4]">Confirmed & Deposit Bookings</h2>
        {data.bookings.length === 0 ? (
          <div className="p-6 rounded-2xl bg-[#1B1E18] border border-white/10 text-sm text-[#B4B0A4]">
            No bookings yet.{' '}
            <button type="button" onClick={() => navigate('/guides')} className="underline font-semibold text-[#D4A33A] cursor-pointer">
              Browse Local Hero Guides
            </button>
          </div>
        ) : (
          data.bookings.map((b) => {
            const exp = data.experiences.find((e) => e.id === b.experienceId);
            const guide = data.guides.find((g) => g.id === b.guideId);
            return (
              <div key={b.id} className="rounded-2xl bg-[#1B1E18] border border-white/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="font-stamp text-xs text-[#D4A33A]">
                    {b.id} · {b.status} · Start {b.startDate}
                  </div>
                  <h3 className="font-editorial text-xl font-bold mt-1 text-[#F3EFE4]">{exp?.title || 'Expedition'}</h3>
                  <p className="text-xs text-[#B4B0A4]">
                    Guide: {guide?.name} · {b.guests} guest(s) · Deposit {formatMoney(b.depositMinor, b.currency, currency)} · Balance {formatMoney(b.balanceMinor, b.currency, currency)}
                  </p>
                </div>
                {b.status !== 'CANCELLED' && b.status !== 'COMPLETED' && (
                  <button
                    type="button"
                    onClick={() => handleCancel(b.id)}
                    className="px-3.5 py-2 rounded-lg border border-[#E06D53] text-[#E06D53] text-xs font-medium cursor-pointer"
                  >
                    Cancel (Refund Engine)
                  </button>
                )}
              </div>
            );
          })
        )}
      </section>

      {data.savedItineraries.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-editorial text-2xl font-bold text-[#F3EFE4]">Saved AI Safari Plans</h2>
          {data.savedItineraries.map((it) => (
            <div key={it.id} className="rounded-2xl bg-[#1B1E18] border border-white/10 p-5">
              <div className="font-stamp text-xs text-[#D4A33A]">{it.countryCode} · {it.days} Days</div>
              <h3 className="font-editorial text-xl font-bold mt-1 text-[#F3EFE4]">{it.title}</h3>
              <p className="text-xs text-[#B4B0A4] mt-1">
                Guide: {it.recommendedGuideName} · Est Total: {formatMoney(it.budgetSummary.totalMinor, it.budgetSummary.currency, currency)}
              </p>
            </div>
          ))}
        </section>
      )}
    </div>
  );
};

export const SettingsPrivacyPage: React.FC = () => {
  const { data, currency, setCurrency, language, setLanguage, liteMode, toggleLiteMode, apiFetch, showToast } = useApp();

  if (!data) return null;

  const handleExportDpa = async () => {
    const exported = await apiFetch('/api/privacy/export');
    const blob = new Blob([JSON.stringify(exported, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eastquest-dpa2019-export-${data.currentUser.handle}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded personal data archive (Kenya DPA 2019)');
  };

  const handleDeleteRequest = async () => {
    const res = await apiFetch('/api/privacy/delete', { method: 'POST' });
    showToast(res.message);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <h1 className="font-editorial text-3xl font-bold text-[#F3EFE4]">Settings & Data Protection</h1>

      <div className="rounded-2xl bg-[#1B1E18] border border-white/10 p-6 space-y-4 text-sm text-[#F3EFE4]">
        <div className="flex items-center justify-between">
          <span>Display Currency</span>
          <select value={currency} onChange={(e) => setCurrency(e.target.value as any)} className="px-3 py-1.5 rounded-lg border border-white/15 text-xs font-stamp bg-[#1E211B] text-[#F3EFE4]">
            {['KES', 'TZS', 'UGX', 'RWF', 'USD'].map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="flex items-center justify-between">
          <span>Language (EN / SW / FR)</span>
          <select value={language} onChange={(e) => setLanguage(e.target.value as any)} className="px-3 py-1.5 rounded-lg border border-white/15 text-xs bg-[#1E211B] text-[#F3EFE4]">
            <option value="en">English</option>
            <option value="sw">Kiswahili</option>
            <option value="fr">Français</option>
          </select>
        </div>
        <div className="flex items-center justify-between">
          <span>Night Camp Dark Theme</span>
          <span className="font-stamp text-xs text-[#D4A33A]">Always Active</span>
        </div>
        <div className="flex items-center justify-between">
          <span>Low-Bandwidth Lite Mode (Saves 85% Data)</span>
          <button type="button" onClick={toggleLiteMode} className="px-3.5 py-1.5 rounded-lg border border-white/15 bg-[#1E211B] text-[#F3EFE4] text-xs font-medium cursor-pointer">
            {liteMode ? 'Enabled' : 'Disabled'}
          </button>
        </div>
      </div>

      <div className="rounded-2xl bg-[#1B1E18] border border-white/10 p-6 space-y-3">
        <h2 className="font-editorial text-xl font-bold text-[#F3EFE4]">Kenya Data Protection Act 2019 & GDPR</h2>
        <p className="text-xs text-[#B4B0A4]">
          Location is requested solely when initiating a passport stamp check-in — never tracked in the background. Export your records or schedule deletion below.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <button type="button" onClick={handleExportDpa} className="px-4 py-2 rounded-lg bg-[#1B4332] hover:bg-[#245943] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
            <Download className="w-3.5 h-3.5" /> Export My Data (JSON)
          </button>
          <button type="button" onClick={handleDeleteRequest} className="px-4 py-2 rounded-lg border border-[#E06D53] text-[#E06D53] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
            <Trash2 className="w-3.5 h-3.5" /> Request Account Erasure
          </button>
        </div>
      </div>
    </div>
  );
};

export const GuidePortalPage: React.FC = () => {
  const { data, apiFetch, refresh, showToast, currency, switchUser } = useApp();
  const [selectedStampId, setSelectedStampId] = useState('stamp-big5-lion');
  const [qrToken, setQrToken] = useState<string | null>(null);
  const [qrImg, setQrImg] = useState<string | null>(null);

  if (!data) return null;

  const isGuideOrAdmin = data.currentUser.role === 'GUIDE' || data.currentUser.role === 'ADMIN' || data.currentUser.role === 'COMMUNITY_HOST';

  const handleGenerateQr = async () => {
    try {
      const res = await apiFetch('/api/guides/guide-juma/qr', {
        method: 'POST',
        body: JSON.stringify({ stampId: selectedStampId }),
      });
      setQrToken(res.token);
      const dataUrl = await QRCode.toDataURL(res.token, { width: 220, margin: 2 });
      setQrImg(dataUrl);
      showToast('Generated signed 24h stamp QR token');
    } catch (err: any) {
      showToast(err.message);
    }
  };

  const handlePayout = async () => {
    try {
      await apiFetch('/api/guide/payouts', {
        method: 'POST',
        body: JSON.stringify({ amountMinor: 2500000, currency: 'KES' }),
      });
      await refresh();
      showToast('Payout request submitted to ledger');
    } catch (err: any) {
      showToast(err.message);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-stamp text-xs text-[#D4A33A]">LOCAL HERO GUIDE PORTAL</span>
          <h1 className="font-editorial text-3xl font-bold mt-1 text-[#F3EFE4]">Guide Dashboard & Stamp QR</h1>
        </div>
        {!isGuideOrAdmin && (
          <button
            type="button"
            onClick={() => switchUser('user-juma')}
            className="px-4 py-2 rounded-lg bg-[#D4A33A] text-[#1C1D1A] text-xs font-semibold cursor-pointer"
          >
            Switch to Guide Account (Juma)
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#1B1E18] border border-white/10 p-6 space-y-4">
          <h2 className="font-editorial text-xl font-bold inline-flex items-center gap-2 text-[#F3EFE4]">
            <QrCode className="w-5 h-5 text-[#D4A33A]" /> Issue Traveler Stamp QR
          </h2>
          <select
            aria-label="Select stamp for QR code"
            value={selectedStampId}
            onChange={(e) => setSelectedStampId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-white/15 text-xs bg-[#1E211B] text-[#F3EFE4]"
          >
            {data.stamps.slice(0, 20).map((s) => (
              <option key={s.id} value={s.id}>{s.title} ({s.countryCode})</option>
            ))}
          </select>
          <button
            type="button"
            disabled={!isGuideOrAdmin}
            onClick={handleGenerateQr}
            className="px-4 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#245943] text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            Generate Signed QR Code
          </button>
          {qrImg && (
            <div className="p-4 rounded-xl bg-[#151713] border border-white/10 text-center space-y-2">
              <img src={qrImg} alt="Signed Stamp QR" className="mx-auto rounded-lg" />
              <p className="font-stamp text-[11px] break-all text-[#B4B0A4]">{qrToken}</p>
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-[#1B1E18] border border-white/10 p-6 space-y-4">
          <h2 className="font-editorial text-xl font-bold text-[#F3EFE4]">Earnings & Payout Ledger</h2>
          <p className="text-xs text-[#B4B0A4]">
            Confirmed bookings trigger automatic payout eligibility minus platform category commission.
          </p>
          <button
            type="button"
            disabled={!isGuideOrAdmin}
            onClick={handlePayout}
            className="px-4 py-2.5 rounded-xl border border-[#D4A33A]/50 text-[#D4A33A] hover:bg-[#D4A33A]/10 text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            Request Payout (KES 25,000)
          </button>
          <div className="divide-y divide-white/10 text-xs">
            {data.payouts.map((p) => (
              <div key={p.id} className="py-2 flex justify-between font-stamp tabular-nums text-[#C8C5BA]">
                <span>{p.id} · {p.status}</span>
                <span>{formatMoney(p.amountMinor, p.currency, currency)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const VendorPortalPage: React.FC = () => {
  const { data, apiFetch, refresh, showToast, switchUser } = useApp();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Product['category']>('Handmade Crafts');
  const [countryCode, setCountryCode] = useState<Country['code']>('KE');
  const [priceKes, setPriceKes] = useState('4500');
  const [desc, setDesc] = useState('');

  if (!data) return null;
  const isVendor = data.currentUser.role === 'VENDOR' || data.currentUser.role === 'ADMIN';

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/vendor/products', {
        method: 'POST',
        body: JSON.stringify({
          title,
          category,
          countryCode,
          priceMinor: Number(priceKes) * 100,
          currency: 'KES',
          madeInEastAfrica: true,
          description: desc,
        }),
      });
      setTitle('');
      setDesc('');
      await refresh();
      showToast('Product published to Adventure Marketplace');
    } catch (err: any) {
      showToast(err.message);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-stamp text-xs text-[#D4A33A]">MADE IN EAST AFRICA VENDOR PORTAL</span>
          <h1 className="font-editorial text-3xl font-bold mt-1 text-[#F3EFE4]">Vendor Dashboard</h1>
        </div>
        {!isVendor && (
          <button type="button" onClick={() => switchUser('user-kibo')} className="px-4 py-2 rounded-lg bg-[#D4A33A] text-[#1C1D1A] text-xs font-semibold cursor-pointer">
            Switch to Vendor Account
          </button>
        )}
      </div>

      <form onSubmit={handleAddProduct} className="rounded-2xl bg-[#1B1E18] border border-white/10 p-6 space-y-3">
        <h2 className="font-editorial text-xl font-bold text-[#F3EFE4]">List New Gear or Craft</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Product title" className="px-3 py-2 rounded-lg border border-white/15 text-xs bg-[#1E211B] text-[#F3EFE4]" />
          <select aria-label="Product category" value={category} onChange={(e) => setCategory(e.target.value as any)} className="px-3 py-2 rounded-lg border border-white/15 text-xs bg-[#1E211B] text-[#F3EFE4]">
            <option value="Handmade Crafts">Handmade Crafts</option>
            <option value="Safari Gear">Safari Gear</option>
            <option value="Travel Packages">Travel Packages</option>
            <option value="Photography Tours">Photography Tours</option>
          </select>
          <input type="number" required value={priceKes} onChange={(e) => setPriceKes(e.target.value)} placeholder="Price (KES)" className="px-3 py-2 rounded-lg border border-white/15 text-xs font-stamp bg-[#1E211B] text-[#F3EFE4]" />
        </div>
        <input type="text" required value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Craft provenance & materials..." className="w-full px-3 py-2 rounded-lg border border-white/15 text-xs bg-[#1E211B] text-[#F3EFE4]" />
        <button type="submit" disabled={!isVendor} className="px-4 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#245943] text-white text-xs font-semibold disabled:opacity-40 cursor-pointer">
          Publish Listing
        </button>
      </form>
    </div>
  );
};

export const AdminPage: React.FC = () => {
  const { data, apiFetch, refresh, showToast, switchUser } = useApp();
  if (!data) return null;

  const isAdmin = data.currentUser.role === 'ADMIN';
  const pendingSightings = data.sightings.filter((s) => s.moderationStatus === 'PENDING');

  const handleModerate = async (id: string, status: 'APPROVED' | 'FLAGGED') => {
    await apiFetch(`/api/admin/sightings/${id}/moderate`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    });
    await refresh();
    showToast(`Sighting ${status}`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-stamp text-xs text-[#D4A33A]">STEWARD GOVERNANCE & MODERATION</span>
          <h1 className="font-editorial text-3xl font-bold mt-1 text-[#F3EFE4]">Admin Control Center</h1>
        </div>
        {!isAdmin && (
          <button type="button" onClick={() => switchUser('user-admin')} className="px-4 py-2 rounded-lg bg-[#D4A33A] text-[#1C1D1A] text-xs font-semibold cursor-pointer">
            Switch to Admin Account
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-stamp tabular-nums text-[#F3EFE4]">
        <div className="p-4 rounded-xl bg-[#1B1E18] border border-white/10">Destinations: {data.destinations.length}</div>
        <div className="p-4 rounded-xl bg-[#1B1E18] border border-white/10">Sightings: {data.sightings.length}</div>
        <div className="p-4 rounded-xl bg-[#1B1E18] border border-white/10">Pending Queue: {pendingSightings.length}</div>
        <div className="p-4 rounded-xl bg-[#1B1E18] border border-white/10">Audit Logs: {data.auditLogs.length}</div>
      </div>

      <section className="rounded-2xl bg-[#1B1E18] border border-white/10 p-6 space-y-3">
        <h2 className="font-editorial text-xl font-bold inline-flex items-center gap-2 text-[#F3EFE4]">
          <ShieldCheck className="w-5 h-5 text-[#D4A33A]" /> Sighting Moderation Queue
        </h2>
        {pendingSightings.length === 0 ? (
          <p className="text-xs text-[#B4B0A4]">Queue is clear (or switch to Admin role to inspect).</p>
        ) : (
          pendingSightings.map((s) => (
            <div key={s.id} className="p-3 rounded-xl bg-[#151713] border border-white/5 flex items-center justify-between text-xs text-[#C8C5BA]">
              <span><strong className="text-[#F3EFE4]">{s.speciesName}</strong> · {s.area} · {s.notes}</span>
              <div className="flex gap-2">
                <button type="button" onClick={() => handleModerate(s.id, 'APPROVED')} className="px-3 py-1 rounded bg-[#1B4332] text-white cursor-pointer">Approve</button>
                <button type="button" onClick={() => handleModerate(s.id, 'FLAGGED')} className="px-3 py-1 rounded bg-[#E06D53] text-white cursor-pointer">Flag</button>
              </div>
            </div>
          ))
        )}
      </section>

      {isAdmin && (
        <section className="rounded-2xl bg-[#1B1E18] border border-white/10 p-6 space-y-2">
          <h2 className="font-editorial text-xl font-bold text-[#F3EFE4]">Audit Log Ledger</h2>
          {data.auditLogs.slice(0, 10).map((log) => (
            <div key={log.id} className="text-xs font-stamp py-1.5 border-b border-white/10 flex justify-between gap-4 text-[#B4B0A4]">
              <span>{log.action} · {log.details}</span>
              <span className="shrink-0">{new Date(log.createdAt).toLocaleString()}</span>
            </div>
          ))}
        </section>
      )}
    </div>
  );
};
