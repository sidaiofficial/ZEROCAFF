'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useForm, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, Boxes, Minus, Plus, Warehouse, X } from 'lucide-react';
import { batchFormSchema, type BatchFormValues } from '@/lib/admin/validators';
import { useAdmin } from '@/components/admin/admin-context';

export default function InventoryPage() {
  const { products, upsertProduct, warehouses, batches, addBatch, updateBatchStatus } = useAdmin();
  const [modalOpen, setModalOpen] = useState(false);

  const form = useForm<BatchFormValues>({
    resolver: zodResolver(batchFormSchema) as Resolver<BatchFormValues>,
    defaultValues: {
      productName: '250g Coffee Pouch',
      sku: 'ZC-POUCH-250G',
      batchNumber: 'AAF7',
      warehouseCode: 'AGRA-HQ',
      quantity: 120,
      manufacturedOn: '2026-12-29',
      expiresOn: '2028-06-28',
      status: 'active',
    },
  });

  function adjustStock(id: string, delta: number) {
    const p = products.find((item) => item.id === id);
    if (!p) return;
    const nextStock = Math.max(0, p.stock + delta);
    upsertProduct({
      ...p,
      stock: nextStock,
      status: nextStock === 0 ? 'out_of_stock' : p.status === 'out_of_stock' ? 'active' : p.status,
    });
  }

  function onAddBatch(values: BatchFormValues) {
    addBatch({ id: `batch-${crypto.randomUUID()}`, ...values });
    setModalOpen(false);
  }

  return (
    <>
      <div className="zc-page-head">
        <div>
          <h1>Inventory Management</h1>
          <p>Real-time stock levels, multi-warehouse allocation, low-stock thresholds, and batch expiry tracking.</p>
        </div>
        <button type="button" className="zc-btn zc-btn-gold" onClick={() => setModalOpen(true)}>
          <Plus size={15} /> Add Inventory Batch
        </button>
      </div>

      <div className="zc-grid-3">
        {warehouses.map((w) => (
          <article key={w.id} className="zc-card">
            <div className="zc-card-head">
              <h2 className="zc-card-title"><Warehouse size={16} /> {w.code}</h2>
              <span className={`zc-badge ${w.isActive ? 'zc-badge-active' : 'zc-badge-draft'}`}>
                {w.isActive ? (w.isDefault ? 'Primary' : 'Active') : 'Planned'}
              </span>
            </div>
            <strong style={{ display: 'block', fontSize: 14 }}>{w.name}</strong>
            <span style={{ fontSize: 12, color: '#a69d8b' }}>{w.city}, {w.countryCode}</span>
          </article>
        ))}
      </div>

      <section className="zc-card">
        <div className="zc-card-head">
          <h2 className="zc-card-title"><AlertTriangle size={17} /> Stock Control</h2>
        </div>
        <div className="zc-table-wrap">
          <table className="zc-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>On Hand</th>
                <th>Reorder At</th>
                <th>Health</th>
                <th>Quick Adjust</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Image src={p.images[0] || '/images/zerocaff-pouch-front.webp'} alt={p.name} width={40} height={40} className="zc-thumb" />
                      <strong>{p.name}</strong>
                    </div>
                  </td>
                  <td>{p.sku}</td>
                  <td><strong>{p.stock} units</strong></td>
                  <td>{p.lowStockThreshold} units</td>
                  <td>
                    {p.stock <= p.lowStockThreshold ? (
                      <span className="zc-low-pill">Low Stock</span>
                    ) : (
                      <span className="zc-badge zc-badge-active">Healthy</span>
                    )}
                  </td>
                  <td>
                    <div className="zc-toolbar-group">
                      <button type="button" className="zc-btn zc-btn-outline zc-btn-sm" onClick={() => adjustStock(p.id, -5)}><Minus size={12} /> 5</button>
                      <button type="button" className="zc-btn zc-btn-outline zc-btn-sm" onClick={() => adjustStock(p.id, 10)}><Plus size={12} /> 10</button>
                      <button type="button" className="zc-btn zc-btn-gold zc-btn-sm" onClick={() => adjustStock(p.id, 50)}>+50</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="zc-card">
        <div className="zc-card-head">
          <h2 className="zc-card-title"><Boxes size={17} /> Production Batches &amp; Expiry</h2>
        </div>
        <div className="zc-table-wrap">
          <table className="zc-table">
            <thead>
              <tr>
                <th>Batch #</th>
                <th>Product</th>
                <th>Warehouse</th>
                <th>Quantity</th>
                <th>Manufactured</th>
                <th>Expires</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {batches.map((b) => (
                <tr key={b.id}>
                  <td><strong>{b.batchNumber}</strong></td>
                  <td>{b.productName} <span style={{ color: '#a69d8b', fontSize: 11 }}>({b.sku})</span></td>
                  <td>{b.warehouseCode}</td>
                  <td>{b.quantity}</td>
                  <td>{b.manufacturedOn}</td>
                  <td>{b.expiresOn}</td>
                  <td>
                    <select
                      className="zc-top-select"
                      style={{ height: 30, fontSize: 11 }}
                      value={b.status}
                      onChange={(e) => updateBatchStatus(b.id, e.target.value as typeof b.status)}
                    >
                      <option value="active">Active</option>
                      <option value="expiring_soon">Expiring Soon</option>
                      <option value="quarantined">Quarantined</option>
                      <option value="depleted">Depleted</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {modalOpen && (
        <div className="zc-modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setModalOpen(false); }}>
          <form className="zc-modal" onSubmit={form.handleSubmit(onAddBatch)}>
            <div className="zc-card-head">
              <h2 className="zc-card-title">Add Inventory Batch</h2>
              <button type="button" className="zc-icon-btn" onClick={() => setModalOpen(false)}><X size={16} /></button>
            </div>
            <div className="zc-grid-2">
              <div className="zc-field"><label>Product</label><input className="zc-input" {...form.register('productName')} /></div>
              <div className="zc-field"><label>SKU</label><input className="zc-input" {...form.register('sku')} /></div>
            </div>
            <div className="zc-grid-3">
              <div className="zc-field"><label>Batch #</label><input className="zc-input" {...form.register('batchNumber')} /></div>
              <div className="zc-field"><label>Warehouse</label><input className="zc-input" {...form.register('warehouseCode')} /></div>
              <div className="zc-field"><label>Quantity</label><input type="number" className="zc-input" {...form.register('quantity')} /></div>
            </div>
            <div className="zc-grid-2">
              <div className="zc-field"><label>Manufactured</label><input type="date" className="zc-input" {...form.register('manufacturedOn')} /></div>
              <div className="zc-field"><label>Expires</label><input type="date" className="zc-input" {...form.register('expiresOn')} /></div>
            </div>
            <div className="zc-toolbar-group" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="zc-btn zc-btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className="zc-btn zc-btn-gold">Save Batch</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
