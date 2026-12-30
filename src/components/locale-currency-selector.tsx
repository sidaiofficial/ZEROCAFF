'use client';

import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, Globe2, RefreshCw, Search, X } from 'lucide-react';
import { currencyOptions, type CurrencyCode } from '@/lib/currency';
import { getLocaleMeta, localeOptions, type LocaleCode } from '@/lib/i18n';
import {
  getWorldSelectorCountry,
  LOCALE_FLAG_CODES,
  worldSelectorCountries,
} from '@/lib/world-selector';
import { useStore } from '@/components/store-context';

function FlagBadge({
  code,
  alt,
  fallback,
  size = 'md',
}: {
  code: string;
  alt: string;
  fallback?: string;
  size?: 'sm' | 'md';
}) {
  const lower = code.trim().toLowerCase();
  const isKnownSvg = lower.length === 2 && lower !== 'eu';
  if (!isKnownSvg) {
    return (
      <span className={size === 'sm' ? 'gs-flag' : 'gs-opt-flag'} aria-hidden="true">
        {fallback || '🌍'}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/flags/${lower}.svg`}
      alt={alt}
      width={size === 'sm' ? 18 : 26}
      height={size === 'sm' ? 13 : 19}
      loading="lazy"
      decoding="async"
      className={`gs-flag-img ${size === 'sm' ? 'is-sm' : ''}`}
    />
  );
}

export function GlobalSelectorTrigger({ variant = 'header' }: { variant?: 'header' | 'footer' }) {
  const { locale, currency, country, setSelectorOpen, t } = useStore();
  const localeMeta = getLocaleMeta(locale);
  const countryMeta = getWorldSelectorCountry(country);

  return (
    <button
      type="button"
      className={`global-selector-trigger ${variant === 'footer' ? 'is-footer' : ''}`}
      onClick={() => setSelectorOpen(true)}
      aria-label={`${t.selectorTitle}: ${countryMeta?.name ?? country}, ${localeMeta.native}, ${currency}`}
      title={t.selectorTitle}
    >
      <FlagBadge
        code={countryMeta?.code || LOCALE_FLAG_CODES[locale]}
        alt=""
        fallback={localeMeta.flag}
        size="sm"
      />
      <span className="gs-code">
        {localeMeta.code.toUpperCase()} · {currency}
      </span>
      <ChevronDown size={13} aria-hidden="true" />
    </button>
  );
}

export function GlobalSelectorModal() {
  const {
    selectorOpen,
    setSelectorOpen,
    country,
    locale,
    currency,
    applyGlobalPreferences,
    exchangeRates,
    refreshExchangeRates,
    t,
  } = useStore();

  const [tab, setTab] = useState<'country' | 'language' | 'currency'>('country');
  const [query, setQuery] = useState('');
  const [draftCountry, setDraftCountry] = useState(country);
  const [draftLocale, setDraftLocale] = useState<LocaleCode>(locale);
  const [draftCurrency, setDraftCurrency] = useState<CurrencyCode>(currency);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!selectorOpen) return;
    const timer = window.setTimeout(() => {
      setDraftCountry(country);
      setDraftLocale(locale);
      setDraftCurrency(currency);
      setQuery('');
    }, 0);
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setSelectorOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectorOpen, country, locale, currency, setSelectorOpen]);

  const filteredCountries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return worldSelectorCountries;
    return worldSelectorCountries.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.iso3.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q) ||
        c.officialCurrencyCode.toLowerCase().includes(q) ||
        c.displayCurrency.toLowerCase().includes(q),
    );
  }, [query]);

  const filteredLocales = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return localeOptions;
    return localeOptions.filter(
      (l) =>
        l.label.toLowerCase().includes(q) ||
        l.native.toLowerCase().includes(q) ||
        l.countryName.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q),
    );
  }, [query]);

  const filteredCurrencies = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return currencyOptions;
    return currencyOptions.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.label.toLowerCase().includes(q) ||
        c.symbol.toLowerCase().includes(q),
    );
  }, [query]);

  if (!selectorOpen) return null;

  async function handleRefreshFx() {
    setRefreshing(true);
    await refreshExchangeRates();
    setRefreshing(false);
  }

  function handleSave() {
    applyGlobalPreferences({
      country: draftCountry,
      locale: draftLocale,
      currency: draftCurrency,
    });
    setSelectorOpen(false);
  }

  return (
    <div
      className="gs-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gs-modal-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setSelectorOpen(false);
      }}
    >
      <div className="gs-modal">
        <div className="gs-header">
          <div>
            <p className="gs-eyebrow">
              <Globe2 size={13} /> ZEROCAFF GLOBAL
            </p>
            <h2 id="gs-modal-title">{t.selectorTitle}</h2>
            <p>{t.selectorSubtitle}</p>
          </div>
          <button
            type="button"
            className="gs-close-btn"
            onClick={() => setSelectorOpen(false)}
            aria-label="Close selector"
          >
            <X size={20} />
          </button>
        </div>

        <div className="gs-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'country'}
            className={tab === 'country' ? 'is-active' : ''}
            onClick={() => {
              setTab('country');
              setQuery('');
            }}
          >
            {t.country} ({worldSelectorCountries.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'language'}
            className={tab === 'language' ? 'is-active' : ''}
            onClick={() => {
              setTab('language');
              setQuery('');
            }}
          >
            {t.language} ({localeOptions.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'currency'}
            className={tab === 'currency' ? 'is-active' : ''}
            onClick={() => {
              setTab('currency');
              setQuery('');
            }}
          >
            {t.currency} ({currencyOptions.length})
          </button>
        </div>

        <div className="gs-search-row">
          <Search size={15} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
          />
          {tab === 'currency' && (
            <button
              type="button"
              className="gs-refresh-btn"
              onClick={handleRefreshFx}
              disabled={refreshing}
              title="Refresh live exchange rates"
            >
              <RefreshCw size={13} className={refreshing ? 'is-spinning' : ''} />
            </button>
          )}
        </div>

        <div className="gs-list">
          {tab === 'country' &&
            filteredCountries.map((c) => {
              const selected = draftCountry === c.code;
              const currencyLabel =
                c.officialCurrencyCode === c.displayCurrency
                  ? c.displayCurrency
                  : `${c.officialCurrencyCode} → ${c.displayCurrency}`;
              return (
                <button
                  type="button"
                  key={c.code}
                  className={`gs-option ${selected ? 'is-selected' : ''}`}
                  onClick={() => {
                    setDraftCountry(c.code);
                    setDraftCurrency(c.displayCurrency);
                    setDraftLocale(c.defaultLanguage);
                  }}
                >
                  <FlagBadge code={c.code} alt={`${c.name} flag`} />
                  <span className="gs-opt-text">
                    <strong>
                      {c.name}
                      {!c.inActiveShippingZone && (
                        <em className="gs-status-pill" title="Browsing enabled · shipping zone pending approval">
                          Browse
                        </em>
                      )}
                    </strong>
                    <small>
                      {c.region} · {currencyLabel} · {c.defaultLanguage.toUpperCase()}
                    </small>
                  </span>
                  {selected && <Check size={15} className="gs-opt-check" />}
                </button>
              );
            })}

          {tab === 'language' &&
            filteredLocales.map((l) => {
              const selected = draftLocale === l.code;
              return (
                <button
                  type="button"
                  key={l.code}
                  className={`gs-option ${selected ? 'is-selected' : ''}`}
                  onClick={() => {
                    setDraftLocale(l.code);
                  }}
                >
                  <FlagBadge code={LOCALE_FLAG_CODES[l.code]} alt="" fallback={l.flag} />
                  <span className="gs-opt-text">
                    <strong>
                      {l.native} {l.dir === 'rtl' && <em className="gs-rtl-pill">RTL</em>}
                    </strong>
                    <small>
                      {l.label} · {l.countryName}
                    </small>
                  </span>
                  {selected && <Check size={15} className="gs-opt-check" />}
                </button>
              );
            })}

          {tab === 'currency' &&
            filteredCurrencies.map((c) => {
              const selected = draftCurrency === c.code;
              const rate = exchangeRates.rates[c.code];
              return (
                <button
                  type="button"
                  key={c.code}
                  className={`gs-option ${selected ? 'is-selected' : ''}`}
                  onClick={() => setDraftCurrency(c.code)}
                >
                  <FlagBadge code={c.countryCode} alt="" fallback={c.flag} />
                  <span className="gs-opt-text">
                    <strong>
                      {c.code} · {c.symbol}
                    </strong>
                    <small>
                      {c.label} · ₹1 = {rate.toFixed(c.decimals === 0 ? 2 : 4)} {c.code}
                    </small>
                  </span>
                  {selected && <Check size={15} className="gs-opt-check" />}
                </button>
              );
            })}
        </div>

        <div className="gs-footer">
          <div className="gs-fx-meta">
            <span className={`gs-fx-dot ${exchangeRates.isLive ? 'is-live' : ''}`} />
            <span>
              {exchangeRates.isLive ? `${t.liveFxLabel} (${exchangeRates.source})` : t.fxNote}
              {' · '}
              <strong>
                {draftCountry} · {draftLocale.toUpperCase()} · {draftCurrency}
              </strong>
            </span>
          </div>
          <button type="button" className="button button-dark gs-apply-btn" onClick={handleSave}>
            {t.applyPreferences}
          </button>
        </div>
      </div>
    </div>
  );
}
