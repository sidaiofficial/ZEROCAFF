'use client';

import { useState } from 'react';
import { useForm, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Tag, Trash2, X } from 'lucide-react';
import { couponFormSchema, type CouponFormValues } from '@/lib/admin/validators';
import { useAdmin } from '@/components/admin/admin-context';

export default function CouponsPage() {
  const { coupons, upsertCoupon, deleteCoupon, formatMoney } = useAdmin();
  const [modalOpen, setModalOpen] = useState(false);

  const form = useForm<CouponFormValues>({
    resolver: zodResolver(couponFormSchema) as Resolver<CouponFormValues>,
    defaultValues: {
      code: '',
      type: 'percentage',
      value: 15,
      minOrderInr: 799,
      maxUses: 250,
      markets: 'All Markets',
      expiresOn: '2027-06-30',
      isActive: true,
    },
  });

  function onSubmit(values: CouponFormValues) {
    upsertCoupon({
      id: `cp-${crypto.randomUUID()}`,
      code: values.code.toUpperCase(),
      type: values.type,
      value: values.value,
      minOrderInr: values.minOrderInr,
      usedCount: 0,
      maxUses: values.maxUses ?? null,
      markets: values.markets,
      expiresOn: values.expiresOn,
      isActive: values.isActive,
    });
    setModalOpen(false);
    form.reset();
  }

  return (
    <>
      <div className="zc-page-head">
        <div>
          <h1>Discounts &amp; Coupons</h1>
          <p>Launch promotional codes, minimum-spend rules, free-shipping offers, and market-specific campaigns.</p>
        </div>
        <button type="button" className="zc-btn zc-btn-gold" onClick={() => setModalOpen(true)}>
          <Plus size={15} /> Create Coupon
        </button>
      </div>

      <section className="zc-card">
        <div className="zc-table-wrap">
          <table className="zc-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Benefit</th>
                <th>Min Order</th>
                <th>Usage</th>
                <th>Markets</th>
                <th>Expires</th>
                <th>Active</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {coupons.map((c) => (
                <tr key={c.id}>
                  <td><strong style={{ color: '#f7d67e', letterSpacing: 1 }}><Tag size={12} style={{ display: 'inline', marginRight: 5 }} />{c.code}</strong></td>
                  <td>{c.type === 'percentage' ? `${c.value}% Off` : c.type === 'fixed_inr' ? `${formatMoney(c.value)} Off` : 'Free Shipping'}</td>
                  <td>{formatMoney(c.minOrderInr)}</td>
                  <td>{c.usedCount}{c.maxUses ? ` / ${c.maxUses}` : ' / ∞'}</td>
                  <td>{c.markets}</td>
                  <td>{c.expiresOn}</td>
                  <td>
                    <button type="button" className={`zc-switch ${c.isActive ? 'is-on' : ''}`} onClick={() => upsertCoupon({ ...c, isActive: !c.isActive })} aria-label={`Toggle ${c.code}`} />
                  </td>
                  <td>
                    <button type="button" className="zc-btn zc-btn-danger zc-btn-sm" onClick={() => deleteCoupon(c.id)} aria-label="Delete coupon"><Trash2 size={13} /></button>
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
              <h2 className="zc-card-title">Create Discount Coupon</h2>
              <button type="button" className="zc-icon-btn" onClick={() => setModalOpen(false)}><X size={16} /></button>
            </div>
            <div className="zc-grid-2">
              <div className="zc-field">
                <label>Coupon Code *</label>
                <input className="zc-input" placeholder="WELCOME15" {...form.register('code')} />
                {form.formState.errors.code && <span className="zc-field-error">{form.formState.errors.code.message}</span>}
              </div>
              <div className="zc-field">
                <label>Discount Type</label>
                <select className="zc-select" {...form.register('type')}>
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed_inr">Fixed INR Off</option>
                  <option value="free_shipping">Free Shipping</option>
                </select>
              </div>
            </div>
            <div className="zc-grid-3">
              <div className="zc-field"><label>Value</label><input type="number" className="zc-input" {...form.register('value')} /></div>
              <div className="zc-field"><label>Min Order (₹)</label><input type="number" className="zc-input" {...form.register('minOrderInr')} /></div>
              <div className="zc-field"><label>Max Uses</label><input type="number" className="zc-input" {...form.register('maxUses')} /></div>
            </div>
            <div className="zc-grid-2">
              <div className="zc-field"><label>Eligible Markets</label><input className="zc-input" {...form.register('markets')} /></div>
              <div className="zc-field"><label>Expiry Date</label><input type="date" className="zc-input" {...form.register('expiresOn')} /></div>
            </div>
            <div className="zc-toolbar-group" style={{ justifyContent: 'flex-end', marginTop: 12 }}>
              <button type="button" className="zc-btn zc-btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className="zc-btn zc-btn-gold">Save Coupon</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
