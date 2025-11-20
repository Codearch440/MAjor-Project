import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/admin';

function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [blockchainRecords, setBlockchainRecords] = useState([]);
  const [allTransactions, setAllTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Load basic data on start
  useEffect(() => {
    fetchMongoData();
  }, []);

  const fetchMongoData = () => {
    // Fetch Users
    axios.get(`${API_URL}/users`).then(res => setUsers(res.data));
    // Fetch All Transactions (MongoDB)
    axios.get(`${API_URL}/all-transactions`).then(res => setAllTransactions(res.data));
  };

  // Fetch fraud records (from BLOCKCHAIN)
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
    <div style={{ padding: '20px' }}>
      <h2>Admin Dashboard</h2>

      {/* --- SECTION 1: BLOCKCHAIN (The Immutable Truth) --- */}
      <div style={styles.sectionRed}>
        <h3>🛡️ Blockchain Fraud Ledger (Immutable)</h3>
        <p>These records are permanent and cannot be deleted.</p>
        
        <button onClick={queryBlockchain} disabled={loading} style={styles.btnBig}>
          {loading ? 'Querying Blockchain...' : '🔍 Query Blockchain Records'}
        </button>
        
        {error && <p style={{color: 'red'}}>{error}</p>}

        <div style={styles.tableBox}>
            {blockchainRecords.length === 0 && <p>No records fetched yet.</p>}
            {blockchainRecords.map((rec, i) => (
                <div key={i} style={styles.fraudCard}>
                    <span style={styles.badge}>FRAUD DETECTED</span>
                    <p><strong>Type: {rec.fraudType}</strong></p>
                    <p><small>Time: {rec.timestamp}</small></p>
                    <p>Order ID: {rec.orderId} | Employee: {rec.employeeId}</p>
                    <p>Product: {rec.productId} | Price: ${rec.amount}</p>
                </div>
            ))}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
          
          {/* --- SECTION 2: MONGODB TRANSACTIONS (AI Monitor) --- */}
          <div style={{ flex: 1, ...styles.section }}>
            <h3>📊 All Transactions (AI Monitor)</h3>
            <div style={styles.listBox}>
                {allTransactions.map(tx => (
                    <div key={tx._id} style={{
                        ...styles.listItem, 
                        borderLeft: tx.isFraud ? '5px solid red' : '5px solid green'
                    }}>
                        <p><strong>Order: {tx.orderId}</strong></p>
                        <p>Status: <strong>{tx.deliveryStatus}</strong></p>
                        <p>AI Prediction: {tx.isFraud ? 'FRAUD' : 'Genuine'}</p>
                    </div>
                ))}
            </div>
          </div>

          {/* --- SECTION 3: USER MANAGEMENT --- */}
          <div style={{ flex: 1, ...styles.section }}>
            <h3>👥 User Management</h3>
            <div style={styles.listBox}>
                {users.map(u => (
                    <div key={u._id} style={styles.listItem}>
                        <strong>{u.username}</strong> - {u.role}
                    </div>
                ))}
            </div>
          </div>

      </div>
    </div>
  );
}

const styles = {
    sectionRed: { border: '2px solid #d9534f', borderRadius: '8px', padding: '20px', background: '#fff5f5', marginBottom: '20px' },
    section: { border: '1px solid #ccc', borderRadius: '8px', padding: '20px', background: '#fff' },
    btnBig: { padding: '15px 30px', fontSize: '16px', background: '#d9534f', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' },
    tableBox: { marginTop: '15px', maxHeight: '300px', overflowY: 'auto' },
    fraudCard: { background: 'white', border: '1px solid #ffcccc', padding: '15px', marginBottom: '10px', borderRadius: '5px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' },
    badge: { background: 'red', color: 'white', padding: '3px 8px', borderRadius: '3px', fontSize: '12px', fontWeight: 'bold' },
    listBox: { maxHeight: '400px', overflowY: 'auto' },
    listItem: { padding: '10px', borderBottom: '1px solid #eee' }
};

export default AdminDashboard;