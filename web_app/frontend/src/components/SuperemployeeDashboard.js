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
    setError('');
    setSuccess('');
    try {
      const productData = { ...formData, addedBy: auth.username };
      await axios.post(API_URL, productData);
      setSuccess(`Product '${formData.name}' added successfully!`);
      setFormData({ name: '', productId: '', category: '', quantity: 100, price: 50 });
      fetchProducts(); // Refresh list
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to add product');
    }
  };

  return (
    <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
      
      {/* Form Column - Now inside a Glass Card */}
      <div className="glass-card" style={{ flex: 1 }}>
        <h2>Superemployee Dashboard</h2>
        <h3>Add New Product</h3>
        <form onSubmit={handleSubmit}>
            <input name="name" value={formData.name} onChange={handleChange} placeholder="Product Name" required />
            <input name="productId" value={formData.productId} onChange={handleChange} placeholder="Product ID (e.g., P101)" required />
            <input name="category" value={formData.category} onChange={handleChange} placeholder="Category (e.g., Electronics)" required />
            <input name="quantity" value={formData.quantity} onChange={handleChange} type="number" placeholder="Quantity" required />
            <input name="price" value={formData.price} onChange={handleChange} type="number" step="0.01" placeholder="Price" required />
            
            <button type="submit" className="btn btn-green">Add Product</button>
            
            {error && <p style={{color: 'red', textAlign: 'center'}}>{error}</p>}
            {success && <p style={{color: 'green', textAlign: 'center'}}>{success}</p>}
        </form>
      </div>
      
      {/* Product List Column - Also inside a Glass Card */}
      <div className="glass-card" style={{ flex: 2 }}>
        <h3>Current Warehouse Inventory</h3>
        <div style={styles.logBox}>
            {products.length === 0 && <p>No products in warehouse.</p>}
            {products.map(p => (
                <div key={p._id} style={styles.logItem}>
                    <p><strong>{p.name}</strong> (ID: {p.productId})</p>
                    <p>Price: ${p.price} | Stock: {p.quantity} | Category: {p.category}</p>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
    logBox: { height: '500px', overflowY: 'auto', paddingRight: '10px' },
    logItem: { border: '1px solid #ddd', borderRadius: '4px', padding: '10px', marginBottom: '10px', background: '#f8f9fa' }
};

export default SuperemployeeDashboard;