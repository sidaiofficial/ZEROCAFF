'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Truck, ArrowRight } from 'lucide-react';
import {
  calculateShippingFeeInrPaise,
  findShippingZone,
  formatDeliveryEstimate,
  supportedCountries,
  type ShippingZone,
} from '@/lib/shipping';
import { getCountrySlugByCode } from '@/lib/country-slugs';
import { useStore } from '@/components/store-context';

export default function ShippingEstimatorClient({ zones }: { zones: ShippingZone[] }) {
  const { country, formatMoney } = useStore();
  const [selectedCountry, setSelectedCountry] = useState(country || 'IN');
  const [weightGrams, setWeightGrams] = useState(250);
  const [orderValueInr, setOrderValueInr] = useState(1499);

  const activeZone = useMemo(
    () => findShippingZone(selectedCountry, zones),
    [selectedCountry, zones],
  );

  const quote = useMemo(() => {
    if (!activeZone) return null;
    return calculateShippingFeeInrPaise(
      activeZone,
      Math.max(0, Math.round(orderValueInr * 100)),
      Math.max(100, weightGrams),
    );
  }, [activeZone, orderValueInr, weightGrams]);

  return (
    <div>
      <div className="panel-card" style={{ marginBottom: 34 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <Truck size={18} color="#c9a849" />
          <h2 style={{ margin: 0 }}>Shipping fee estimator (195 countries)</h2>
        </div>
        <p className="muted-copy" style={{ marginTop: 0, marginBottom: 20 }}>
          Estimate courier shipping fees, delivery timelines, and free-shipping thresholds across every supported country in your active display currency.
        </p>

        <div className="form-row-2" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))' }}>
          <label className="form-field">
            <span>Destination Country</span>
            <select value={selectedCountry} onChange={(e) => setSelectedCountry(e.target.value)}>
              {supportedCountries.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name} ({c.code})
                </option>
              ))}
            </select>
          </label>
          <label className="form-field">
            <span>Parcel Weight</span>
            <select value={weightGrams} onChange={(e) => setWeightGrams(Number(e.target.value))}>
              <option value={100}>100 g (1 × Jar)</option>
              <option value={250}>250 g (1 × Pouch)</option>
              <option value={350}>350 g (Pouch + Jar)</option>
              <option value={500}>500 g (2 × Pouches)</option>
              <option value={1000}>1,000 g (4 × Pouches)</option>
            </select>
          </label>
          <label className="form-field">
            <span>Order Subtotal (INR)</span>
            <input
              type="number"
              min={0}
              step={100}
              value={orderValueInr}
              onChange={(e) => setOrderValueInr(Number(e.target.value || 0))}
            />
          </label>
        </div>

        {activeZone && quote && (
          <div
            style={{
              marginTop: 18,
              padding: 20,
              background: '#12100c',
              border: '1px solid rgba(201,168,73,.35)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))',
              gap: 16,
              alignItems: 'center',
            }}
          >
            <div>
              <small style={{ color: '#8a8478', textTransform: 'uppercase', letterSpacing: 1.2, fontSize: 10 }}>
                Zone
              </small>
              <div style={{ color: '#f5f3ec', fontSize: 15, fontWeight: 600, marginTop: 4 }}>
                {activeZone.name}
              </div>
            </div>
            <div>
              <small style={{ color: '#8a8478', textTransform: 'uppercase', letterSpacing: 1.2, fontSize: 10 }}>
                Estimated Shipping
              </small>
              <div style={{ color: '#c9a849', fontFamily: 'var(--serif)', fontSize: 26, marginTop: 2 }}>
                {quote.qualifiesFreeShipping ? 'Free' : formatMoney(quote.feeInrPaise / 100)}
              </div>
            </div>
            <div>
              <small style={{ color: '#8a8478', textTransform: 'uppercase', letterSpacing: 1.2, fontSize: 10 }}>
                Estimated Delivery
              </small>
              <div style={{ color: '#f5f3ec', fontSize: 14, marginTop: 4 }}>
                {formatDeliveryEstimate(activeZone)}
              </div>
            </div>
            <div>
              <Link
                href={`/countries/${getCountrySlugByCode(selectedCountry)}`}
                className="button button-outline"
              >
                Country Page
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        )}
        {activeZone && (
          <p className="muted-copy" style={{ fontSize: 12, marginTop: 14, marginBottom: 0 }}>
            {activeZone.duties_note}
            {activeZone.cod_available ? ' Cash on Delivery available on eligible orders.' : ''}
          </p>
        )}
      </div>

      <h2 id="worldwide" className="zc-section-h2" style={{ scrollMarginTop: 96 }}>
        All 7 shipping zones
      </h2>
      <div className="panel-card" style={{ overflowX: 'auto', marginBottom: 34 }}>
        <table className="zc-compare-table">
          <thead>
            <tr>
              <th>Shipping Zone</th>
              <th>Countries</th>
              <th>Base (250 g)</th>
              <th>Extra 250 g</th>
              <th>Free Threshold</th>
              <th>Delivery ETA</th>
            </tr>
          </thead>
          <tbody>
            {zones.map((z) => (
              <tr key={z.code}>
                <td style={{ color: '#f5f3ec', fontWeight: 600 }}>{z.name}</td>
                <td>{z.countries.length}</td>
                <td style={{ color: '#c9a849' }}>{formatMoney(z.base_fee_inr_paise / 100)}</td>
                <td>{z.per_extra_250g_inr_paise > 0 ? formatMoney(z.per_extra_250g_inr_paise / 100) : '—'}</td>
                <td>
                  {z.free_shipping_threshold_inr_paise !== null
                    ? formatMoney(z.free_shipping_threshold_inr_paise / 100)
                    : '—'}
                </td>
                <td>{formatDeliveryEstimate(z)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
