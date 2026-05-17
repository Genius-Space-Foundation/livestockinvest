'use client';

import { useState } from 'react';
import useStore from '@/store/useStore';
import { 
  CreditCard, 
  Search, 
  Download, 
  CheckCircle2, 
  Clock, 
  XCircle,
  ExternalLink,
  ChevronRight,
  RefreshCw,
  Loader,
  Eye,
  ShieldCheck,
  Image as ImageIcon,
  X
} from 'lucide-react';
import styles from './payments.module.css';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function AdminPaymentsPage() {
  const { payments, fetchPayments, verifyPayment, approveManualPayment } = useStore();
  const [search, setSearch] = useState('');
  const [verifyingRef, setVerifyingRef] = useState(null);
  const [approvingId, setApprovingId] = useState(null);
  const [previewProof, setPreviewProof] = useState(null); // { imageUrl, payment }

  const handleVerify = async (ref) => {
    setVerifyingRef(ref);
    try {
      await verifyPayment(ref);
      await fetchPayments();
    } finally {
      setVerifyingRef(null);
    }
  };

  const handleApprove = async (id) => {
    if (!window.confirm('Are you sure you want to approve this payment? This will credit the user\'s wallet.')) return;
    setApprovingId(id);
    try {
      await approveManualPayment(id);
      setPreviewProof(null);
    } finally {
      setApprovingId(null);
    }
  };

  const openProofPreview = (payment) => {
    const imageUrl = payment.paymentProof?.startsWith('http') 
      ? payment.paymentProof 
      : `${API_URL}${payment.paymentProof}`;
    setPreviewProof({ imageUrl, payment });
  };

  const filteredPayments = payments.filter(p => 
    (p.user?.fullName?.toLowerCase() || '').includes(search.toLowerCase()) ||
    (p.reference?.toLowerCase() || '').includes(search.toLowerCase())
  );

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Payment Transactions</h1>
          <p className="page-subtitle">Monitor all platform revenue and transaction statuses</p>
        </div>
        <button className="btn btn-secondary" onClick={fetchPayments}>
          <RefreshCw size={18} /> Refresh Data
        </button>
      </div>

      <div className="card" style={{ marginBottom: 'var(--space-xl)' }}>
        <div className={styles.filterRow}>
          <div className={styles.searchBox}>
            <Search size={16} />
            <input 
              type="text" 
              placeholder="Search by user or reference..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>User</th>
              <th>Reference</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Method</th>
              <th>Proof</th>
              <th>Status</th>
              <th className="text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredPayments.length > 0 ? (
              filteredPayments.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className={styles.userCell}>
                      <strong>{p.user?.fullName || 'Anonymous'}</strong>
                      <span>{p.user?.email}</span>
                    </div>
                  </td>
                  <td>
                    <code className="text-xs">{p.reference}</code>
                  </td>
                  <td>
                    <span className="font-bold">GHS {p.amount?.toLocaleString()}</span>
                  </td>
                  <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div className="flex items-center gap-xs">
                      {p.method === 'manual' ? <ShieldCheck size={14} style={{ color: 'var(--accent-primary)' }} /> : <CreditCard size={14} className="text-muted" />}
                      <span>{p.method === 'manual' ? 'Manual' : 'Paystack'}</span>
                    </div>
                  </td>
                  <td>
                    {p.method === 'manual' && p.paymentProof ? (
                      <button 
                        className={`${styles.proofBtn}`}
                        onClick={() => openProofPreview(p)}
                        title="View Payment Proof"
                      >
                        <Eye size={14} />
                        <span>View</span>
                      </button>
                    ) : (
                      <span className="text-muted text-xs">—</span>
                    )}
                  </td>
                  <td>
                    <div className={`${styles.statusBadge} ${styles[p.status?.toLowerCase()]}`}>
                      {p.status === 'success' && <CheckCircle2 size={12} />}
                      {p.status === 'pending' && <Clock size={12} />}
                      {p.status === 'failed' && <XCircle size={12} />}
                      <span>{p.status}</span>
                    </div>
                  </td>
                  <td>
                    <div className="flex justify-center gap-sm">
                      {p.status === 'pending' && p.method === 'manual' && (
                        <button 
                          className={`${styles.actionBtn} ${styles.approveBtn}`}
                          onClick={() => handleApprove(p.id)}
                          disabled={approvingId === p.id}
                          title="Approve Payment"
                        >
                          {approvingId === p.id ? <Loader size={14} className="spin" /> : <CheckCircle2 size={14} />}
                        </button>
                      )}

                      {p.status === 'pending' && p.method === 'automatic' && (
                        <button 
                          className={`${styles.actionBtn} ${styles.verifyBtn}`}
                          onClick={() => handleVerify(p.reference)}
                          disabled={verifyingRef === p.reference}
                          title="Verify with Paystack"
                        >
                          {verifyingRef === p.reference ? <Loader size={14} className="spin" /> : <RefreshCw size={14} />}
                        </button>
                      )}

                      {p.status === 'success' && (
                        <span className={styles.approvedLabel}>✓ Done</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="text-center py-10">
                  <div className="empty-state">
                    <p>No payment records found.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ── Proof Preview Modal ── */}
      {previewProof && (
        <div className={styles.proofOverlay} onClick={() => setPreviewProof(null)}>
          <div className={styles.proofModal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.proofHeader}>
              <h3>Payment Proof</h3>
              <button className={styles.proofClose} onClick={() => setPreviewProof(null)}>
                <X size={18} />
              </button>
            </div>
            
            <div className={styles.proofMeta}>
              <div className={styles.proofMetaRow}>
                <span>User:</span>
                <strong>{previewProof.payment.user?.fullName || 'Unknown'}</strong>
              </div>
              <div className={styles.proofMetaRow}>
                <span>Amount:</span>
                <strong>GHS {previewProof.payment.amount?.toLocaleString()}</strong>
              </div>
              <div className={styles.proofMetaRow}>
                <span>Reference:</span>
                <code>{previewProof.payment.reference}</code>
              </div>
              <div className={styles.proofMetaRow}>
                <span>Date:</span>
                <strong>{new Date(previewProof.payment.createdAt).toLocaleString()}</strong>
              </div>
              <div className={styles.proofMetaRow}>
                <span>Status:</span>
                <div className={`${styles.statusBadge} ${styles[previewProof.payment.status?.toLowerCase()]}`}>
                  {previewProof.payment.status}
                </div>
              </div>
            </div>

            <div className={styles.proofImageWrap}>
              <img 
                src={previewProof.imageUrl} 
                alt="Payment proof screenshot" 
                className={styles.proofImage}
              />
            </div>

            {previewProof.payment.status === 'pending' && (
              <div className={styles.proofActions}>
                <button 
                  className="btn btn-primary"
                  onClick={() => handleApprove(previewProof.payment.id)}
                  disabled={approvingId === previewProof.payment.id}
                >
                  <CheckCircle2 size={16} />
                  {approvingId === previewProof.payment.id ? 'Approving...' : 'Approve & Credit Wallet'}
                </button>
                <button 
                  className="btn btn-ghost"
                  onClick={() => setPreviewProof(null)}
                >
                  Close
                </button>
              </div>
            )}

            {previewProof.payment.status === 'success' && (
              <div className={styles.proofApprovedBanner}>
                <CheckCircle2 size={18} />
                <span>This payment has been approved and the user's wallet has been credited.</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
