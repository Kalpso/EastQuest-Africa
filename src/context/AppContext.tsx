import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type {
  Country,
  Destination,
  Stamp,
  UserStamp,
  XpEvent,
  Challenge,
  Guide,
  Experience,
  Product,
  Species,
  SightingReport,
  QuizQuestion,
  Reward,
  Review,
  Booking,
  Payment,
  Payout,
  Order,
  Coupon,
  SocialPost,
  AuditLog,
  User,
  Passport,
  Currency,
  Language,
  LevelName,
  StructuredItinerary,
} from '../shared/types.ts';

export interface LeaderboardRow {
  rank: number;
  userId: string;
  name: string;
  handle: string;
  avatarUrl: string;
  level: LevelName;
  xp: number;
  stampsCount: number;
  countriesVisited: number;
  parksExplored: number;
  wildlifeSpotted: number;
  communityDone: number;
}

export interface CartItem {
  product: Product;
  qty: number;
}

interface BootstrapData {
  modes: { app: string; ai: string; payment: string };
  currentUser: User;
  allDemoUsers: { id: string; name: string; role: User['role']; handle: string }[];
  passport: Passport | null;
  userStamps: UserStamp[];
  xpEvents: XpEvent[];
  countries: Country[];
  destinations: Destination[];
  stamps: Stamp[];
  challenges: Challenge[];
  guides: Guide[];
  experiences: Experience[];
  products: Product[];
  species: Species[];
  sightings: SightingReport[];
  quizQuestions: QuizQuestion[];
  rewards: Reward[];
  reviews: Review[];
  bookings: Booking[];
  payments: Payment[];
  payouts: Payout[];
  orders: Order[];
  coupons: Coupon[];
  posts: SocialPost[];
  savedItineraries: StructuredItinerary[];
  auditLogs: AuditLog[];
  leaderboard: LeaderboardRow[];
}

interface AppContextValue {
  loading: boolean;
  data: BootstrapData | null;
  actorId: string;
  switchUser: (userId: string) => void;
  refresh: () => Promise<void>;
  apiFetch: <T = any>(path: string, init?: RequestInit) => Promise<T>;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  language: Language;
  setLanguage: (l: Language) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  liteMode: boolean;
  toggleLiteMode: () => void;
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  toast: string | null;
  showToast: (msg: string) => void;
  levelUpBanner: LevelName | null;
  triggerLevelUp: (level: LevelName) => void;
  dismissLevelUp: () => void;
  route: string;
  navigate: (to: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [actorId, setActorId] = useState<string>(
    () => localStorage.getItem('eq_actor_id') || 'user-amani'
  );
  const [data, setData] = useState<BootstrapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [currency, setCurrencyState] = useState<Currency>(
    () => (localStorage.getItem('eq_currency') as Currency) || 'KES'
  );
  const [language, setLanguageState] = useState<Language>(
    () => (localStorage.getItem('eq_lang') as Language) || 'en'
  );
  const [darkMode] = useState<boolean>(true);
  const [liteMode, setLiteMode] = useState<boolean>(
    () => localStorage.getItem('eq_lite') === 'true'
  );
  const [cart, setCart] = useState<CartItem[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [levelUpBanner, setLevelUpBanner] = useState<LevelName | null>(null);
  const [route, setRoute] = useState<string>(
    () => window.location.pathname || '/'
  );

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('dark');
    localStorage.setItem('eq_dark', 'true');
  }, [darkMode]);

  useEffect(() => {
    const onPop = () => setRoute(window.location.pathname || '/');
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((to: string) => {
    if (to !== window.location.pathname) {
      window.history.pushState({}, '', to);
      setRoute(to);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 4000);
  }, []);

  const apiFetch = useCallback(
    async <T = any,>(path: string, init?: RequestInit): Promise<T> => {
      const headers = new Headers(init?.headers || {});
      headers.set('x-user-id', actorId);
      if (init?.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      const res = await fetch(path, { ...init, headers });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || `Request failed (${res.status})`);
      }
      return json as T;
    },
    [actorId]
  );

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/bootstrap', {
        headers: { 'x-user-id': actorId },
      });
      const json = (await res.json()) as BootstrapData;
      setData(json);
    } catch {
      // Offline cache fallback handled by SW or toast
    } finally {
      setLoading(false);
    }
  }, [actorId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Real-time WebSocket connection for sightings & leaderboard updates
  useEffect(() => {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    let ws: WebSocket | null = null;
    let disposed = false;
    try {
      ws = new WebSocket(`${proto}//${window.location.host}/ws`);
      ws.onopen = () => {
        if (disposed) ws?.close();
      };
      ws.onerror = () => {
        // Fallback safely if WS unavailable
      };
      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          if (msg.event === 'sighting:created') {
            setData((prev) =>
              prev
                ? {
                    ...prev,
                    sightings: [msg.payload, ...prev.sightings.filter((s) => s.id !== msg.payload.id)],
                  }
                : prev
            );
          } else if (msg.event === 'sighting:upvoted') {
            setData((prev) =>
              prev
                ? {
                    ...prev,
                    sightings: prev.sightings.map((s) =>
                      s.id === msg.payload.id
                        ? { ...s, upvotes: msg.payload.upvotes, confidenceScore: msg.payload.confidenceScore }
                        : s
                    ),
                  }
                : prev
            );
          } else if (msg.event === 'leaderboard:updated') {
            setData((prev) => (prev ? { ...prev, leaderboard: msg.payload } : prev));
          } else if (msg.event === 'payment:confirmed') {
            refresh();
          }
        } catch {
          // ignore malformed event
        }
      };
    } catch {
      // fallback safely if WS unavailable
    }
    return () => {
      disposed = true;
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }, [refresh]);

  const switchUser = useCallback((userId: string) => {
    localStorage.setItem('eq_actor_id', userId);
    setActorId(userId);
  }, []);

  const setCurrency = useCallback(
    (c: Currency) => {
      setCurrencyState(c);
      localStorage.setItem('eq_currency', c);
      apiFetch('/api/user/preferences', {
        method: 'PATCH',
        body: JSON.stringify({ preferredCurrency: c }),
      }).catch(() => {});
    },
    [apiFetch]
  );

  const setLanguage = useCallback(
    (l: Language) => {
      setLanguageState(l);
      localStorage.setItem('eq_lang', l);
      apiFetch('/api/user/preferences', {
        method: 'PATCH',
        body: JSON.stringify({ preferredLanguage: l }),
      }).catch(() => {});
    },
    [apiFetch]
  );

  const toggleDarkMode = useCallback(() => {
    document.documentElement.classList.add('dark');
    localStorage.setItem('eq_dark', 'true');
  }, []);
  const toggleLiteMode = useCallback(() => {
    setLiteMode((prev) => {
      const next = !prev;
      localStorage.setItem('eq_lite', String(next));
      return next;
    });
  }, []);

  const addToCart = useCallback((product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) => (i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { product, qty: 1 }];
    });
    showToast(`Added ${product.title} to pack`);
  }, [showToast]);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  return (
    <AppContext.Provider
      value={{
        loading,
        data,
        actorId,
        switchUser,
        refresh,
        apiFetch,
        currency,
        setCurrency,
        language,
        setLanguage,
        darkMode,
        toggleDarkMode,
        liteMode,
        toggleLiteMode,
        cart,
        addToCart,
        removeFromCart,
        clearCart,
        toast,
        showToast,
        levelUpBanner,
        triggerLevelUp: (lvl) => setLevelUpBanner(lvl),
        dismissLevelUp: () => setLevelUpBanner(null),
        route,
        navigate,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
