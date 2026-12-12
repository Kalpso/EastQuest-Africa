import React, { useState } from 'react';
import {
  Compass,
  Map as MapIcon,
  Award,
  Users,
  Menu,
  X,
  Download,
  WifiOff,
  Sun,
  Sparkles,
  Camera,
  ShoppingBag,
  Trophy,
  BookOpen,
  Settings,
  ShieldCheck,
  Briefcase,
  Store,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { usePWAInstall, useOnlineStatus } from '../hooks/usePWAInstall.ts';
import type { Currency, Language } from '../shared/types.ts';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    data,
    route,
    navigate,
    currency,
    setCurrency,
    language,
    setLanguage,
    liteMode,
    toggleLiteMode,
    switchUser,
    toast,
    levelUpBanner,
    dismissLevelUp,
    cart,
  } = useApp();

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const isOnline = useOnlineStatus();
  const [menuOpen, setMenuOpen] = useState(false);
  const [iosModal, setIosModal] = useState(false);

  const navLinkClass = (path: string) =>
    `whitespace-nowrap shrink-0 text-sm font-medium transition-colors pb-0.5 ${
      route === path || (path !== '/' && route.startsWith(path))
        ? 'text-[#D4A33A] border-b-2 border-[#D4A33A]'
        : 'text-[#C8C5BA] hover:text-[#F3EFE4]'
    }`;

  const mobileRoutes = [
    { label: 'Explorer Quiz', path: '/quiz', icon: Sparkles },
    { label: 'Hidden Gems', path: '/gems', icon: Compass },
    { label: 'Cultural Hosts', path: '/culture', icon: Users },
    { label: 'Extreme Adventures', path: '/extreme', icon: Award },
    { label: 'Live Migration', path: '/migration', icon: MapIcon },
    { label: 'Safari Assistant', path: '/assistant', icon: Sparkles },
    { label: 'Wildlife ID', path: '/identify', icon: Camera },
    { label: 'Sunrise & Sunset', path: '/sun', icon: Sun },
    { label: 'Adventure Shop', path: '/shop', icon: ShoppingBag },
    { label: 'Leaderboards', path: '/leaderboard', icon: Trophy },
    { label: 'Rewards & Perks', path: '/rewards', icon: Award },
    { label: 'Field Journal', path: '/journal', icon: BookOpen },
    { label: 'My Bookings & Trips', path: '/bookings', icon: Briefcase },
    { label: 'Settings & Privacy', path: '/settings', icon: Settings },
    { label: 'Guide Portal', path: '/guide/dashboard', icon: Compass },
    { label: 'Vendor Portal', path: '/vendor/dashboard', icon: Store },
    { label: 'Admin Steward', path: '/admin', icon: ShieldCheck },
  ];

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#121411] topo-bg text-[#F3EFE4] pb-20 md:pb-0">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 h-14 bg-[#121411]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand wordmark */}
          <button
            type="button"
            onClick={() => navigate('/')}
            className="font-editorial text-xl font-bold tracking-tight text-[#F3EFE4] whitespace-nowrap shrink-0 cursor-pointer"
          >
            EastQuest
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-6">
            <button type="button" onClick={() => navigate('/explore')} className={navLinkClass('/explore')}>
              Explore
            </button>
            <button type="button" onClick={() => navigate('/migration')} className={navLinkClass('/migration')}>
              Migration
            </button>
            <button type="button" onClick={() => navigate('/guides')} className={navLinkClass('/guides')}>
              Guides
            </button>
            <button type="button" onClick={() => navigate('/challenges')} className={navLinkClass('/challenges')}>
              Challenges
            </button>
            <button type="button" onClick={() => navigate('/shop')} className={navLinkClass('/shop')}>
              Shop{cartCount > 0 ? ` (${cartCount})` : ''}
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/passport')}
              className="px-4 py-2 min-h-[40px] rounded-lg bg-[#1B4332] hover:bg-[#143326] text-[#FAF8F3] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              Passport
            </button>
          </div>
        </div>
      </header>

      {/* Main Content with unified #121411 topographic backdrop */}
      <main className="flex-1 bg-[#121411] topo-bg">{children}</main>

      {/* Quiet Editorial Footer with Workspace Controls, Role Switcher, Currency, Language, PWA */}
      <footer className="border-t border-white/10 bg-[#171915] mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <p className="font-editorial text-lg font-bold text-[#D4A33A]">
              EastQuest Africa
            </p>
            <p className="mt-2 text-sm text-[#B4B0A4] leading-relaxed">
              Earn Your Adventure Across East Africa. Community-first wildlife conservation, verified expedition stamps, and local hero guides across 6 nations.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {!isInstalled && isInstallable && (
                <button
                  type="button"
                  onClick={install}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg bg-[#1B4332] text-[#FAF8F3] text-xs font-medium"
                >
                  <Download className="w-3.5 h-3.5" /> Install App
                </button>
              )}
              {!isInstalled && isIOS && (
                <button
                  type="button"
                  onClick={() => setIosModal(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-white/20 text-xs font-medium"
                >
                  <Download className="w-3.5 h-3.5" /> Install on iOS
                </button>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-[#B4B0A4]">
              Discovery & AI Tools
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><button type="button" onClick={() => navigate('/gems')} className="hover:underline">Hidden Gems Engine</button></li>
              <li><button type="button" onClick={() => navigate('/quiz')} className="hover:underline">Explorer Matchmaking Quiz</button></li>
              <li><button type="button" onClick={() => navigate('/assistant')} className="hover:underline">Safari AI Assistant</button></li>
              <li><button type="button" onClick={() => navigate('/identify')} className="hover:underline">Wildlife Identifier</button></li>
              <li><button type="button" onClick={() => navigate('/sun')} className="hover:underline">Sunrise & Sunset Compass</button></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-[#B4B0A4]">
              Experiences & Community
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><button type="button" onClick={() => navigate('/culture')} className="hover:underline">Cultural & Community Hosts</button></li>
              <li><button type="button" onClick={() => navigate('/extreme')} className="hover:underline">Extreme Adventures</button></li>
              <li><button type="button" onClick={() => navigate('/leaderboard')} className="hover:underline">Leaderboards</button></li>
              <li><button type="button" onClick={() => navigate('/rewards')} className="hover:underline">Rewards & Coupons</button></li>
              <li><button type="button" onClick={() => navigate('/journal')} className="hover:underline">Trip Journals & Spotted</button></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-[#B4B0A4]">
              Preferences & Portals
            </h3>
            <div className="mt-3 space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <label className="text-xs text-[#B4B0A4]">Currency</label>
                <select
                  aria-label="Currency selector"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as Currency)}
                  className="px-2 py-1.5 rounded-md border border-white/15 bg-[#1E211B] text-xs font-stamp"
                >
                  <option value="KES">KES</option>
                  <option value="TZS">TZS</option>
                  <option value="UGX">UGX</option>
                  <option value="RWF">RWF</option>
                  <option value="USD">USD</option>
                </select>

                <label className="text-xs text-[#B4B0A4] ml-2">Lang</label>
                <select
                  aria-label="Language selector"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as Language)}
                  className="px-2 py-1.5 rounded-md border border-white/15 bg-[#1E211B] text-xs"
                >
                  <option value="en">EN</option>
                  <option value="sw">SW</option>
                  <option value="fr">FR</option>
                </select>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={toggleLiteMode}
                  className={`px-3 py-1.5 rounded-md border text-xs cursor-pointer ${
                    liteMode
                      ? 'bg-[#D4A33A] text-[#1C1D1A] border-[#D4A33A] font-semibold'
                      : 'border-white/15'
                  }`}
                >
                  {liteMode ? 'Lite Mode: On' : 'Lite Mode'}
                </button>
              </div>

              {data?.allDemoUsers && (
                <div>
                  <label className="block text-xs text-[#B4B0A4] mb-1">
                    Active Account Role
                  </label>
                  <select
                    aria-label="Demo role switcher"
                    value={data.currentUser.id}
                    onChange={(e) => switchUser(e.target.value)}
                    className="w-full px-2 py-1.5 rounded-md border border-white/15 bg-[#1E211B] text-[#F3EFE4] text-xs"
                  >
                    {data.allDemoUsers.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.role})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-1 text-xs">
                <button type="button" onClick={() => navigate('/guide/dashboard')} className="hover:underline">Guide Portal</button>
                <button type="button" onClick={() => navigate('/vendor/dashboard')} className="hover:underline">Vendor Portal</button>
                <button type="button" onClick={() => navigate('/admin')} className="hover:underline">Admin</button>
                <button type="button" onClick={() => navigate('/settings')} className="hover:underline">Privacy / DPA</button>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 px-4 sm:px-6 text-xs text-[#9A968A] max-w-7xl mx-auto flex flex-col sm:flex-row justify-between gap-2">
          <span>EastQuest Africa · Kenya Data Protection Act 2019 & GDPR Compliant</span>
          <span>Kenya · Tanzania · Uganda · Rwanda · Burundi · South Sudan (Expert-Led Only)</span>
        </div>
      </footer>

      {/* Mobile Fixed Thumb-Zone Bottom Bar (<= 15% mobile height) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-[#121411]/95 backdrop-blur-md border-t border-white/10 grid grid-cols-5 items-center"
      >
        <button
          type="button"
          onClick={() => navigate('/')}
          className={`flex flex-col items-center justify-center min-h-[44px] text-[10px] font-medium ${
            route === '/' ? 'text-[#1B4332] dark:text-[#D4A33A]' : 'text-[#4A4D45] dark:text-[#B4B0A4]'
          }`}
        >
          <Compass className="w-5 h-5 mb-0.5" />
          Home
        </button>
        <button
          type="button"
          onClick={() => navigate('/explore')}
          className={`flex flex-col items-center justify-center min-h-[44px] text-[10px] font-medium ${
            route.startsWith('/explore') || route.startsWith('/gems') ? 'text-[#1B4332] dark:text-[#D4A33A]' : 'text-[#4A4D45] dark:text-[#B4B0A4]'
          }`}
        >
          <MapIcon className="w-5 h-5 mb-0.5" />
          Explore
        </button>
        <button
          type="button"
          onClick={() => navigate('/passport')}
          className={`flex flex-col items-center justify-center min-h-[44px] text-[10px] font-medium ${
            route.startsWith('/passport') ? 'text-[#1B4332] dark:text-[#D4A33A]' : 'text-[#4A4D45] dark:text-[#B4B0A4]'
          }`}
        >
          <Award className="w-5 h-5 mb-0.5" />
          Passport
        </button>
        <button
          type="button"
          onClick={() => navigate('/guides')}
          className={`flex flex-col items-center justify-center min-h-[44px] text-[10px] font-medium ${
            route.startsWith('/guides') ? 'text-[#1B4332] dark:text-[#D4A33A]' : 'text-[#4A4D45] dark:text-[#B4B0A4]'
          }`}
        >
          <Users className="w-5 h-5 mb-0.5" />
          Guides
        </button>
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className="flex flex-col items-center justify-center min-h-[44px] text-[10px] font-medium text-[#4A4D45] dark:text-[#B4B0A4]"
        >
          <Menu className="w-5 h-5 mb-0.5" />
          More
        </button>
      </nav>

      {/* Mobile More Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end md:items-center justify-center">
          <div className="w-full max-w-md max-h-[85vh] overflow-y-auto rounded-t-3xl md:rounded-2xl bg-[#191B17] p-5 border border-white/10">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <span className="font-editorial text-lg font-semibold">Expedition Directory</span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg"
                aria-label="Close directory"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {mobileRoutes.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => {
                      navigate(item.path);
                      setMenuOpen(false);
                    }}
                    className="flex items-center gap-2.5 p-3 min-h-[44px] rounded-xl border border-white/10 text-left text-xs font-medium hover:bg-[#23261F]"
                  >
                    <Icon className="w-4 h-4 text-[#D4A33A] shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* iOS Install Modal */}
      {iosModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-[#1D201A] p-6 border border-white/15">
            <h3 className="font-editorial text-lg font-semibold">Install EastQuest on iOS</h3>
            <p className="mt-2 text-sm text-[#C8C5BA]">
              1. Tap the <strong>Share</strong> icon in Safari.<br />
              2. Scroll and tap <strong>Add to Home Screen</strong> for offline field maps and passport stamps.
            </p>
            <button
              type="button"
              onClick={() => setIosModal(false)}
              className="mt-4 w-full py-2.5 rounded-lg bg-[#1B4332] text-white text-sm font-medium"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Offline Banner */}
      {!isOnline && (
        <div className="fixed bottom-16 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-[#E06D53] px-3 py-2 text-xs font-medium text-white shadow-lg">
          <WifiOff className="w-4 h-4" />
          Offline Mode — Cached passport & SunCalc available
        </div>
      )}

      {/* Toast Feedback */}
      {toast && (
        <div className="fixed bottom-16 md:bottom-6 right-4 z-50 max-w-sm rounded-xl bg-[#1E211B] border border-[#D4A33A]/40 text-[#F3EFE4] px-4 py-3 text-xs font-medium shadow-xl">
          {toast}
        </div>
      )}

      {/* Level-Up Celebration Modal */}
      {levelUpBanner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl paper-grain border-2 border-[#D4A33A] p-7 text-center shadow-2xl">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#1B4332] text-[#D4A33A] flex items-center justify-center mb-4">
              <Award className="w-8 h-8" />
            </div>
            <p className="font-stamp text-xs tracking-widest text-[#D4A33A]">
              PASSPORT RANK UNLOCKED
            </p>
            <h2 className="font-editorial text-3xl font-bold mt-2">{levelUpBanner}</h2>
            <p className="mt-3 text-sm text-[#C8C5BA]">
              Your verified field credentials unlocked new partner guide discounts, custom passport perks, and priority golden-hour alerts.
            </p>
            <div className="mt-6 flex gap-3 justify-center">
              <button
                type="button"
                onClick={() => {
                  dismissLevelUp();
                  navigate('/rewards');
                }}
                className="px-5 py-2.5 rounded-lg bg-[#1B4332] text-white text-sm font-medium"
              >
                View Unlocked Perks
              </button>
              <button
                type="button"
                onClick={dismissLevelUp}
                className="px-5 py-2.5 rounded-lg border border-white/20 text-sm font-medium"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
