'use client';

import Image from 'next/image';
import { useMemo, useState, type ChangeEvent } from 'react';
import { useForm, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Copy, Download, Edit3, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { productFormSchema, type ProductFormValues } from '@/lib/admin/validators';
import type { AdminProductRecord } from '@/lib/admin/types';
import { useAdmin } from '@/components/admin/admin-context';

export default function ProductsPage() {
  const { products, upsertProduct, duplicateProduct, deleteProduct, formatMoney, exportCsv, notify } = useAdmin();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'draft' | 'out_of_stock'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingImages, setEditingImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema) as Resolver<ProductFormValues>,
    defaultValues: {
      slug: '',
      sku: '',
      barcode: '',
      category: 'Caffeine-Free Coffee',
      name: '',
      nameHi: '',
      description: '',
      netWeightG: 250,
      priceInr: 1999,
      compareAtInr: null,
      stock: 50,
      lowStockThreshold: 15,
      status: 'active',
      ingredients: 'Chicory Root Extract, Milk Protein, Vanillin, Flavourings. Allergen: Contains milk.',
      caffeineMg: 0,
      hsCode: '21013000',
      countryOfOrigin: 'IN',
      batchNumber: '',
      manufacturingDate: '',
      expiryDate: '',
      seoTitle: '',
      seoDescription: '',
    },
  });

  const filtered = useMemo(
    () =>
      products.filter((p) => {
        const matchStatus = statusFilter === 'all' || p.status === statusFilter;
        const q = query.trim().toLowerCase();
        const matchQuery =
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.batchNumber.toLowerCase().includes(q);
        return matchStatus && matchQuery;
      }),
    [products, query, statusFilter],
  );

  function openNew() {
    form.reset({
      id: undefined,
      slug: '',
      sku: '',
      barcode: '',
      category: 'Caffeine-Free Coffee',
      name: '',
      nameHi: '',
      description: '',
      netWeightG: 250,
      priceInr: 1999,
      compareAtInr: null,
      stock: 50,
      lowStockThreshold: 15,
      status: 'draft',
      ingredients: 'Chicory Root Extract, Milk Protein, Vanillin, Flavourings. Allergen: Contains milk.',
      caffeineMg: 0,
      hsCode: '21013000',
      countryOfOrigin: 'IN',
      batchNumber: 'AAF7',
      manufacturingDate: '2026-12-29',
      expiryDate: '2028-06-28',
      seoTitle: '',
      seoDescription: '',
    });
    setEditingId(null);
    setEditingImages(['/images/zerocaff-pouch-front.webp']);
    setModalOpen(true);
  }

  function openEdit(p: AdminProductRecord) {
    setEditingId(p.id);
    form.reset({
      id: p.id,
      slug: p.slug,
      sku: p.sku,
      barcode: p.barcode,
      category: p.category,
      name: p.name,
      nameHi: p.nameHi || '',
      description: p.description,
      netWeightG: p.netWeightG,
      priceInr: p.priceInr,
      compareAtInr: p.compareAtInr,
      stock: p.stock,
      lowStockThreshold: p.lowStockThreshold,
      status: p.status,
      ingredients: p.ingredients,
      caffeineMg: p.caffeineMg,
      hsCode: p.hsCode,
      countryOfOrigin: p.countryOfOrigin,
      batchNumber: p.batchNumber,
      manufacturingDate: p.manufacturingDate,
      expiryDate: p.expiryDate,
      seoTitle: p.seoTitle,
      seoDescription: p.seoDescription,
    });
    setEditingImages(p.images);
    setModalOpen(true);
  }

  async function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      if (res.ok) {
        const json = (await res.json()) as { url: string };
        setEditingImages((prev) => [...prev, json.url]);
        notify('Uploaded to Supabase Storage');
      } else {
        // Fallback preview URL in unauthenticated Demo Preview mode
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            setEditingImages((prev) => [...prev, reader.result as string]);
            notify('Added local preview image (sign in to persist to Supabase Storage)', 'info');
          }
        };
        reader.readAsDataURL(file);
      }
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  function onSubmit(values: ProductFormValues) {
    const existing = values.id ? products.find((p) => p.id === values.id) : null;
    const record: AdminProductRecord = {
      id: values.id || `prod-${crypto.randomUUID()}`,
      slug: values.slug,
      sku: values.sku.toUpperCase(),
      barcode: values.barcode || '',
      category: values.category,
      name: values.name,
      nameHi: values.nameHi || '',
      description: values.description || '',
      netWeightG: values.netWeightG,
      priceInr: values.priceInr,
      compareAtInr: values.compareAtInr ?? null,
      stock: values.stock,
      lowStockThreshold: values.lowStockThreshold,
      status: values.status,
      images: editingImages.length > 0 ? editingImages : ['/images/zerocaff-pouch-front.webp'],
      ingredients: values.ingredients || '',
      caffeineMg: values.caffeineMg,
      hsCode: values.hsCode,
      countryOfOrigin: values.countryOfOrigin.toUpperCase(),
      batchNumber: values.batchNumber || '',
      manufacturingDate: values.manufacturingDate || '',
      expiryDate: values.expiryDate || '',
      seoTitle: values.seoTitle || values.name,
      seoDescription: values.seoDescription || values.description || '',
      unitsSold: existing?.unitsSold ?? 0,
      revenueInr: existing?.revenueInr ?? 0,
      marketPrices: existing?.marketPrices ?? {},
    };
    upsertProduct(record);
    setModalOpen(false);
  }

  return (
    <>
      <div className="zc-page-head">
        <div>
          <h1>Products Management</h1>
          <p>Manage SKUs, compliance specs, HS codes, weights, market pricing, and Supabase Storage media.</p>
        </div>
        <div className="zc-toolbar-group">
          <button
            type="button"
            className="zc-btn zc-btn-outline"
            onClick={() =>
              exportCsv(
                'zerocaff-products.csv',
                ['SKU', 'Name', 'Weight(g)', 'Price(INR)', 'Stock', 'Batch', 'HS Code', 'Status'],
                filtered.map((p) => [p.sku, p.name, p.netWeightG, p.priceInr, p.stock, p.batchNumber, p.hsCode, p.status]),
              )
            }
          >
            <Download size={14} /> Export CSV
          </button>
          <button type="button" className="zc-btn zc-btn-gold" onClick={openNew}>
            <Plus size={15} /> Add New Product
          </button>
        </div>
      </div>

      <section className="zc-card">
        <div className="zc-toolbar">
          <div className="zc-toolbar-group" style={{ flex: 1, maxWidth: 380 }}>
            <Search size={15} color="#e5b752" />
            <input
              className="zc-input"
              placeholder="Search name, SKU, or batch..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="zc-pills">
            {(['all', 'active', 'draft', 'out_of_stock'] as const).map((s) => (
              <button
                key={s}
                type="button"
                className={`zc-pill-btn ${statusFilter === s ? 'is-active' : ''}`}
                onClick={() => setStatusFilter(s)}
              >
                {s.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        <div className="zc-table-wrap">
          <table className="zc-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU / HS Code</th>
                <th>Weight</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Batch / Expiry</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                      <Image src={p.images[0] || '/images/zerocaff-pouch-front.webp'} alt={p.name} width={44} height={44} className="zc-thumb" />
                      <div>
                        <strong style={{ display: 'block', color: '#fff' }}>{p.name}</strong>
                        <span style={{ fontSize: 11, color: '#a69d8b' }}>{p.category} · {p.caffeineMg} mg caffeine</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div>{p.sku}</div>
                    <span style={{ fontSize: 11, color: '#a69d8b' }}>HS {p.hsCode} · {p.countryOfOrigin}</span>
                  </td>
                  <td>{p.netWeightG} g</td>
                  <td>
                    <strong>{formatMoney(p.priceInr)}</strong>
                    {p.compareAtInr && (
                      <div style={{ fontSize: 11, color: '#736b5c', textDecoration: 'line-through' }}>
                        {formatMoney(p.compareAtInr)}
                      </div>
                    )}
                  </td>
                  <td>
                    {p.stock <= p.lowStockThreshold ? (
                      <span className="zc-low-pill">{p.stock} left</span>
                    ) : (
                      <span>{p.stock} units</span>
                    )}
                  </td>
                  <td>
                    <div>{p.batchNumber || '—'}</div>
                    <span style={{ fontSize: 11, color: '#a69d8b' }}>{p.expiryDate || '—'}</span>
                  </td>
                  <td><span className={`zc-badge zc-badge-${p.status}`}>{p.status.replace('_', ' ')}</span></td>
                  <td>
                    <div className="zc-toolbar-group">
                      <button type="button" className="zc-btn zc-btn-outline zc-btn-sm" onClick={() => openEdit(p)} aria-label="Edit"><Edit3 size={13} /></button>
                      <button type="button" className="zc-btn zc-btn-outline zc-btn-sm" onClick={() => duplicateProduct(p.id)} aria-label="Duplicate"><Copy size={13} /></button>
                      <button type="button" className="zc-btn zc-btn-danger zc-btn-sm" onClick={() => deleteProduct(p.id)} aria-label="Delete"><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {modalOpen && (
        <div className="zc-modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setModalOpen(false); }}>
          <form className="zc-modal zc-modal-lg" onSubmit={form.handleSubmit(onSubmit)}>
            <div className="zc-card-head">
              <h2 className="zc-card-title">{editingId ? 'Edit Product' : 'Add New Product'}</h2>
              <button type="button" className="zc-icon-btn" onClick={() => setModalOpen(false)}><X size={16} /></button>
            </div>

            <div className="zc-grid-2">
              <div className="zc-field">
                <label>Product Title *</label>
                <input className="zc-input" {...form.register('name')} />
                {form.formState.errors.name && <span className="zc-field-error">{form.formState.errors.name.message}</span>}
              </div>
              <div className="zc-field">
                <label>Hindi Title</label>
                <input className="zc-input" {...form.register('nameHi')} />
              </div>
            </div>

            <div className="zc-grid-3">
              <div className="zc-field">
                <label>Slug *</label>
                <input className="zc-input" {...form.register('slug')} placeholder="zerocaff-pouch-250g" />
                {form.formState.errors.slug && <span className="zc-field-error">{form.formState.errors.slug.message}</span>}
              </div>
              <div className="zc-field">
                <label>SKU *</label>
                <input className="zc-input" {...form.register('sku')} />
              </div>
              <div className="zc-field">
                <label>Barcode (EAN/GTIN)</label>
                <input className="zc-input" {...form.register('barcode')} />
              </div>
            </div>

            <div className="zc-grid-4">
              <div className="zc-field">
                <label>Weight (g) *</label>
                <input type="number" className="zc-input" {...form.register('netWeightG')} />
              </div>
              <div className="zc-field">
                <label>Price (INR) *</label>
                <input type="number" className="zc-input" {...form.register('priceInr')} />
              </div>
              <div className="zc-field">
                <label>Stock Qty *</label>
                <input type="number" className="zc-input" {...form.register('stock')} />
              </div>
              <div className="zc-field">
                <label>Status</label>
                <select className="zc-select" {...form.register('status')}>
                  <option value="active">Active</option>
                  <option value="draft">Draft</option>
                  <option value="out_of_stock">Out of Stock</option>
                </select>
              </div>
            </div>

            <div className="zc-field">
              <label>Description</label>
              <textarea className="zc-textarea" {...form.register('description')} />
            </div>

            <div className="zc-field">
              <label>Ingredients &amp; Allergens</label>
              <textarea className="zc-textarea" style={{ minHeight: 56 }} {...form.register('ingredients')} />
            </div>

            <div className="zc-grid-4">
              <div className="zc-field">
                <label>Caffeine (mg)</label>
                <input type="number" step="0.1" className="zc-input" {...form.register('caffeineMg')} />
              </div>
              <div className="zc-field">
                <label>HS Code</label>
                <input className="zc-input" {...form.register('hsCode')} />
              </div>
              <div className="zc-field">
                <label>Origin (ISO)</label>
                <input className="zc-input" maxLength={2} {...form.register('countryOfOrigin')} />
              </div>
              <div className="zc-field">
                <label>Batch #</label>
                <input className="zc-input" {...form.register('batchNumber')} />
              </div>
            </div>

            <div className="zc-grid-2">
              <div className="zc-field">
                <label>Manufacturing Date</label>
                <input type="date" className="zc-input" {...form.register('manufacturingDate')} />
              </div>
              <div className="zc-field">
                <label>Expiry Date</label>
                <input type="date" className="zc-input" {...form.register('expiryDate')} />
              </div>
            </div>

            <div className="zc-grid-2">
              <div className="zc-field">
                <label>SEO Title</label>
                <input className="zc-input" {...form.register('seoTitle')} />
              </div>
              <div className="zc-field">
                <label>SEO Description</label>
                <input className="zc-input" {...form.register('seoDescription')} />
              </div>
            </div>

            <div className="zc-field">
              <label>Product Images (Supabase Storage)</label>
              <div className="zc-toolbar-group">
                <label className="zc-btn zc-btn-outline zc-btn-sm">
                  <Upload size={13} /> {uploading ? 'Uploading...' : 'Upload Image'}
                  <input type="file" hidden accept="image/jpeg,image/png,image/webp,image/avif" onChange={handleFileUpload} />
                </label>
                {editingImages.map((img, i) => (
                  <div key={`${img}-${i}`} style={{ position: 'relative' }}>
                    <Image src={img} alt="" width={44} height={44} unoptimized className="zc-thumb" />
                    <button
                      type="button"
                      onClick={() => setEditingImages((prev) => prev.filter((_, idx) => idx !== i))}
                      style={{ position: 'absolute', top: -6, right: -6, width: 18, height: 18, borderRadius: '999px', border: 0, background: '#ef4444', color: '#fff', fontSize: 11, cursor: 'pointer' }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="zc-toolbar-group" style={{ justifyContent: 'flex-end', marginTop: 18 }}>
              <button type="button" className="zc-btn zc-btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className="zc-btn zc-btn-gold">Save Product</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
