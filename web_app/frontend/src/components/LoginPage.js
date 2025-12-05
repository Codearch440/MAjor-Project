// LoginPage.js - Monochrome Minimalist Design
import React, { useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../App';

const API_URL = 'http://localhost:5000/api/auth/login';

function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const res = await axios.post(API_URL, { username, password });
      login(res.data);
      if (res.data.role === 'Admin') navigate('/admin');
      else if (res.data.role === 'Superemployee') navigate('/super');
      else if (res.data.role === 'Employee') navigate('/employee');
      else navigate('/customer');
    } catch (err) { 
      setError('Invalid Credentials');
      setIsLoading(false);
    }
  };

  return (
    <div className="glass-card auth-container">
      {/* Icon */}
      <div style={styles.iconWrapper}>
        <svg style={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      </div>

      <h2 style={styles.title}>Sign In</h2>
      <p style={styles.subtitle}>Supply Chain Management System</p>
      
      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.inputGroup}>
          <label style={styles.label}>Username</label>
          <input 
            placeholder="Enter username" 
            value={username} 
            onChange={(e) => setUsername(e.target.value)}
            style={styles.input}
            disabled={isLoading}
          />
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Password</label>
          <input 
            type="password"
            placeholder="Enter password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)}
            style={styles.input}
            disabled={isLoading}
          />
        </div>

        {error && (
          <div style={styles.error}>
            {error}
          </div>
        )}

        <button 
          type="submit" 
          className="btn"
          style={styles.submitBtn}
          disabled={isLoading}
        >
          {isLoading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
      
      <div style={styles.footer}>
        <Link to="/forgot-password" style={styles.link}>Forgot Password?</Link>
        <span style={styles.divider}>·</span>
        <Link to="/register" style={styles.link}>Create Account</Link>
      </div>
    </div>
  );
}

const styles = {
  iconWrapper: {
    width: '64px',
    height: '64px',
    margin: '0 auto 24px',
    border: '2px solid #000',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    width: '32px',
    height: '32px',
    color: '#000',
  },
  title: {
    textAlign: 'center',
    fontSize: '28px',
    fontWeight: '600',
    margin: '0 0 8px 0',
    color: '#000',
  },
  subtitle: {
    textAlign: 'center',
    fontSize: '14px',
    color: '#666',
    margin: '0 0 32px 0',
    fontWeight: '400',
  },
  form: {
    marginBottom: '24px',
  },
  inputGroup: {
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
  input: {
    width: '100%',
    padding: '12px 16px',
    fontSize: '15px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    outline: 'none',
    transition: 'border-color 0.2s',
    backgroundColor: '#fff',
    boxSizing: 'border-box',
    color: '#000',
  },
  error: {
    padding: '12px',
    backgroundColor: '#f5f5f5',
    border: '1px solid #ddd',
    borderRadius: '4px',
    color: '#000',
    fontSize: '14px',
    marginBottom: '20px',
    textAlign: 'center',
  },
  submitBtn: {
    width: '100%',
    padding: '14px',
    fontSize: '15px',
    fontWeight: '500',
    letterSpacing: '0.3px',
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    paddingTop: '20px',
    borderTop: '1px solid #e5e5e5',
  },
  link: {
    fontSize: '14px',
    color: '#000',
    textDecoration: 'none',
    fontWeight: '500',
  },
  divider: {
    color: '#ccc',
    fontSize: '14px',
  },
};

export default LoginPage;