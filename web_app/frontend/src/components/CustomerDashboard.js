import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../App';

const API_URL = 'http://localhost:5000/api';

function CustomerDashboard() {
  const [products, setProducts] = useState([]);
  const [myOrders, setMyOrders] = useState([]);
  // State to track quantity input for each product
  const [quantities, setQuantities] = useState({});
  const { auth } = useContext(AuthContext);

  useEffect(() => {
    axios.get(`${API_URL}/products`)
      .then(res => setProducts(res.data))
      .catch(err => console.error(err));
      
    if(auth?.id) {
        axios.get(`${API_URL}/transactions/track/${auth.id}`)
          .then(res => setMyOrders(res.data))
          .catch(err => console.error(err));
    }
  }, [auth]);

  const handleQuantityChange = (productId, val) => {
      setQuantities({ ...quantities, [productId]: val });
  };

  const handleRequestOrder = async (product) => {
      const qty = quantities[product.productId] || 1;
      try {
          await axios.post(`${API_URL}/transactions/request`, {
              productId: product.productId,
              customerId: auth.id,
              quantity: parseInt(qty)
          });
          alert('Order Requested! Waiting for Employee to process.');
          window.location.reload(); // Refresh to see in tracking
      } catch (err) {
          alert('Failed to request order');
      }
  };

  return (
    <div style={{ display: 'flex' }}>
        {/* Product List */}
        <div style={{ flex: 2, paddingRight: '20px' }}>
            <h2>Customer Dashboard</h2>
            <h3>Available Products</h3>
            <div style={styles.logBox}>
                {products.map(p => (
                    <div key={p._id} style={styles.logItem}>
                        <p><strong>{p.name}</strong> (ID: {p.productId})</p>
                        <p>Price: ${p.price}</p>
                        
                        <div style={{marginTop: '10px'}}>
                            <label>Qty: </label>
                            <input 
                                type="number" 
                                min="1" 
                                value={quantities[p.productId] || 1} 
                                onChange={(e) => handleQuantityChange(p.productId, e.target.value)}
                                style={{width: '50px', marginRight: '10px'}}
                            />
                            <button onClick={() => handleRequestOrder(p)} style={styles.btn}>
                                Request Order
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>

        {/* My Orders */}
        <div style={{ flex: 1 }}>
            <h3>My Shipment Tracking</h3>
            <div style={styles.logBox}>
                {myOrders.map(order => (
                    <div key={order._id} style={{...styles.logItem, borderLeft: order.deliveryStatus === 'Requested' ? '5px solid orange' : (order.isFraud ? '5px solid red' : '5px solid green') }}>
                        <p><strong>{order.productName}</strong> (Qty: {order.quantity})</p>
                        <p>Status: <strong>{order.deliveryStatus}</strong></p>
                        {order.isFraud && <p style={{color: 'red'}}>Fraud detected on this order.</p>}
                    </div>
                ))}
            </div>
        </div>
    </div>
  );
}

const styles = {
    logBox: { height: '500px', overflowY: 'auto', border: '1px solid #eee', borderRadius: '5px', padding: '10px', background: '#f9f9f9' },
    logItem: { border: '1px solid #ddd', borderRadius: '4px', padding: '10px', marginBottom: '10px', background: 'white' },
    btn: { padding: '5px 10px', background: '#007bff', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }
};

export default CustomerDashboard;