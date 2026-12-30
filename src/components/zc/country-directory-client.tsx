'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { WORLD_REGIONS, type WorldRegion } from '@/lib/admin/countries-195';
import type { CountryWithSlug } from '@/lib/country-slugs';
import { defaultShippingZones, findShippingZone, formatDeliveryEstimate } from '@/lib/shipping';

const PAGE_SIZE = 24;

export default function CountryDirectoryClient({
  countries,
  initialRegion = 'ALL',
}: {
  countries: CountryWithSlug[];
  initialRegion?: string;
}) {
  const validInitial =
    initialRegion !== 'ALL' && WORLD_REGIONS.some((r) => r.name === initialRegion)
      ? (initialRegion as WorldRegion)
      : 'ALL';

  const [region, setRegion] = useState<'ALL' | WorldRegion>(validInitial);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return countries.filter((c) => {
      if (region !== 'ALL' && c.region !== region) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.iso3.toLowerCase().includes(q) ||
        c.currencyCode.toLowerCase().includes(q) ||
        c.currencyName.toLowerCase().includes(q)
      );
    });
  }, [countries, query, region]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const slice = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  function selectRegion(next: 'ALL' | WorldRegion) {
    setRegion(next);
    setPage(1);
  }

  return (
    <div>
      <div className="zc-dir-regions" role="tablist" aria-label="Filter countries by region">
        <button
          type="button"
          className={`zc-dir-region-btn ${region === 'ALL' ? 'is-active' : ''}`}
          onClick={() => selectRegion('ALL')}
        >
          <strong>{countries.length}</strong>
          <span>All Regions</span>
        </button>
        {WORLD_REGIONS.map((r) => (
          <button
            key={r.name}
            type="button"
            className={`zc-dir-region-btn ${region === r.name ? 'is-active' : ''}`}
            onClick={() => selectRegion(r.name)}
          >
            <strong>{r.count}</strong>
            <span>{r.name}</span>
          </button>
        ))}
      </div>

      <div className="zc-shop-toolbar">
        <label className="zc-shop-search">
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search country name, ISO code (IN, US, AE), or currency (INR, USD, EUR)..."
            aria-label="Search countries"
          />
        </label>
        <span className="muted-copy" style={{ fontSize: 11.5 }}>
          Showing {filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
          {Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length} countries
        </span>
      </div>

      {slice.length === 0 ? (
        <div className="panel-card" style={{ textAlign: 'center', padding: 40 }}>
          <p className="muted-copy">No countries match &ldquo;{query}&rdquo;.</p>
          <button
            type="button"
            className="button button-outline"
            style={{ marginTop: 12 }}
            onClick={() => {
              setQuery('');
              setRegion('ALL');
              setPage(1);
            }}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="zc-dir-grid">
          {slice.map((country) => {
            const zone = findShippingZone(country.code, defaultShippingZones);
            return (
              <Link
                key={country.code}
                href={`/countries/${country.slug}`}
                className="zc-dir-card"
              >
                <div className="zc-dir-card-head">
                  <Image
                    src={country.flagUrl}
                    alt={`${country.name} flag`}
                    width={32}
                    height={22}
                    unoptimized
                  />
                  <div>
                    <strong>{country.name}</strong>
                    <small>
                      {country.code} · {country.iso3} · {country.region}
                    </small>
                  </div>
                </div>
                <div className="zc-dir-card-meta">
                  <span>
                    {country.currencyCode} ({country.currencySymbol})
                  </span>
                  <span>{zone ? formatDeliveryEstimate(zone) : 'Quote on request'}</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 12,
            marginTop: 32,
          }}
        >
          <button
            type="button"
            className="button button-outline"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft size={15} />
            Previous
          </button>
          <span className="muted-copy" style={{ fontSize: 12 }}>
            Page {safePage} of {totalPages}
          </span>
          <button
            type="button"
            className="button button-outline"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
            <ChevronRight size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
