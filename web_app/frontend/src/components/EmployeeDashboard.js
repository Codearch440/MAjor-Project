// EmployeeDashboard.js - Monochrome Minimalist Design
import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../App';

const API_URL = 'http://localhost:5000/api';

function EmployeeDashboard() {
  const [pendingOrders, setPendingOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [formData, setFormData] = useState({
      soldPrice: 0,
      soldQuantity: 0,
      soldToCustomerId: '',
      daysShippingReal: 0,
      daysShippingScheduled: 0,
      benefitPerOrder: 0
  });
  const [result, setResult] = useState(null);
  const { auth } = useContext(AuthContext);

  useEffect(() => {
    fetchPending();
    axios.get(`${API_URL}/admin/users`).then(res => setCustomers(res.data));
  }, []);

  const fetchPending = () => {
    axios.get(`${API_URL}/transactions/pending`)
      .then(res => setPendingOrders(res.data))
      .catch(err => console.error(err));
  }

  const handleSelectOrder = (order) => {
      setSelectedOrder(order);
      setResult(null);
      setFormData({
          soldPrice: order.originalPrice,
          soldQuantity: order.quantity,
          soldToCustomerId: order.customerId,
          daysShippingReal: 2,
          daysShippingScheduled: 2,
          benefitPerOrder: 100
      });
  };

  const handleChange = (e) => {
      setFormData({...formData, [e.target.name]: e.target.value});
  }

  const handleProcessSale = async (e) => {
    e.preventDefault();
    if(!selectedOrder) return;

    try {
        const res = await axios.post(`${API_URL}/transactions/sell`, {
            transactionId: selectedOrder._id,
            employeeId: auth.username,
            ...formData
        });
        setResult(res.data);
        fetchPending(); 
    } catch (err) {
        setResult({ error: 'Sale failed' });
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.pageTitle}>Employee Dashboard</h2>
        <p style={styles.pageSubtitle}>Process customer orders and fulfill requests</p>
      </div>

      <div style={styles.twoColumn}>
        
        {/* Pending Orders */}
        <div className="glass-card">
          <h3 style={styles.sectionTitle}>Pending Requests</h3>
          <p style={styles.sectionDesc}>Customer orders awaiting fulfillment</p>
          
          <div style={styles.ordersList}>
            {pendingOrders.length === 0 && (
              <div style={styles.emptyState}>No pending orders at the moment</div>
            )}
            {pendingOrders.map(order => (
                <div 
                  key={order._id} 
                  style={{
                    ...styles.orderCard,
                    ...(selectedOrder?._id === order._id ? styles.orderCardSelected : {})
                  }}
                  onClick={() => handleSelectOrder(order)}
                >
                    <div style={styles.orderHeader}>
                      <span style={styles.orderProduct}>{order.productName}</span>
                      <span style={styles.orderQty}>Qty: {order.quantity}</span>
                    </div>
                    <div style={styles.orderCustomer}>
                      Customer: {order.customerId}
                    </div>
                    <div style={styles.orderAction}>
                      {selectedOrder?._id === order._id ? 'Selected ✓' : 'Click to select'}
                    </div>
                </div>
            ))}
          </div>
        </div>

        {/* Processing Form */}
        <div className="glass-card">
          <h3 style={styles.sectionTitle}>Fulfill Order</h3>
          <p style={styles.sectionDesc}>Complete order details and process sale</p>
          
          {selectedOrder ? (
              <form onSubmit={handleProcessSale} style={styles.form}>
                  <div style={styles.selectedOrder}>
                    <span style={styles.label}>Processing Order</span>
                    <span style={styles.orderId}>{selectedOrder.orderId}</span>
                  </div>
                  
                  <div style={styles.formRow}>
                    <div style={styles.formGroup}>
                      <label style={styles.label}>Sold Quantity</label>
                      <input 
                        name="soldQuantity" 
                        type="number" 
                        value={formData.soldQuantity} 
                        onChange={handleChange} 
                        required 
                      />
                      <span style={styles.hint}>Requested: {selectedOrder.quantity}</span>
                    </div>
                    
                    <div style={styles.formGroup}>
                      <label style={styles.label}>Sale Price</label>
                      <input 
                        name="soldPrice" 
                        type="number" 
                        value={formData.soldPrice} 
                        onChange={handleChange} 
                        required 
                      />
                      <span style={styles.hint}>Original: ${selectedOrder.originalPrice}</span>
                    </div>
                  </div>

                  <div style={styles.formGroup}>
                    <label style={styles.label}>Customer</label>
                    <select name="soldToCustomerId" value={formData.soldToCustomerId} onChange={handleChange} required>
                        <option value="">-- Select Customer --</option>
                        {customers.map(c => <option key={c._id} value={c._id}>{c.username} ({c.role})</option>)}
                    </select>
                  </div>

                  <div style={styles.formRow}>
                    <div style={styles.formGroup}>
                      <label style={styles.label}>Scheduled Days</label>
                      <input 
                        name="daysShippingScheduled" 
                        type="number" 
                        value={formData.daysShippingScheduled} 
                        onChange={handleChange} 
                        required 
                      />
                    </div>

                    <div style={styles.formGroup}>
                      <label style={styles.label}>Actual Days</label>
                      <input 
                        name="daysShippingReal" 
                        type="number" 
                        value={formData.daysShippingReal} 
                        onChange={handleChange} 
                        required 
                      />
                    </div>
                  </div>

                  <div style={styles.formGroup}>
                    <label style={styles.label}>Benefit Per Order</label>
                    <input 
                      name="benefitPerOrder" 
                      type="number" 
                      value={formData.benefitPerOrder} 
                      onChange={handleChange} 
                      required 
                    />
                  </div>

                  <button type="submit" className="btn" style={styles.submitBtn}>
                    Process Sale
                  </button>
              </form>
          ) : (
            <div style={styles.emptyState}>
              Select an order from the left to begin processing
            </div>
          )}

          {/* Result Display */}
          {result && (
              <div style={{...styles.resultBox, ...(result.error ? styles.resultError : styles.resultSuccess)}}>
                  {result.error ? (
                      <>
                        <div style={styles.resultTitle}>Error</div>
                        <div style={styles.resultText}>Failed to process order</div>
                      </>
                  ) : (
                      <>
                        <div style={styles.resultTitle}>Success</div>
                        <div style={styles.resultText}>Order {result.transaction?.orderId} processed</div>
                        <div style={styles.resultHint}>Data sent for AI verification</div>
                      </>
                  )}
              </div>
          )}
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
  twoColumn: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
    gap: '24px',
    alignItems: 'start',
  },
  sectionTitle: {
    fontSize: '20px',
    fontWeight: '600',
    margin: '0 0 4px 0',
  },
  sectionDesc: {
    fontSize: '14px',
    color: '#666',
    margin: '0 0 20px 0',
  },
  ordersList: {
    maxHeight: '600px',
    overflowY: 'auto',
  },
  emptyState: {
    padding: '40px',
    textAlign: 'center',
    color: '#999',
    fontSize: '14px',
    border: '1px dashed #ddd',
    borderRadius: '4px',
  },
  orderCard: {
    padding: '16px',
    border: '1px solid #e5e5e5',
    borderRadius: '4px',
    marginBottom: '12px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    backgroundColor: '#fafafa',
  },
  orderCardSelected: {
    border: '2px solid #000',
    backgroundColor: '#fff',
  },
  orderHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  orderProduct: {
    fontSize: '15px',
    fontWeight: '600',
  },
  orderQty: {
    fontSize: '13px',
    color: '#666',
    fontWeight: '500',
  },
  orderCustomer: {
    fontSize: '14px',
    color: '#666',
    marginBottom: '8px',
  },
  orderAction: {
    fontSize: '12px',
    color: '#999',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  form: {
    marginTop: '20px',
  },
  selectedOrder: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px',
    backgroundColor: '#f9f9f9',
    border: '1px solid #e5e5e5',
    borderRadius: '4px',
    marginBottom: '24px',
  },
  orderId: {
    fontWeight: '600',
    fontSize: '15px',
  },
  formRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  formGroup: {
    marginBottom: '20px',
  },
  label: {
    display: 'block',
    fontSize: '13px',
    fontWeight: '500',
    color: '#333',
    marginBottom: '6px',
    letterSpacing: '0.3px',
  },
  hint: {
    display: 'block',
    fontSize: '12px',
    color: '#999',
    marginTop: '4px',
  },
  submitBtn: {
    marginTop: '8px',
  },
  resultBox: {
    marginTop: '24px',
    padding: '20px',
    borderRadius: '4px',
    border: '2px solid',
  },
  resultSuccess: {
    backgroundColor: '#fafafa',
    borderColor: '#000',
  },
  resultError: {
    backgroundColor: '#f5f5f5',
    borderColor: '#ddd',
  },
  resultTitle: {
    fontSize: '16px',
    fontWeight: '600',
    marginBottom: '8px',
  },
  resultText: {
    fontSize: '14px',
    marginBottom: '4px',
  },
  resultHint: {
    fontSize: '13px',
    color: '#666',
    fontStyle: 'italic',
  },
};

export default EmployeeDashboard;