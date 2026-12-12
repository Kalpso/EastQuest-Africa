import React, { useState } from 'react';
import { ShoppingBag, Trash2, CheckCircle2, Award } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { formatMoney } from '../shared/utils.ts';
import type { PaymentMethod } from '../shared/types.ts';

export const ShopPage: React.FC = () => {
  const { data, currency, cart, addToCart, removeFromCart, clearCart, apiFetch, refresh, showToast } = useApp();
  const [cat, setCat] = useState<string>('ALL');
  const [madeInEaOnly, setMadeInEaOnly] = useState<boolean>(false);
  const [shippingZone, setShippingZone] = useState<string>('Kenya');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('MPESA_DARAJA');
  const [phone, setPhone] = useState('+254712345678');
  const [checkingOut, setCheckingOut] = useState(false);

  if (!data) return null;

  const products = data.products.filter((p) => {
    if (cat !== 'ALL' && p.category !== cat) return false;
    if (madeInEaOnly && !p.madeInEastAfrica) return false;
    return true;
  });

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setCheckingOut(true);
    try {
      const res = await apiFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map((i) => ({ productId: i.product.id, qty: i.qty })),
          shippingZone,
          paymentMethod,
          phoneNumber: phone,
          idempotencyKey: `ord-${Date.now()}`,
        }),
      });
      clearCart();
      await refresh();
      showToast(`Order ${res.order.id} placed · ${res.instructions}`);
    } catch (err: any) {
      showToast(err.message);
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-stamp text-xs text-[#D4A33A]">
            ADVENTURE MARKETPLACE · GEAR, CRAFTS & PACKAGES
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold mt-1 text-[#F3EFE4]">
            EastQuest Shop
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMadeInEaOnly(!madeInEaOnly)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer transition ${
              madeInEaOnly
                ? 'bg-[#1B4332] text-white border-[#1B4332]'
                : 'bg-[#1B1E18] text-[#B4B0A4] border-white/15 hover:border-white/30'
            }`}
          >
            Made in East Africa Only
          </button>
          <select
            aria-label="Product category"
            value={cat}
            onChange={(e) => setCat(e.target.value)}
            className="px-3 py-2 rounded-lg border border-white/15 bg-[#1B1E18] text-[#F3EFE4] text-xs"
          >
            <option value="ALL">All Categories (20)</option>
            <option value="Safari Gear">Safari Gear</option>
            <option value="Handmade Crafts">Handmade Crafts</option>
            <option value="Travel Packages">Travel Packages</option>
            <option value="Photography Tours">Photography Tours</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
          {products.map((p) => (
            <div
              key={p.id}
              className="rounded-2xl bg-[#1B1E18] border border-white/10 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative h-44 overflow-hidden">
                  <ResilientImage src={p.imageUrl} alt={p.title} className="w-full h-full object-cover" />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#1B1E18] via-transparent to-transparent"
                    aria-hidden="true"
                  />
                </div>
                <div className="p-4">
                  <div className="text-xs text-[#B4B0A4]">
                    <span>{p.countryCode}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{p.category}</span>
                    {p.madeInEastAfrica && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span className="text-[#D4A33A] font-semibold">Made in East Africa</span>
                      </>
                    )}
                  </div>
                  <h2 className="font-editorial text-lg font-bold mt-1 text-[#F3EFE4]">{p.title}</h2>
                  <p className="text-xs text-[#B4B0A4] mt-1">{p.description}</p>
                </div>
              </div>
              <div className="px-4 py-3 border-t border-white/10 flex items-center justify-between">
                <div>
                  <span className="font-stamp font-bold text-sm tabular-nums text-[#F3EFE4]">
                    {formatMoney(p.priceMinor, p.currency, currency)}
                  </span>
                  <span className="block text-[11px] text-[#9A968A]">{p.vendorName}</span>
                </div>
                <button
                  type="button"
                  onClick={() => addToCart(p)}
                  className="px-3.5 py-2 min-h-[40px] rounded-lg bg-[#1B4332] hover:bg-[#245943] text-white text-xs font-semibold cursor-pointer"
                >
                  Add to Pack
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Cart & Order Tracking Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl bg-[#1B1E18] border border-white/10 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-xl font-bold inline-flex items-center gap-2 text-[#F3EFE4]">
                <ShoppingBag className="w-5 h-5 text-[#D4A33A]" />
                Expedition Pack ({cart.reduce((s, i) => s + i.qty, 0)})
              </h2>
            </div>

            {cart.length === 0 ? (
              <p className="text-xs text-[#B4B0A4]">
                Your pack is empty. Add handcrafted crafts, safari optics, or travel packages.
              </p>
            ) : (
              <form onSubmit={handleCheckout} className="space-y-4">
                <div className="divide-y divide-white/10">
                  {cart.map((item) => (
                    <div key={item.product.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <p className="font-semibold text-[#F3EFE4]">{item.product.title}</p>
                        <p className="font-stamp tabular-nums text-[#B4B0A4]">
                          {item.qty} × {formatMoney(item.product.priceMinor, item.product.currency, currency)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.product.id)}
                        aria-label="Remove item"
                        className="p-1.5 text-[#E06D53] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1 text-[#C8C5BA]">Shipping Zone</label>
                  <select
                    value={shippingZone}
                    onChange={(e) => setShippingZone(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-white/15 text-xs bg-[#1E211B] text-[#F3EFE4]"
                  >
                    <option value="Kenya">Kenya (KES 850)</option>
                    <option value="Tanzania">Tanzania (KES 850)</option>
                    <option value="Uganda">Uganda (KES 850)</option>
                    <option value="Rwanda">Rwanda (KES 850)</option>
                    <option value="International Air">International Air (KES 3,500)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1 text-[#C8C5BA]">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full px-3 py-2 rounded-lg border border-white/15 text-xs bg-[#1E211B] text-[#F3EFE4]"
                  >
                    <option value="MPESA_DARAJA">M-Pesa Daraja (STK Push)</option>
                    <option value="CARD">Card (Flutterwave/Stripe)</option>
                    <option value="MTN_MOMO">MTN MoMo</option>
                    <option value="AIRTEL_MONEY">Airtel Money</option>
                  </select>
                </div>

                {paymentMethod !== 'CARD' && (
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-white/15 font-stamp text-xs bg-[#1E211B] text-[#F3EFE4]"
                  />
                )}

                <button
                  type="submit"
                  disabled={checkingOut}
                  className="w-full py-3 rounded-xl bg-[#1B4332] hover:bg-[#245943] text-white text-xs font-semibold cursor-pointer"
                >
                  {checkingOut ? 'Processing...' : 'Checkout Pack'}
                </button>
              </form>
            )}
          </div>

          {data.orders.length > 0 && (
            <div className="rounded-2xl bg-[#1B1E18] border border-white/10 p-5 space-y-3">
              <h3 className="font-editorial text-lg font-bold inline-flex items-center gap-1.5 text-[#F3EFE4]">
                <Award className="w-4 h-4 text-[#D4A33A]" /> Recent Orders
              </h3>
              {data.orders.slice(0, 4).map((o) => (
                <div key={o.id} className="text-xs p-3 rounded-xl bg-[#151713] border border-white/5 space-y-1">
                  <div className="flex justify-between font-stamp">
                    <span className="text-[#F3EFE4]">{o.id}</span>
                    <span className="text-[#D4A33A] inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> {o.status}
                    </span>
                  </div>
                  <div className="text-[#B4B0A4]">
                    {o.items.map((it) => `${it.qty}× ${it.title}`).join(', ')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
