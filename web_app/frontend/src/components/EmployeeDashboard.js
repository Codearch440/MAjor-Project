import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../App';

const API_URL = 'http://localhost:5000/api';

function EmployeeDashboard() {
  const [pendingOrders, setPendingOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [customers, setCustomers] = useState([]);
  
  // Form Data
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
    <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
        
        {/* Left: Pending Orders - Now inside a Glass Card */}
        <div className="glass-card" style={{ flex: 1 }}>
            <h3>Pending Customer Requests</h3>
            <div style={styles.logBox}>
                {pendingOrders.length === 0 && <p>No pending requests.</p>}
                {pendingOrders.map(order => (
                    <div key={order._id} style={styles.logItem}>
                        <p><strong>{order.productName}</strong> (Qty: {order.quantity})</p>
                        <p>Req By: {order.customerId}</p>
                        <button onClick={() => handleSelectOrder(order)} className="btn">Select to Fulfill</button>
                    </div>
                ))}
            </div>
        </div>

        {/* Right: Processing Form - Also inside a Glass Card */}
        <div className="glass-card" style={{ flex: 1 }}>
            <h3>Fulfill Order</h3>
            {selectedOrder ? (
                <form onSubmit={handleProcessSale}>
                    <p><strong>Processing Order:</strong> {selectedOrder.orderId}</p>
                    
                    <label>Sold Quantity (Req: {selectedOrder.quantity})</label>
                    <input name="soldQuantity" type="number" value={formData.soldQuantity} onChange={handleChange} required />
                    
                    <label>Sale Price (Original: {selectedOrder.originalPrice})</label>
                    <input name="soldPrice" type="number" value={formData.soldPrice} onChange={handleChange} required />

                    <label>Sold To Customer (ID)</label>
                    <select name="soldToCustomerId" value={formData.soldToCustomerId} onChange={handleChange} required>
                        <option value="">-- Select Customer --</option>
                        {customers.map(c => <option key={c._id} value={c._id}>{c.username} ({c.role})</option>)}
                    </select>

                    <label>Benefit Per Order</label>
                    <input name="benefitPerOrder" type="number" value={formData.benefitPerOrder} onChange={handleChange} required />

                    <label>Scheduled Days</label>
                    <input name="daysShippingScheduled" type="number" value={formData.daysShippingScheduled} onChange={handleChange} required />

                    <label>Real Days</label>
                    <input name="daysShippingReal" type="number" value={formData.daysShippingReal} onChange={handleChange} required />

                    <button type="submit" className="btn btn-green" style={{marginTop: '15px'}}>Process Sale</button>
                </form>
            ) : <p>Select an order from the left to begin.</p>}

            {/* Result Display */}
            {result && (
                <div style={{marginTop: '20px', padding: '15px', border: '2px solid #007bff', borderRadius: '8px', backgroundColor: '#e9f5ff'}}>
                    {result.error ? (
                        <h4 style={{color: 'red', margin: 0}}>Error Processing Order</h4>
                    ) : (
                        <>
                            <h4 style={{color: '#007bff', margin: '0 0 10px 0'}}>Order Processed Successfully</h4>
                            <p style={{margin: '5px 0'}}>Transaction ID: <strong>{result.transaction?.orderId}</strong></p>
                            <p style={{margin: 0, fontSize: '0.9em', color: '#666'}}><i>Data sent for verification.</i></p>
                        </>
                    )}
                </div>
            )}
        </div>
    </div>
  );
}

const styles = {
    logBox: { height: '500px', overflowY: 'auto', paddingRight: '10px' },
    logItem: { border: '1px solid #ddd', borderRadius: '4px', padding: '15px', marginBottom: '10px', backgroundColor: '#f8f9fa' }
};

export default EmployeeDashboard;