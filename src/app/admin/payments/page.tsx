'use client';

import { CreditCard, Download, RotateCcw } from 'lucide-react';
import { useAdmin } from '@/components/admin/admin-context';

export default function PaymentsPage() {
  const { payments, refundPayment, formatMoney, exportCsv } = useAdmin();

  const capturedTotal = payments.filter((p) => p.status === 'paid').reduce((s, p) => s + p.amountInr, 0);
  const refundedTotal = payments.filter((p) => p.status === 'refunded').reduce((s, p) => s + p.amountInr, 0);
  const codTotal = payments.filter((p) => p.status === 'cod_due').reduce((s, p) => s + p.amountInr, 0);

  return (
    <>
      <div className="zc-page-head">
        <div>
          <h1>Payments &amp; Transactions</h1>
          <p>Razorpay captures, international card settlements, Cash on Delivery dues, and refunds.</p>
        </div>
        <button
          type="button"
          className="zc-btn zc-btn-gold"
          onClick={() =>
            exportCsv(
              'zerocaff-payments.csv',
              ['Order #', 'Provider', 'Payment ID', 'Method', 'Currency', 'Amount (INR)', 'Status', 'Date'],
              payments.map((p) => [p.orderNumber, p.provider, p.providerPaymentId, p.method, p.currency, p.amountInr, p.status, p.createdAt]),
            )
          }
        >
          <Download size={14} /> Export Ledger
        </button>
      </div>

      <div className="zc-grid-3">
        <div className="zc-card"><span style={{ fontSize: 11, color: '#a69d8b' }}>Captured Online</span><strong style={{ display: 'block', fontSize: 24, marginTop: 6, color: '#86efac' }}>{formatMoney(capturedTotal)}</strong></div>
        <div className="zc-card"><span style={{ fontSize: 11, color: '#a69d8b' }}>COD Receivable</span><strong style={{ display: 'block', fontSize: 24, marginTop: 6, color: '#fcd34d' }}>{formatMoney(codTotal)}</strong></div>
        <div className="zc-card"><span style={{ fontSize: 11, color: '#a69d8b' }}>Refunded Total</span><strong style={{ display: 'block', fontSize: 24, marginTop: 6, color: '#fca5a5' }}>{formatMoney(refundedTotal)}</strong></div>
      </div>

      <section className="zc-card">
        <div className="zc-card-head">
          <h2 className="zc-card-title"><CreditCard size={17} /> Transaction Log</h2>
        </div>
        <div className="zc-table-wrap">
          <table className="zc-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Provider / Ref</th>
                <th>Method</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((tx) => (
                <tr key={tx.id}>
                  <td><strong>{tx.orderNumber}</strong></td>
                  <td>{tx.customerEmail}</td>
                  <td><div>{tx.provider}</div><span style={{ fontSize: 11, color: '#a69d8b' }}>{tx.providerPaymentId}</span></td>
                  <td>{tx.method} ({tx.currency})</td>
                  <td><strong>{formatMoney(tx.amountInr)}</strong></td>
                  <td><span className={`zc-badge zc-badge-${tx.status}`}>{tx.status.replace('_', ' ')}</span></td>
                  <td>{new Date(tx.createdAt).toLocaleDateString()}</td>
                  <td>
                    {tx.status === 'paid' && (
                      <button type="button" className="zc-btn zc-btn-danger zc-btn-sm" onClick={() => refundPayment(tx.id)}>
                        <RotateCcw size={12} /> Refund
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
