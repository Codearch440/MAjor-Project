// SuperemployeeDashboard.js - Monochrome Minimalist Design
import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../App';

const API_URL = 'http://localhost:5000/api/products';

function SuperemployeeDashboard() {
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({
      name: '',
      productId: '',
      category: '',
      quantity: 100,
      price: 50
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { auth } = useContext(AuthContext);

  const fetchProducts = () => {
    axios.get(API_URL)
      .then(res => setProducts(res.data))
      .catch(err => console.error(err));
  };
  
  useEffect(() => {
    fetchProducts();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');
    
    try {
      const productData = { ...formData, addedBy: auth.username };
      await axios.post(API_URL, productData);
      setSuccess(`Product "${formData.name}" added successfully!`);
      setFormData({ name: '', productId: '', category: '', quantity: 100, price: 50 });
      fetchProducts();
      setIsLoading(false);
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to add product');
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.pageTitle}>Superemployee Dashboard</h2>
        <p style={styles.pageSubtitle}>Manage warehouse inventory and product catalog</p>
      </div>

      <div style={styles.twoColumn}>
        
        {/* Add Product Form */}
        <div className="glass-card">
          <h3 style={styles.sectionTitle}>Add New Product</h3>
          <p style={styles.sectionDesc}>Register new items to warehouse inventory</p>
          
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Product Name</label>
              <input 
                name="name" 
                value={formData.name} 
                onChange={handleChange} 
                placeholder="e.g., Wireless Keyboard" 
                required 
                disabled={isLoading}
              />
            </div>

            <div style={styles.formRow}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Product ID</label>
                <input 
                  name="productId" 
                  value={formData.productId} 
                  onChange={handleChange} 
                  placeholder="P101" 
                  required 
                  disabled={isLoading}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Category</label>
                <input 
                  name="category" 
                  value={formData.category} 
                  onChange={handleChange} 
                  placeholder="Electronics" 
                  required 
                  disabled={isLoading}
                />
              </div>
            </div>

            <div style={styles.formRow}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Quantity</label>
                <input 
                  name="quantity" 
                  value={formData.quantity} 
                  onChange={handleChange} 
                  type="number" 
                  min="1"
                  required 
                  disabled={isLoading}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Price (USD)</label>
                <input 
                  name="price" 
                  value={formData.price} 
                  onChange={handleChange} 
                  type="number" 
                  step="0.01"
                  min="0"
                  required 
                  disabled={isLoading}
                />
              </div>
            </div>
            
            {error && <div style={styles.errorBox}>{error}</div>}
            {success && <div style={styles.successBox}>{success}</div>}

            <button 
              type="submit" 
              className="btn" 
              disabled={isLoading}
              style={styles.submitBtn}
            >
              {isLoading ? 'Adding Product...' : 'Add Product'}
            </button>
          </form>
        </div>
        
        {/* Product List */}
        <div className="glass-card">
          <div style={styles.inventoryHeader}>
            <div>
              <h3 style={styles.sectionTitle}>Warehouse Inventory</h3>
              <p style={styles.sectionDesc}>Current product catalog</p>
            </div>
            <div style={styles.inventoryCount}>
              {products.length} {products.length === 1 ? 'Item' : 'Items'}
            </div>
          </div>
          
          <div style={styles.productsList}>
            {products.length === 0 && (
              <div style={styles.emptyState}>
                No products in warehouse. Add your first product using the form.
              </div>
            )}
            {products.map(p => (
                <div key={p._id} style={styles.productCard}>
                    <div style={styles.productHeader}>
                      <div>
                        <div style={styles.productName}>{p.name}</div>
                        <div style={styles.productId}>ID: {p.productId}</div>
                      </div>
                      <div style={styles.productPrice}>${p.price}</div>
                    </div>
                    <div style={styles.productDetails}>
                      <div style={styles.productMeta}>
                        <span style={styles.metaLabel}>Category:</span>
                        <span style={styles.metaValue}>{p.category}</span>
                      </div>
                      <div style={styles.productMeta}>
                        <span style={styles.metaLabel}>Stock:</span>
                        <span style={{...styles.metaValue, ...(p.quantity < 20 ? styles.lowStock : {})}}>{p.quantity} units</span>
                      </div>
                    </div>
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
  twoColumn: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))',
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
    margin: '0 0 24px 0',
  },
  form: {
    marginTop: '0',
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
  errorBox: {
    padding: '12px',
    backgroundColor: '#f5f5f5',
    border: '1px solid #ddd',
    borderRadius: '4px',
    color: '#000',
    fontSize: '14px',
    marginBottom: '20px',
    textAlign: 'center',
  },
  successBox: {
    padding: '12px',
    backgroundColor: '#f9f9f9',
    border: '2px solid #000',
    borderRadius: '4px',
    color: '#000',
    fontSize: '14px',
    marginBottom: '20px',
    textAlign: 'center',
    fontWeight: '500',
  },
  submitBtn: {
    marginTop: '8px',
  },
  inventoryHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '0',
  },
  inventoryCount: {
    padding: '8px 16px',
    backgroundColor: '#000',
    color: '#fff',
    borderRadius: '4px',
    fontSize: '14px',
    fontWeight: '600',
  },
  productsList: {
    maxHeight: '650px',
    overflowY: 'auto',
  },
  emptyState: {
    padding: '60px 20px',
    textAlign: 'center',
    color: '#999',
    fontSize: '14px',
    border: '1px dashed #ddd',
    borderRadius: '4px',
  },
  productCard: {
    padding: '20px',
    border: '1px solid #e5e5e5',
    borderRadius: '4px',
    marginBottom: '12px',
    backgroundColor: '#fafafa',
    transition: 'all 0.2s ease',
  },
  productHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '16px',
    paddingBottom: '16px',
    borderBottom: '1px solid #e5e5e5',
  },
  productName: {
    fontSize: '17px',
    fontWeight: '600',
    marginBottom: '4px',
  },
  productId: {
    fontSize: '13px',
    color: '#999',
    fontFamily: 'monospace',
  },
  productPrice: {
    fontSize: '22px',
    fontWeight: '700',
    letterSpacing: '-0.5px',
  },
  productDetails: {
    display: 'flex',
    gap: '24px',
  },
  productMeta: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  metaLabel: {
    fontSize: '12px',
    color: '#999',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  metaValue: {
    fontSize: '14px',
    fontWeight: '500',
  },
  lowStock: {
    color: '#000',
    fontWeight: '600',
  },
};

export default SuperemployeeDashboard;