'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Check } from 'lucide-react';
import { products as defaultProducts, type StoreProduct } from '@/lib/catalog';
import {
  fallbackFxRates,
  formatPrice,
  isValidCurrency,
  type CurrencyCode,
  type ExchangeRateSnapshot,
} from '@/lib/currency';
import { isRtlLocale, messages, safeLocale, type LocaleCode } from '@/lib/i18n';
import { getBcp47Locale } from '@/lib/intl';
import { createSupabaseBrowser, isSupabaseClientConfigured } from '@/lib/supabase/client';

export type CartLine = { id: string; quantity: number };

type AuthUserSummary = {
  id: string;
  email: string;
  fullName: string;
  role: 'customer' | 'admin';
};

export type LatestBlogSummary = {
  slug: string;
  title: string;
  category: string;
};

type StoreContextValue = {
  products: StoreProduct[];
  latestBlogs: LatestBlogSummary[];
  locale: LocaleCode;
  setLocale: (locale: LocaleCode) => void;
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
  country: string;
  setCountry: (countryCode: string) => void;
  applyGlobalPreferences: (next: {
    country?: string;
    locale?: LocaleCode;
    currency?: CurrencyCode;
  }) => void;
  isRtl: boolean;
  exchangeRates: ExchangeRateSnapshot;
  refreshExchangeRates: () => Promise<void>;
  formatMoney: (priceInr: number) => string;
  t: Record<string, string>;
  cart: CartLine[];
  cartCount: number;
  cartItems: Array<CartLine & { product: StoreProduct }>;
  subtotalInrPaise: number;
  addToBag: (slug: string, quantity?: number) => void;
  updateQuantity: (slug: string, delta: number) => void;
  removeFromBag: (slug: string) => void;
  clearCart: () => void;
  wishlist: string[];
  wishlistCount: number;
  isWishlisted: (slug: string) => boolean;
  toggleWishlist: (slug: string) => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  selectorOpen: boolean;
  setSelectorOpen: (open: boolean) => void;
  showToast: (text: string) => void;
  user: AuthUserSummary | null;
  refreshUser: () => Promise<void>;
  hydrated: boolean;
};

const StoreContext = createContext<StoreContextValue | null>(null);

