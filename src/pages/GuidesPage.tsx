import React, { useState, useEffect } from 'react';
import { ShieldCheck, Star, Calendar, ArrowLeft, Smartphone, CreditCard, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { formatMoney } from '../shared/utils.ts';
import type { Guide, Experience, PaymentMethod } from '../shared/types.ts';

export const BookingDrawer: React.FC<{
  experience: Experience;
  guide: Guide;
  onClose: () => void;
}> = ({ experience, guide, onClose }) => {
  const { currency, apiFetch, refresh, showToast, navigate } = useApp();
  const [startDate, setStartDate] = useState(guide.availableDates[0] || '2026-11-25');
  const [guests, setGuests] = useState(2);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('MPESA_DARAJA');
  const [phoneNumber, setPhoneNumber] = useState('+254712345678');
  const [waiverSigned, setWaiverSigned] = useState(!experience.waiverRequired);
  const [submitting, setSubmitting] = useState(false);
  const [pendingPaymentId, setPendingPaymentId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  const totalMinor = experience.priceMinor * guests;
  const depositMinor = Math.round((totalMinor * experience.depositPercent) / 100);
  const balanceMinor = totalMinor - depositMinor;

  // Poll simulated STK push confirmation
  useEffect(() => {
    if (!pendingPaymentId) return;
    const timer = setInterval(async () => {
      try {
        const res = await apiFetch(`/api/payments/${pendingPaymentId}`);
        if (res.payment?.status === 'CONFIRMED') {
          setConfirmedRef(res.payment.reference);
          setPendingPaymentId(null);
          await refresh();
          showToast(`Payment confirmed (${res.payment.reference}) · +75 XP`);
        }
      } catch {
        // retry
      }
    }, 1500);
    return () => clearInterval(timer);
  }, [pendingPaymentId, apiFetch, refresh, showToast]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          experienceId: experience.id,
          startDate,
          guests,
          paymentMethod,
          phoneNumber,
          waiverSigned,
          idempotencyKey: `bk-${experience.id}-${Date.now()}`,
        }),
      });
      setStatusMessage(res.instructions);
      if (res.payment.status === 'CONFIRMED') {
        setConfirmedRef(res.payment.reference);
        await refresh();
      } else {
        setPendingPaymentId(res.payment.id);
      }
    } catch (err: any) {
      showToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-[#191B17] border border-white/15 p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="font-stamp text-xs text-[#D4A33A]">
              DIRECT GUIDE BOOKING · DEPOSIT NOW, BALANCE LATER
            </span>
            <h3 className="font-editorial text-2xl font-bold mt-1">{experience.title}</h3>
            <p className="text-xs text-[#B4B0A4] mt-0.5">
              Led by {guide.name} · {experience.durationDays} day(s)
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-xs underline">
            Close
          </button>
        </div>

        {confirmedRef ? (
          <div className="mt-6 p-5 rounded-xl bg-[#1B4332] text-[#FAF8F3] text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-[#D4A33A] mx-auto" />
            <h4 className="font-editorial text-2xl font-bold">Booking Confirmed</h4>
            <p className="font-stamp text-xs text-[#D4A33A]">RECEIPT: {confirmedRef}</p>
            <p className="text-xs text-white/80">
              Deposit received. Remaining balance ({formatMoney(balanceMinor, experience.currency, currency)}) due on arrival. Receipt logged for email & SMS.
            </p>
            <div className="pt-2 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/bookings');
                }}
                className="px-4 py-2 rounded-lg bg-[#D4A33A] text-[#1C1D1A] text-xs font-semibold"
              >
                View My Bookings
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/passport');
                }}
                className="px-4 py-2 rounded-lg border border-white/25 text-xs"
              >
                Verify Stamp via Booking
              </button>
            </div>
          </div>
        ) : pendingPaymentId ? (
          <div className="mt-6 p-6 rounded-xl bg-[#23261F] text-center space-y-3">
            <Smartphone className="w-8 h-8 text-[#D4A33A] mx-auto animate-pulse" />
            <h4 className="font-editorial text-xl font-bold">Awaiting Mobile Money PIN</h4>
            <p className="text-xs text-[#B4B0A4]">{statusMessage}</p>
            <p className="font-stamp text-[11px] text-[#D4A33A]">
              Confirming STK Push callback automatically in DEMO mode…
            </p>
          </div>
        ) : (
          <form onSubmit={handleBook} className="mt-5 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Start Date</label>
                <select
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-white/20 bg-[#1E211B] text-[#F3EFE4] text-xs font-stamp"
                >
                  {guide.availableDates.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Guests</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-lg border border-white/20 bg-[#1E211B] text-[#F3EFE4] text-xs font-stamp"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#1E211B] border border-white/10 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span>Total Expedition ({guests} guest{guests > 1 ? 's' : ''})</span>
                <span className="font-stamp">{formatMoney(totalMinor, experience.currency, currency)}</span>
              </div>
              <div className="flex justify-between font-semibold text-[#D4A33A]">
                <span>Deposit Due Now ({experience.depositPercent}%)</span>
                <span className="font-stamp">{formatMoney(depositMinor, experience.currency, currency)}</span>
              </div>
              <div className="flex justify-between text-[#B4B0A4]">
                <span>Balance Later (On Arrival)</span>
                <span className="font-stamp">{formatMoney(balanceMinor, experience.currency, currency)}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5">Payment Adapter</label>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ['MPESA_DARAJA', 'M-Pesa Daraja (STK)'],
                    ['CARD', 'Card (Flutterwave/Stripe)'],
                    ['MTN_MOMO', 'MTN MoMo'],
                    ['AIRTEL_MONEY', 'Airtel Money'],
                  ] as [PaymentMethod, string][]
                ).map(([code, label]) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setPaymentMethod(code)}
                    className={`p-2.5 rounded-lg border text-xs font-medium flex items-center gap-2 cursor-pointer ${
                      paymentMethod === code
                        ? 'bg-[#1B4332] text-white border-[#1B4332]'
                        : 'border-white/15'
                    }`}
                  >
                    {code === 'CARD' ? <CreditCard className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5" />}
                    <span className="truncate">{label}</span>
                  </button>
                ))}
              </div>
            </div>

            {paymentMethod !== 'CARD' && (
              <div>
                <label className="block text-xs font-medium mb-1">Mobile Money Phone Number</label>
                <input
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-white/20 bg-[#1E211B] text-[#F3EFE4] font-stamp text-xs"
                />
              </div>
            )}

            {experience.waiverRequired && (
              <label className="flex items-start gap-2.5 p-3 rounded-lg bg-[#232018] border border-white/10 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={waiverSigned}
                  onChange={(e) => setWaiverSigned(e.target.checked)}
                  className="mt-0.5"
                />
                <span>
                  <strong>E-Signed Safety Waiver:</strong> I acknowledge altitude/river/weather safety disclosures and agree to follow my certified guide’s instructions.
                </span>
              </label>
            )}

            <button
              type="submit"
              disabled={submitting || (experience.waiverRequired && !waiverSigned)}
              className="w-full py-3 rounded-xl bg-[#1B4332] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Dispatching...' : `Pay Deposit (${formatMoney(depositMinor, experience.currency, currency)})`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export const GuidesPage: React.FC<{ slug?: string }> = ({ slug }) => {
  const { data, currency, navigate, apiFetch, refresh, showToast } = useApp();
  const [countryFilter, setCountryFilter] = useState<string>('ALL');
  const [bookingExp, setBookingExp] = useState<{ exp: Experience; guide: Guide } | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  if (!data) return null;

  if (slug) {
    const guide = data.guides.find((g) => g.slug === slug) ?? data.guides[0];
    const guideExps = data.experiences.filter((e) => e.guideId === guide.id);
    const fallbackExp = guideExps[0] ?? data.experiences[0];
    const guideReviews = data.reviews.filter((r) => r.guideId === guide.id);
    const verifiedUserBooking = data.bookings.find(
      (b) => b.guideId === guide.id && b.userId === data.currentUser.id && (b.status === 'COMPLETED' || b.status === 'CONFIRMED')
    );

    const handleSubmitReview = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!verifiedUserBooking) return;
      try {
        await apiFetch('/api/reviews', {
          method: 'POST',
          body: JSON.stringify({
            bookingId: verifiedUserBooking.id,
            rating: reviewRating,
            comment: reviewComment,
          }),
        });
        setReviewComment('');
        await refresh();
        showToast('Verified review published (+40 XP)');
      } catch (err: any) {
        showToast(err.message);
      }
    };

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <button
          type="button"
          onClick={() => navigate('/guides')}
          className="inline-flex items-center gap-1.5 text-xs font-medium hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> All 25 Local Hero Guides
        </button>

        <section className="rounded-2xl bg-[#1B1E18] border border-white/10 p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-4">
            <ResilientImage
              src={guide.avatarUrl}
              alt={guide.name}
              className="w-full h-64 object-cover rounded-2xl border border-white/10"
            />
          </div>
          <div className="md:col-span-8 space-y-3">
            <div className="font-stamp text-xs text-[#D4A33A]">
              {guide.countryCode} · {guide.baseLocation} · ADVENTURE SCORE {guide.adventureScore}/100
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl font-bold">{guide.name}</h1>
            <p className="text-sm font-medium text-[#D4A33A]">{guide.specialty}</p>
            <p className="text-sm text-[#B4B0A4] leading-relaxed">{guide.bio}</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs font-stamp">
              <div><span className="text-[#9A968A] block">Trips</span>{guide.verifiedTripsCount}</div>
              <div><span className="text-[#9A968A] block">Response</span>{guide.responseTimeMins} min</div>
              <div><span className="text-[#9A968A] block">Repeat</span>{Math.round(guide.repeatBookingRate * 100)}%</div>
              <div><span className="text-[#9A968A] block">Daily Rate</span>{formatMoney(guide.dailyRateMinor, guide.currency, currency)}</div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3 text-xs">
              {guide.certifications.map((c) => (
                <span key={c.name} className="inline-flex items-center gap-1 text-[#D4A33A] font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" /> {c.name} ({c.issuer})
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Guide Field Adventure Gallery */}
        {guide.gallery && guide.gallery.length > 0 && (
          <section className="space-y-3">
            <span className="font-stamp text-xs text-[#D4A33A]">IN THE FIELD WITH {guide.name.split(' ')[0].toUpperCase()}</span>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {guide.gallery.map((imgUrl, idx) => (
                <div key={`${imgUrl}-${idx}`} className="relative h-32 rounded-xl overflow-hidden border border-white/10">
                  <ResilientImage
                    src={imgUrl}
                    alt={`${guide.name} expedition photo ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#121411]/70 via-transparent to-transparent" aria-hidden="true" />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Availability & Bookable Experiences */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-7 space-y-4">
            <h2 className="font-editorial text-2xl font-bold">Experiences Led by {guide.name.split(' ')[0]}</h2>
            {(guideExps.length > 0 ? guideExps : [fallbackExp]).map((exp) => (
              <div
                key={exp.id}
                className="rounded-2xl bg-[#1B1E18] border border-white/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="text-xs font-stamp text-[#D4A33A]">
                    {exp.category} · {exp.durationDays} Day(s) · {exp.depositPercent}% Deposit
                  </div>
                  <h3 className="font-editorial text-xl font-bold mt-1">{exp.title}</h3>
                  <p className="text-xs text-[#B4B0A4] mt-1">{exp.summary}</p>
                </div>
                <div className="shrink-0 text-right">
                  <div className="font-stamp font-bold text-base">
                    {formatMoney(exp.priceMinor, exp.currency, currency)}
                  </div>
                  <button
                    type="button"
                    onClick={() => setBookingExp({ exp, guide })}
                    className="mt-2 px-4 py-2 min-h-[40px] rounded-lg bg-[#1B4332] text-white text-xs font-semibold cursor-pointer"
                  >
                    Book Direct
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="md:col-span-5 rounded-2xl bg-[#1B1E18] border border-white/10 p-5 space-y-3">
            <div className="flex items-center gap-2 font-editorial text-xl font-bold">
              <Calendar className="w-5 h-5 text-[#D4A33A]" />
              Availability Dates
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs font-stamp">
              {guide.availableDates.map((d) => (
                <div key={d} className="p-2 rounded-lg bg-[#151713] border border-white/10">
                  {d} · Open
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Verified Booking Reviews Only */}
        <section className="rounded-2xl bg-[#1B1E18] border border-white/10 p-6 space-y-4">
          <h2 className="font-editorial text-2xl font-bold">Verified Traveler Reviews</h2>
          {guideReviews.length === 0 ? (
            <p className="text-xs text-[#B4B0A4]">
              Only travelers with a verified completed EastQuest booking can submit a review.
            </p>
          ) : (
            <div className="space-y-3">
              {guideReviews.map((r) => (
                <div key={r.id} className="p-4 rounded-xl bg-[#151713] border border-white/10 text-sm">
                  <div className="flex items-center justify-between text-xs font-stamp">
                    <span>{r.userName} · Verified Booking</span>
                    <span className="text-[#D4A33A]">★ {r.rating}/5</span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#B4B0A4]">{r.comment}</p>
                </div>
              ))}
            </div>
          )}

          {verifiedUserBooking && (
            <form onSubmit={handleSubmitReview} className="pt-3 border-t border-white/10 space-y-2">
              <div className="text-xs font-semibold">Write a verified review for {guide.name}</div>
              <div className="flex gap-2">
                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="px-2 py-1.5 rounded-lg border border-white/15 text-xs bg-[#1E211B] text-[#F3EFE4]"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>{n} Stars</option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your field experience..."
                  className="flex-1 px-3 py-1.5 rounded-lg border border-white/15 text-xs bg-[#1E211B] text-[#F3EFE4]"
                />
                <button type="submit" className="px-4 py-1.5 rounded-lg bg-[#1B4332] text-white text-xs font-semibold">
                  Post
                </button>
              </div>
            </form>
          )}
        </section>

        {bookingExp && (
          <BookingDrawer
            experience={bookingExp.exp}
            guide={bookingExp.guide}
            onClose={() => setBookingExp(null)}
          />
        )}
      </div>
    );
  }

  const filtered = data.guides.filter(
    (g) => countryFilter === 'ALL' || g.countryCode === countryFilter
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-stamp text-xs text-[#8C6B23] dark:text-[#D4A33A]">
            LOCAL HERO GUIDES · CERTIFIED NATURALISTS
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold mt-1">
            Book Verified Local Guides
          </h1>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['ALL', 'KE', 'TZ', 'UG', 'RW', 'BI', 'SS'].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCountryFilter(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-stamp border cursor-pointer ${
                countryFilter === c
                  ? 'bg-[#1B4332] text-white border-[#1B4332]'
                  : 'border-white/15 bg-[#1B1E18] text-[#F3EFE4]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((guide) => (
          <div
            key={guide.id}
            onClick={() => navigate(`/guides/${guide.slug}`)}
            className="rounded-2xl bg-[#1B1E18] border border-white/10 p-5 cursor-pointer hover:border-[#D4A33A]/60 transition-colors flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-3.5">
                <ResilientImage
                  src={guide.avatarUrl}
                  alt={guide.name}
                  className="w-16 h-16 rounded-xl object-cover shrink-0 border border-white/10"
                />
                <div>
                  <div className="text-xs font-stamp text-[#D4A33A]">
                    {guide.countryCode} · Score {guide.adventureScore}/100
                  </div>
                  <h2 className="font-editorial text-xl font-bold">{guide.name}</h2>
                  <p className="text-xs text-[#B4B0A4]">
                    {guide.baseLocation} · ★ {guide.rating} ({guide.reviewCount})
                  </p>
                </div>
              </div>
              <p className="mt-3 text-xs font-medium text-[#D4A33A]">{guide.specialty}</p>
              <p className="mt-1.5 text-xs text-[#B4B0A4] line-clamp-2">{guide.bio}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs font-stamp">
              <span>{guide.languages.slice(0, 3).join(' · ')}</span>
              <span className="font-semibold">{formatMoney(guide.dailyRateMinor, guide.currency, currency)}/day</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
