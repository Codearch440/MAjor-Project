// CustomerDashboard.js - Monochrome Minimalist Design
import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../App';

const API_URL = 'http://localhost:5000/api';

function CustomerDashboard() {
  const [products, setProducts] = useState([]);
  const [myOrders, setMyOrders] = useState([]);
  const [quantities, setQuantities] = useState({});
  const [isOrdering, setIsOrdering] = useState(false);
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
      setIsOrdering(true);
      
      try {
          await axios.post(`${API_URL}/transactions/request`, {
              productId: product.productId,
              customerId: auth.id,
              quantity: parseInt(qty)
          });
          alert('Order requested successfully! Waiting for processing.');
          window.location.reload();
      } catch (err) {
          alert('Failed to request order');
          setIsOrdering(false);
      }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.pageTitle}>Customer Dashboard</h2>
        <p style={styles.pageSubtitle}>Browse products and track your orders</p>
      </div>

      <div style={styles.layout}>
        
        {/* Product Catalog */}
        <div style={styles.mainColumn}>
          <div className="glass-card">
            <div style={styles.catalogHeader}>
              <div>
                <h3 style={styles.sectionTitle}>Product Catalog</h3>
                <p style={styles.sectionDesc}>Available items for purchase</p>
              </div>
              <div style={styles.catalogCount}>
                {products.length} {products.length === 1 ? 'Product' : 'Products'}
              </div>
            </div>
            
            <div style={styles.productsGrid}>
              {products.length === 0 && (
                <div style={styles.emptyState}>
                  No products available at the moment
                </div>
              )}
              {products.map(p => (
                  <div key={p._id} style={styles.productCard}>
                      <div style={styles.productInfo}>
                        <div style={styles.productName}>{p.name}</div>
                        <div style={styles.productId}>ID: {p.productId}</div>
                        <div style={styles.productPrice}>${p.price}</div>
                      </div>
                      
                      <div style={styles.orderSection}>
                        <div style={styles.qtyControl}>
                          <label style={styles.qtyLabel}>Quantity</label>
                          <input 
                              type="number" 
                              min="1" 
                              value={quantities[p.productId] || 1} 
                              onChange={(e) => handleQuantityChange(p.productId, e.target.value)}
                              style={styles.qtyInput}
                              disabled={isOrdering}
                          />
                        </div>
                        <button 
                          onClick={() => handleRequestOrder(p)} 
                          className="btn"
                          style={styles.orderBtn}
                          disabled={isOrdering}
                        >
                          Request Order
                        </button>
                      </div>
                  </div>
              ))}
            </div>
          </div>
        </div>

        {/* Order Tracking */}
        <div style={styles.sideColumn}>
          <div className="glass-card" style={styles.trackingCard}>
            <h3 style={styles.sectionTitle}>Order Tracking</h3>
            <p style={styles.sectionDesc}>Your shipment status</p>
            
            <div style={styles.ordersList}>
              {myOrders.length === 0 && (
                <div style={styles.emptyState}>
                  No orders yet. Browse products to place your first order.
                </div>
              )}
              {myOrders.map(order => (
                  <div key={order._id} style={styles.orderCard}>
                      <div style={styles.orderHeader}>
                        <span style={styles.orderProduct}>{order.productName}</span>
                        {order.isFraud ? (
                          <span style={styles.statusFraud}>FRAUD</span>
                        ) : (
                          <span style={styles.statusNormal}>
                            {order.deliveryStatus === 'Requested' ? 'PENDING' : 'ACTIVE'}
                          </span>
                        )}
                      </div>
                      <div style={styles.orderDetails}>
                        <div style={styles.orderRow}>
                          <span style={styles.orderLabel}>Quantity:</span>
                          <span style={styles.orderValue}>{order.quantity}</span>
                        </div>
                        <div style={styles.orderRow}>
                          <span style={styles.orderLabel}>Status:</span>
                          <span style={styles.orderValue}>{order.deliveryStatus}</span>
                        </div>
                      </div>
                      {order.isFraud && (
                        <div style={styles.fraudAlert}>
                          Fraud detected on this order
                        </div>
                      )}
                  </div>
              ))}
            </div>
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
  layout: {
    display: 'grid',
    gridTemplateColumns: '1fr 400px',
    gap: '24px',
    alignItems: 'start',
  },
  mainColumn: {
    minWidth: 0,
  },
  sideColumn: {
    position: 'sticky',
    top: '24px',
  },
  catalogHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '24px',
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
  catalogCount: {
    padding: '8px 16px',
    backgroundColor: '#000',
    color: '#fff',
    borderRadius: '4px',
    fontSize: '14px',
    fontWeight: '600',
  },
  productsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '16px',
  },
  emptyState: {
    padding: '60px 20px',
    textAlign: 'center',
    color: '#999',
    fontSize: '14px',
    border: '1px dashed #ddd',
    borderRadius: '4px',
    gridColumn: '1 / -1',
  },
  productCard: {
    padding: '20px',
    border: '1px solid #e5e5e5',
    borderRadius: '4px',
    backgroundColor: '#fafafa',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  productInfo: {
    paddingBottom: '16px',
    borderBottom: '1px solid #e5e5e5',
  },
  productName: {
    fontSize: '17px',
    fontWeight: '600',
    marginBottom: '4px',
  },
  productId: {
    fontSize: '12px',
    color: '#999',
    fontFamily: 'monospace',
    marginBottom: '12px',
  },
  productPrice: {
    fontSize: '24px',
    fontWeight: '700',
    letterSpacing: '-0.5px',
  },
  orderSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  qtyControl: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  qtyLabel: {
    fontSize: '13px',
    fontWeight: '500',
    color: '#333',
    letterSpacing: '0.3px',
  },
  qtyInput: {
    width: '100%',
    padding: '10px 12px',
    fontSize: '15px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    backgroundColor: '#fff',
  },
  orderBtn: {
    padding: '12px',
    fontSize: '14px',
  },
  trackingCard: {
    maxHeight: 'calc(100vh - 120px)',
    display: 'flex',
    flexDirection: 'column',
  },
  ordersList: {
    flex: 1,
    overflowY: 'auto',
    marginTop: '20px',
  },
  orderCard: {
    padding: '16px',
    border: '1px solid #e5e5e5',
    borderRadius: '4px',
    marginBottom: '12px',
    backgroundColor: '#fafafa',
  },
  orderHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
    paddingBottom: '12px',
    borderBottom: '1px solid #e5e5e5',
  },
  orderProduct: {
    fontSize: '15px',
    fontWeight: '600',
  },
  statusNormal: {
    padding: '4px 10px',
    border: '1px solid #000',
    color: '#000',
    fontSize: '11px',
    fontWeight: '600',
    letterSpacing: '0.5px',
    borderRadius: '2px',
  },
  statusFraud: {
    padding: '4px 10px',
    backgroundColor: '#000',
    color: '#fff',
    fontSize: '11px',
    fontWeight: '600',
    letterSpacing: '0.5px',
    borderRadius: '2px',
  },
  orderDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  orderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '14px',
  },
  orderLabel: {
    color: '#666',
  },
  orderValue: {
    fontWeight: '500',
  },
  fraudAlert: {
    marginTop: '12px',
    padding: '8px',
    backgroundColor: '#f5f5f5',
    border: '1px solid #000',
    borderRadius: '4px',
    fontSize: '13px',
    textAlign: 'center',
    fontWeight: '500',
  },
};

// Responsive adjustments
if (window.innerWidth <= 1024) {
  styles.layout.gridTemplateColumns = '1fr';
  styles.sideColumn.position = 'static';
}

export default CustomerDashboard;