function writePrefCookie(name: string, value: string) {
  const secure = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax${secure}`;
}

export function StoreProvider({
  children,
  initialProducts = defaultProducts,
  initialLatestBlogs = [],
  initialExchangeRates,
  initialLocale = 'en',
  initialCurrency = 'INR',
  initialCountry = 'IN',
}: {
  children: ReactNode;
  initialProducts?: StoreProduct[];
  initialLatestBlogs?: LatestBlogSummary[];
  initialExchangeRates?: ExchangeRateSnapshot;
  initialLocale?: LocaleCode;
  initialCurrency?: CurrencyCode;
  initialCountry?: string;
}) {
  const [locale, setLocaleState] = useState<LocaleCode>(initialLocale);
  const [currency, setCurrencyState] = useState<CurrencyCode>(initialCurrency);
  const [country, setCountryState] = useState<string>(initialCountry || 'IN');
  const [exchangeRates, setExchangeRates] = useState<ExchangeRateSnapshot>(
    initialExchangeRates ?? {
      rates: { ...fallbackFxRates },
      source: 'baseline_default',
      isLive: false,
      updatedAt: null,
    },
  );
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectorOpen, setSelectorOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [hydrated, setHydrated] = useState(false);
  const [user, setUser] = useState<AuthUserSummary | null>(null);

  const isRtl = isRtlLocale(locale);

  // Hydrate persisted client cart & manual preferences after mount
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const manual = window.localStorage.getItem('zc-manual-pref') === '1';
        if (manual) {
          const savedLocale = window.localStorage.getItem('zc-locale');
          if (savedLocale) setLocaleState(safeLocale(savedLocale));
          const savedCurr = window.localStorage.getItem('zc-currency');
          if (isValidCurrency(savedCurr)) setCurrencyState(savedCurr);
          const savedCountry = window.localStorage.getItem('zc-country');
          if (savedCountry && /^[A-Z]{2}$/i.test(savedCountry)) {
            setCountryState(savedCountry.toUpperCase());
          }
        }
        const savedCart = window.localStorage.getItem('zc-cart');
        if (savedCart) {
          const parsed = JSON.parse(savedCart) as CartLine[];
          if (Array.isArray(parsed)) {
            setCart(
              parsed.filter(
                (line) =>
                  line &&
                  typeof line.id === 'string' &&
                  Number.isFinite(line.quantity) &&
                  line.quantity > 0,
              ),
            );
          }
        }
        const savedWishlist = window.localStorage.getItem('zc-wishlist');
        if (savedWishlist) {
          const parsedW = JSON.parse(savedWishlist) as string[];
          if (Array.isArray(parsedW)) {
            setWishlist(parsedW.filter((s) => typeof s === 'string'));
          }
        }
      } catch {
        window.localStorage.removeItem('zc-cart');
      }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Keep <html lang="..." dir="rtl|ltr"> synchronized
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  }, [locale, isRtl]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem('zc-cart', JSON.stringify(cart));
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem('zc-wishlist', JSON.stringify(wishlist));
  }, [wishlist, hydrated]);

  const refreshExchangeRates = useCallback(async () => {
    try {
      const res = await fetch('/api/exchange-rates', { cache: 'no-store' });
      if (!res.ok) return;
      const snapshot = (await res.json()) as ExchangeRateSnapshot;
      if (snapshot?.rates && typeof snapshot.rates.USD === 'number') {
        setExchangeRates(snapshot);
      }
    } catch {
      // Keep last known rates cleanly
    }
  }, []);

  // Fetch live exchange rates on mount if initial SSR snapshot wasn't live
  useEffect(() => {
    if (exchangeRates.isLive) return;
    const timer = window.setTimeout(() => {
      void refreshExchangeRates();
    }, 200);
    return () => window.clearTimeout(timer);
  }, [exchangeRates.isLive, refreshExchangeRates]);

  const refreshUser = useCallback(async () => {
    if (!isSupabaseClientConfigured()) {
      setUser(null);
      return;
    }
    try {
      const supabase = createSupabaseBrowser();
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        setUser(null);
        return;
      }
      const res = await fetch('/api/account/profile');
      if (res.ok) {
        const json = (await res.json()) as {
          profile?: { id: string; email: string; full_name?: string; role?: 'customer' | 'admin' };
        };
        if (json.profile) {
          setUser({
            id: json.profile.id,
            email: json.profile.email,
            fullName: json.profile.full_name || '',
            role: json.profile.role === 'admin' ? 'admin' : 'customer',
          });
          return;
        }
      }
      setUser({
        id: data.user.id,
        email: data.user.email || '',
        fullName: (data.user.user_metadata?.full_name as string) || '',
        role: 'customer',
      });
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refreshUser();
    }, 0);
    if (!isSupabaseClientConfigured()) {
      return () => window.clearTimeout(timer);
    }
    const supabase = createSupabaseBrowser();
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      void refreshUser();
    });
    return () => {
      window.clearTimeout(timer);
      sub.subscription.unsubscribe();
    };
  }, [refreshUser]);

  const showToast = useCallback((text: string) => {
    setToast(text);
    window.setTimeout(() => {
      setToast((current) => (current === text ? '' : current));
    }, 2600);
  }, []);

  const persistRemoteProfile = useCallback(
    (nextLocale: LocaleCode, nextCurrency: CurrencyCode) => {
      if (!user) return;
      fetch('/api/account/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          preferred_locale: nextLocale,
          preferred_currency: nextCurrency,
        }),
      }).catch(() => {});
    },
    [user],
  );

  const applyGlobalPreferences = useCallback(
    (next: { country?: string; locale?: LocaleCode; currency?: CurrencyCode }) => {
      const nextLoc = next.locale ? safeLocale(next.locale) : locale;
      const nextCurr = next.currency && isValidCurrency(next.currency) ? next.currency : currency;
      const nextCountry = next.country ? next.country.toUpperCase() : country;

      setLocaleState(nextLoc);
      setCurrencyState(nextCurr);
      setCountryState(nextCountry);

      try {
        window.localStorage.setItem('zc-manual-pref', '1');
        window.localStorage.setItem('zc-locale', nextLoc);
        window.localStorage.setItem('zc-currency', nextCurr);
        window.localStorage.setItem('zc-country', nextCountry);
        writePrefCookie('zc-manual-pref', '1');
        writePrefCookie('zc-locale', nextLoc);
        writePrefCookie('zc-currency', nextCurr);
        writePrefCookie('zc-country', nextCountry);
      } catch {
        // ignore storage errors in private browsing
      }

      persistRemoteProfile(nextLoc, nextCurr);
      showToast(`${nextCountry} · ${nextLoc.toUpperCase()} · ${nextCurr}`);
    },
    [country, currency, locale, persistRemoteProfile, showToast],
  );

  const setLocale = useCallback(
    (next: LocaleCode) => applyGlobalPreferences({ locale: next }),
    [applyGlobalPreferences],
  );
  const setCurrency = useCallback(
    (next: CurrencyCode) => applyGlobalPreferences({ currency: next }),
    [applyGlobalPreferences],
  );
  const setCountry = useCallback(
    (next: string) => applyGlobalPreferences({ country: next }),
    [applyGlobalPreferences],
  );

  const formatMoney = useCallback(
    (priceInr: number) =>
      formatPrice(priceInr, currency, exchangeRates.rates, getBcp47Locale(locale)),
    [currency, exchangeRates.rates, locale],
  );

  const t = messages[locale] ?? messages.en;

  const addToBag = useCallback(
    (slug: string, qty = 1) => {
      const amount = Math.max(1, Math.min(20, Math.floor(qty)));
      setCart((current) => {
        const found = current.find((line) => line.id === slug);
        return found
          ? current.map((line) =>
              line.id === slug ? { ...line, quantity: Math.min(50, line.quantity + amount) } : line,
            )
          : [...current, { id: slug, quantity: amount }];
      });
      showToast(t.addedToBag || 'Added to your bag');
    },
    [showToast, t.addedToBag],
  );

  const updateQuantity = useCallback((slug: string, delta: number) => {
    setCart((current) =>
      current
        .map((line) =>
          line.id === slug ? { ...line, quantity: Math.min(50, Math.max(0, line.quantity + delta)) } : line,
        )
        .filter((line) => line.quantity > 0),
    );
  }, []);

  const removeFromBag = useCallback((slug: string) => {
    setCart((current) => current.filter((line) => line.id !== slug));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const isWishlisted = useCallback(
    (slug: string) => wishlist.includes(slug),
    [wishlist],
  );

  const toggleWishlist = useCallback(
    (slug: string) => {
      setWishlist((current) => {
        const exists = current.includes(slug);
        showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist');
        return exists ? current.filter((s) => s !== slug) : [...current, slug];
      });
    },
    [showToast],
  );

  const cartItems = useMemo(
    () =>
      cart
        .map((line) => {
          const product = initialProducts.find((item) => item.slug === line.id || item.id === line.id);
          return product ? { ...line, product } : null;
        })
        .filter((line): line is CartLine & { product: StoreProduct } => line !== null),
    [cart, initialProducts],
  );

  const cartCount = useMemo(() => cart.reduce((sum, line) => sum + line.quantity, 0), [cart]);
  const subtotalInrPaise = useMemo(
    () => cartItems.reduce((sum, line) => sum + line.product.priceInrPaise * line.quantity, 0),
    [cartItems],
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      products: initialProducts,
      latestBlogs: initialLatestBlogs,
      locale,
      setLocale,
      currency,
      setCurrency,
      country,
      setCountry,
      applyGlobalPreferences,
      isRtl,
      exchangeRates,
      refreshExchangeRates,
      formatMoney,
      t,
      cart,
      cartCount,
      cartItems,
      subtotalInrPaise,
      addToBag,
      updateQuantity,
      removeFromBag,
      clearCart,
      wishlist,
      wishlistCount: wishlist.length,
      isWishlisted,
      toggleWishlist,
      cartOpen,
      setCartOpen,
      selectorOpen,
      setSelectorOpen,
      showToast,
      user,
      refreshUser,
      hydrated,
    }),
    [
      initialProducts,
      initialLatestBlogs,
      locale,
      setLocale,
      currency,
      setCurrency,
      country,
      setCountry,
      applyGlobalPreferences,
      isRtl,
      exchangeRates,
      refreshExchangeRates,
      formatMoney,
      t,
      cart,
      cartCount,
      cartItems,
      subtotalInrPaise,
      addToBag,
      updateQuantity,
      removeFromBag,
      clearCart,
      wishlist,
      isWishlisted,
      toggleWishlist,
      cartOpen,
      selectorOpen,
      showToast,
      user,
      refreshUser,
      hydrated,
    ],
  );

  return (
    <StoreContext.Provider value={value}>
      {children}
      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <Check size={16} />
          {toast}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider.');
  }
  return ctx;
}
