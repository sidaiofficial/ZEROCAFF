'use client';

import { useState } from 'react';
import { useForm, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2, Truck, X } from 'lucide-react';
import { shippingZoneSchema, type ShippingZoneValues } from '@/lib/admin/validators';
import { useAdmin } from '@/components/admin/admin-context';

export default function ShippingPage() {
  const { shippingZones, upsertShippingZone, deleteShippingZone, formatMoney } = useAdmin();
  const [modalOpen, setModalOpen] = useState(false);

  const form = useForm<ShippingZoneValues>({
    resolver: zodResolver(shippingZoneSchema) as Resolver<ShippingZoneValues>,
    defaultValues: {
      code: '',
      name: '',
      countries: '',
      carrier: 'DHL Express',
      baseFeeInr: 1499,
      extra250gInr: 450,
      freeFromInr: 9999,
      etaDays: '5–9 days',
      codAvailable: false,
      isActive: true,
    },
  });

  function onSubmit(values: ShippingZoneValues) {
    upsertShippingZone({
      id: `zone-${crypto.randomUUID()}`,
      code: values.code.toUpperCase(),
      name: values.name,
      countries: values.countries.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean),
      carrier: values.carrier,
      baseFeeInr: values.baseFeeInr,
      extra250gInr: values.extra250gInr,
      freeFromInr: values.freeFromInr ?? null,
      etaDays: values.etaDays,
      codAvailable: values.codAvailable,
      isActive: values.isActive,
    });
    setModalOpen(false);
    form.reset();
  }

  return (
    <>
      <div className="zc-page-head">
        <div>
          <h1>Shipping &amp; Delivery</h1>
          <p>Configure domestic &amp; international shipping zones, weight-based rates, carriers, and COD eligibility.</p>
        </div>
        <button type="button" className="zc-btn zc-btn-gold" onClick={() => setModalOpen(true)}>
          <Plus size={15} /> Add Shipping Zone
        </button>
      </div>

      <section className="zc-card">
        <div className="zc-table-wrap">
          <table className="zc-table">
            <thead>
              <tr>
                <th>Zone</th>
                <th>Countries</th>
                <th>Carrier</th>
                <th>Base / +250g</th>
                <th>Free Shipping</th>
                <th>ETA</th>
                <th>COD</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {shippingZones.map((z) => (
                <tr key={z.id}>
                  <td><strong>{z.name}</strong><div style={{ fontSize: 11, color: '#a69d8b' }}>{z.code}</div></td>
                  <td style={{ maxWidth: 220, fontSize: 11.5 }}>{z.countries.join(', ')}</td>
                  <td><Truck size={13} style={{ display: 'inline', marginRight: 5, color: '#e5b752' }} />{z.carrier}</td>
                  <td>{formatMoney(z.baseFeeInr)} / +{formatMoney(z.extra250gInr)}</td>
                  <td>{z.freeFromInr ? formatMoney(z.freeFromInr) : '—'}</td>
                  <td>{z.etaDays}</td>
                  <td>{z.codAvailable ? <span className="zc-badge zc-badge-active">Yes</span> : 'No'}</td>
                  <td><span className={`zc-badge ${z.isActive ? 'zc-badge-active' : 'zc-badge-draft'}`}>{z.isActive ? 'Active' : 'Paused'}</span></td>
                  <td>
                    <button type="button" className="zc-btn zc-btn-danger zc-btn-sm" onClick={() => deleteShippingZone(z.id)} aria-label="Delete zone">
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {modalOpen && (
        <div className="zc-modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setModalOpen(false); }}>
          <form className="zc-modal" onSubmit={form.handleSubmit(onSubmit)}>
            <div className="zc-card-head">
              <h2 className="zc-card-title">Add Shipping Zone</h2>
              <button type="button" className="zc-icon-btn" onClick={() => setModalOpen(false)}><X size={16} /></button>
            </div>
            <div className="zc-grid-2">
              <div className="zc-field"><label>Zone Code *</label><input className="zc-input" placeholder="LATAM" {...form.register('code')} /></div>
              <div className="zc-field"><label>Zone Name *</label><input className="zc-input" placeholder="Latin America" {...form.register('name')} /></div>
            </div>
            <div className="zc-field"><label>ISO Countries (comma-separated) *</label><input className="zc-input" placeholder="BR, MX, AR" {...form.register('countries')} /></div>
            <div className="zc-grid-2">
              <div className="zc-field"><label>Carrier *</label><input className="zc-input" {...form.register('carrier')} /></div>
              <div className="zc-field"><label>ETA *</label><input className="zc-input" {...form.register('etaDays')} /></div>
            </div>
            <div className="zc-grid-3">
              <div className="zc-field"><label>Base Fee (₹)</label><input type="number" className="zc-input" {...form.register('baseFeeInr')} /></div>
              <div className="zc-field"><label>+250g Fee (₹)</label><input type="number" className="zc-input" {...form.register('extra250gInr')} /></div>
              <div className="zc-field"><label>Free From (₹)</label><input type="number" className="zc-input" {...form.register('freeFromInr')} /></div>
            </div>
            <div className="zc-toolbar-group" style={{ justifyContent: 'flex-end', marginTop: 12 }}>
              <button type="button" className="zc-btn zc-btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className="zc-btn zc-btn-gold">Save Zone</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
