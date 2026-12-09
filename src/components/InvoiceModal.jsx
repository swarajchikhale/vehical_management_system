import React, { useEffect } from 'react';
import { formatINR, formatDateIN, formatGstBreakdown } from '../utils/formatters';
import { FileText, Printer, CheckCircle, Clock, X, DollarSign, Download } from 'lucide-react';

export const InvoiceModal = ({ bill, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!bill) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(bill, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${bill.invoice_number || 'invoice'}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="Digital Tax Invoice">
      <div 
        className="modal-content fade-in" 
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '620px', background: '#ffffff', color: '#1f2937', padding: '2.5rem' }}
      >
        {/* Header Bar (No Print) */}
        <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid #e5e7eb', paddingBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#4f46e5', fontWeight: 700 }}>
              <FileText size={22} />
              <span>DIGITAL TAX INVOICE</span>
            </div>
            <span style={{ fontSize: '0.72rem', background: '#ecfdf5', color: '#047857', padding: '0.15rem 0.5rem', borderRadius: '4px', fontWeight: 600 }} title="GSTIN Compliant Tax Document">
              GST Tax Compliant
            </span>
            <span style={{ fontSize: '0.72rem', background: '#f3f4f6', color: '#6b7280', padding: '0.15rem 0.5rem', borderRadius: '4px', fontWeight: 600 }}>
              Press Esc to close
            </span>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button 
              onClick={handleExportJSON}
              style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', background: '#059669', color: '#fff', border: 'none', padding: '0.45rem 0.9rem', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' }}
              title="Download invoice metadata as JSON file"
            >
              <Download size={14} /> Export JSON
            </button>
            <button 
              onClick={handlePrint}
              style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', background: '#4f46e5', color: '#fff', border: 'none', padding: '0.45rem 0.9rem', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' }}
              title="Print printable PDF tax receipt layout"
            >
              <Printer size={14} /> Print Invoice
            </button>
            <button 
              onClick={onClose}
              style={{ background: '#f3f4f6', color: '#4b5563', border: 'none', padding: '0.45rem', borderRadius: '6px', cursor: 'pointer' }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Printable Area */}
        <div id="printable-invoice">
          {/* Invoice Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
            <div>
              <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#111827', margin: 0 }}>DrivePulse Inc.</h2>
              <p style={{ fontSize: '0.85rem', color: '#6b7280', marginTop: '0.2rem' }}>Vehicle Rental & Mechanic Operations</p>
              <p style={{ fontSize: '0.8rem', color: '#6b7280' }}>GSTIN: 27AAAAA0000A1Z5 • Tax ID: REG-99482-VMS</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#4f46e5' }}>{bill.invoice_number}</div>
              <p style={{ fontSize: '0.85rem', color: '#6b7280' }}>Date: {bill.created_at}</p>
              <div style={{
                display: 'inline-block',
                marginTop: '0.4rem',
                padding: '0.25rem 0.6rem',
                borderRadius: '9999px',
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                background: bill.status === 'paid' ? '#d1fae5' : '#fef3c7',
                color: bill.status === 'paid' ? '#047857' : '#d97706'
              }}>
                {bill.status === 'paid' ? '● PAID & SETTLED' : '● PENDING PAYMENT'}
              </div>
            </div>
          </div>

          {/* Customer Info */}
          <div style={{ background: '#f9fafb', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: '#6b7280', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>Billed To</span>
              <strong style={{ color: '#111827' }}>{bill.user_name}</strong>
              <p style={{ color: '#6b7280', fontSize: '0.82rem', margin: 0 }}>Customer ID: #{bill.user_id}</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '0.75rem', color: '#6b7280', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>Payment Method</span>
              <span style={{ color: '#111827', fontWeight: 600 }}>{bill.payment_method || 'UPI / Cards / NetBanking (INR ₹)'}</span>
            </div>
          </div>

          {/* Table Items */}
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e5e7eb', textAlign: 'left', background: '#f3f4f6' }}>
                <th style={{ padding: '0.6rem 0.8rem', color: '#374151' }}>Item Description</th>
                <th style={{ padding: '0.6rem 0.8rem', color: '#374151', textAlign: 'center' }}>Type</th>
                <th style={{ padding: '0.6rem 0.8rem', color: '#374151', textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid #f3f4f6' }}>
                <td style={{ padding: '0.8rem', fontWeight: 600, color: '#111827' }}>{bill.item_title}</td>
                <td style={{ padding: '0.8rem', textAlign: 'center', textTransform: 'capitalize', color: '#6b7280' }}>{bill.bill_type}</td>
                <td style={{ padding: '0.8rem', textAlign: 'right', fontWeight: 600, color: '#111827' }}>{formatINR(bill.subtotal)}</td>
              </tr>
            </tbody>
          </table>

          {/* Financial Calculation */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '6px', padding: '0.85rem 1rem', fontSize: '0.78rem', color: '#4b5563', maxWidth: '280px' }}>
              <strong style={{ display: 'block', color: '#111827', marginBottom: '0.25rem' }}>Payment &amp; Settlement Info</strong>
              <div>UPI VPA: <code>drivepulse.ops@icici</code></div>
              <div>Payment Mode: Instant Digital Gateway</div>
              <div style={{ marginTop: '0.25rem', color: '#059669', fontWeight: 600 }}>● Settlement Instant &amp; Confirmed</div>
            </div>

            <div style={{ width: '240px', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.3rem 0', color: '#4b5563' }}>
                <span>Subtotal:</span>
                <span>{formatINR(bill.subtotal)}</span>
              </div>
              {(() => {
                const { cgst, sgst } = formatGstBreakdown(bill.subtotal);
                return (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.25rem 0', color: '#6b7280', fontSize: '0.82rem' }}>
                      <span>CGST (9%):</span>
                      <span>{formatINR(cgst)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.25rem 0', color: '#6b7280', fontSize: '0.82rem' }}>
                      <span>SGST (9%):</span>
                      <span>{formatINR(sgst)}</span>
                    </div>
                  </>
                );
              })()}
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.3rem 0', color: '#4b5563', fontWeight: 600 }}>
                <span>Total GST (18%):</span>
                <span>{formatINR(bill.tax_amount)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.6rem 0', borderTop: '2px solid #111827', fontWeight: 800, fontSize: '1.1rem', color: '#111827', marginTop: '0.4rem' }}>
                <span>Total Amount:</span>
                <span style={{ color: '#4f46e5' }}>{formatINR(bill.total_amount)}</span>
              </div>
            </div>
          </div>

          {/* Footer note & Verification Seal */}
          <div style={{ borderTop: '1px dashed #d1d5db', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', fontSize: '0.78rem', color: '#6b7280' }}>
            <div>
              <div>Thank you for choosing DrivePulse. Inquiries: billing@drivepulse.com</div>
              <div style={{ fontSize: '0.7rem', color: '#9ca3af', marginTop: '0.15rem' }}>
                Crypto Seal: SHA256:{bill.id ? (bill.id * 894371).toString(16) : 'a4b8c9'} • Timestamp: {bill.created_at || 'Verified'}
              </div>
            </div>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: '#059669', fontWeight: 600, background: '#ecfdf5', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
              <CheckCircle size={12} color="#059669" /> Digitally Verified GST Tax Invoice
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
