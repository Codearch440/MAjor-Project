// AdminDashboard.js - Monochrome Minimalist Design
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/admin';

function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [blockchainRecords, setBlockchainRecords] = useState([]);
  const [allTransactions, setAllTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMongoData();
  }, []);

  const fetchMongoData = () => {
    axios.get(`${API_URL}/users`).then(res => setUsers(res.data));
    axios.get(`${API_URL}/all-transactions`).then(res => setAllTransactions(res.data));
  };

  const queryBlockchain = () => {
    setLoading(true);
    setError('');
    axios.get(`${API_URL}/fraud-records`)
      .then(res => {
        setBlockchainRecords(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError('Failed to connect to Blockchain. Check backend logs.');
        setLoading(false);
      });
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h2 style={styles.pageTitle}>Admin Dashboard</h2>
        <p style={styles.pageSubtitle}>System Overview & Blockchain Monitoring</p>
      </div>

      {/* Blockchain Section */}
      <div className="glass-card" style={styles.blockchainSection}>
        <div style={styles.sectionHeader}>
          <div>
            <h3 style={styles.sectionTitle}>Blockchain Fraud Ledger</h3>
            <p style={styles.sectionDesc}>Immutable records stored on distributed ledger</p>
          </div>
          <button 
            onClick={queryBlockchain} 
            disabled={loading} 
            className="btn"
            style={styles.queryBtn}
          >
            {loading ? 'Querying...' : 'Query Blockchain'}
          </button>
        </div>
        
        {error && <div style={styles.errorBox}>{error}</div>}

        <div style={styles.recordsContainer}>
            {blockchainRecords.length === 0 && !loading && (
              <div style={styles.emptyState}>No records fetched yet. Click "Query Blockchain" to load data.</div>
            )}
            {blockchainRecords.map((rec, i) => (
                <div key={i} style={styles.fraudCard}>
                    <div style={styles.fraudHeader}>
                      <span style={styles.fraudBadge}>FRAUD DETECTED</span>
                      <span style={styles.fraudTime}>{rec.timestamp}</span>
                    </div>
                    <div style={styles.fraudDetails}>
                      <div style={styles.fraudRow}>
                        <span style={styles.fraudLabel}>Type:</span>
                        <span style={styles.fraudValue}>{rec.fraudType}</span>
                      </div>
                      <div style={styles.fraudRow}>
                        <span style={styles.fraudLabel}>Order ID:</span>
                        <span style={styles.fraudValue}>{rec.orderId}</span>
                      </div>
                      <div style={styles.fraudRow}>
                        <span style={styles.fraudLabel}>Employee:</span>
                        <span style={styles.fraudValue}>{rec.employeeId}</span>
                      </div>
                      <div style={styles.fraudRow}>
                        <span style={styles.fraudLabel}>Product:</span>
                        <span style={styles.fraudValue}>{rec.productId}</span>
                      </div>
                      <div style={styles.fraudRow}>
                        <span style={styles.fraudLabel}>Amount:</span>
                        <span style={styles.fraudValue}>${rec.amount}</span>
                      </div>
                    </div>
                </div>
            ))}
        </div>
      </div>

      {/* Two Column Layout */}
      <div style={styles.twoColumn}>
          
          {/* Transactions */}
          <div className="glass-card" style={styles.column}>
            <h3 style={styles.sectionTitle}>Transaction Monitor</h3>
            <p style={styles.sectionDesc}>AI-powered fraud detection system</p>
            
            <div style={styles.listContainer}>
                {allTransactions.length === 0 && (
                  <div style={styles.emptyState}>No transactions found</div>
                )}
                {allTransactions.map(tx => (
                    <div key={tx._id} style={styles.transactionCard}>
                        <div style={styles.txHeader}>
                          <span style={styles.txOrderId}>{tx.orderId}</span>
                          {tx.isFraud ? (
                            <span style={styles.txBadgeFraud}>FRAUD</span>
                          ) : (
                            <span style={styles.txBadgeGenuine}>GENUINE</span>
                          )}
                        </div>
                        <div style={styles.txStatus}>
                          Status: <strong>{tx.deliveryStatus}</strong>
                        </div>
                    </div>
                ))}
            </div>
          </div>

          {/* Users */}
          <div className="glass-card" style={styles.column}>
            <h3 style={styles.sectionTitle}>User Management</h3>
            <p style={styles.sectionDesc}>System user accounts</p>
            
            <div style={styles.listContainer}>
                {users.length === 0 && (
                  <div style={styles.emptyState}>No users found</div>
                )}
                {users.map(u => (
                    <div key={u._id} style={styles.userCard}>
                        <div style={styles.userName}>{u.username}</div>
                        <div style={styles.userRole}>{u.role}</div>
                    </div>
                ))}
            </div>
          </div>

      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: '24px',
    maxWidth: '1400px',
    margin: '0 auto',
  },
  header: {
    marginBottom: '32px',
  },
  pageTitle: {
    fontSize: '32px',
    fontWeight: '600',
    margin: '0 0 8px 0',
    letterSpacing: '-0.5px',
  },
  pageSubtitle: {
    fontSize: '16px',
    color: '#666',
    margin: 0,
  },
  blockchainSection: {
    marginBottom: '24px',
    borderLeft: '3px solid #000',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '24px',
    flexWrap: 'wrap',
    gap: '16px',
  },
  sectionTitle: {
    fontSize: '20px',
    fontWeight: '600',
    margin: '0 0 4px 0',
  },
  sectionDesc: {
    fontSize: '14px',
    color: '#666',
    margin: 0,
  },
  queryBtn: {
    width: 'auto',
    padding: '10px 24px',
  },
  errorBox: {
    padding: '12px',
    backgroundColor: '#f5f5f5',
    border: '1px solid #ddd',
    borderRadius: '4px',
    color: '#000',
    fontSize: '14px',
    marginBottom: '20px',
  },
  recordsContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '16px',
  },
  emptyState: {
    padding: '40px',
    textAlign: 'center',
    color: '#999',
    fontSize: '14px',
    gridColumn: '1 / -1',
  },
  fraudCard: {
    border: '2px solid #000',
    borderRadius: '4px',
    padding: '16px',
    backgroundColor: '#fafafa',
  },
  fraudHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    paddingBottom: '12px',
    borderBottom: '1px solid #e5e5e5',
  },
  fraudBadge: {
    display: 'inline-block',
    padding: '4px 10px',
    backgroundColor: '#000',
    color: '#fff',
    fontSize: '11px',
    fontWeight: '600',
    letterSpacing: '0.5px',
    borderRadius: '2px',
  },
  fraudTime: {
    fontSize: '12px',
    color: '#666',
  },
  fraudDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  fraudRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '14px',
  },
  fraudLabel: {
    color: '#666',
  },
  fraudValue: {
    fontWeight: '500',
    color: '#000',
  },
  twoColumn: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
    gap: '24px',
  },
  column: {
    height: 'fit-content',
  },
  listContainer: {
    maxHeight: '500px',
    overflowY: 'auto',
    marginTop: '16px',
  },
  transactionCard: {
    padding: '16px',
    border: '1px solid #e5e5e5',
    borderRadius: '4px',
    marginBottom: '12px',
    backgroundColor: '#fafafa',
  },
  txHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  txOrderId: {
    fontSize: '15px',
    fontWeight: '600',
  },
  txBadgeFraud: {
    padding: '3px 8px',
    backgroundColor: '#000',
    color: '#fff',
    fontSize: '11px',
    fontWeight: '600',
    letterSpacing: '0.5px',
    borderRadius: '2px',
  },
  txBadgeGenuine: {
    padding: '3px 8px',
    border: '1px solid #000',
    color: '#000',
    fontSize: '11px',
    fontWeight: '600',
    letterSpacing: '0.5px',
    borderRadius: '2px',
  },
  txStatus: {
    fontSize: '14px',
    color: '#666',
  },
  userCard: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px',
    border: '1px solid #e5e5e5',
    borderRadius: '4px',
    marginBottom: '12px',
    backgroundColor: '#fafafa',
  },
  userName: {
    fontSize: '15px',
    fontWeight: '600',
  },
  userRole: {
    fontSize: '13px',
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
};

export default AdminDashboard;