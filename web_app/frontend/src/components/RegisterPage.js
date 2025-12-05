// RegisterPage.js - Monochrome Minimalist Design
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const API_URL = 'http://localhost:5000/api/auth/register';

function RegisterPage() {
  const [formData, setFormData] = useState({
      username: '', 
      password: '', 
      role: 'Customer',
      securityQuestion: 'What is your pet\'s name?', 
      securityAnswer: ''
  });
  const [msg, setMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({...formData, [e.target.name]: e.target.value});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMsg('');
    
    try {
      await axios.post(API_URL, formData);
      setMsg('Registration successful! Redirecting...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setMsg(err.response?.data?.msg || 'Registration failed');
      setIsLoading(false);
    }
  };

  return (
    <div className="glass-card auth-container">
      {/* Icon */}
      <div style={styles.iconWrapper}>
        <svg style={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
        </svg>
      </div>

      <h2 style={styles.title}>Create Account</h2>
      <p style={styles.subtitle}>Join the Supply Chain Platform</p>
      
      <form onSubmit={handleSubmit}>
        <div style={styles.inputGroup}>
          <label style={styles.label}>Username</label>
          <input 
            name="username" 
            placeholder="Choose a username" 
            onChange={handleChange} 
            required 
            disabled={isLoading}
          />
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Password</label>
          <input 
            name="password" 
            type="password" 
            placeholder="Create a password" 
            onChange={handleChange} 
            required 
            disabled={isLoading}
          />
        </div>
        
        <div style={styles.inputGroup}>
          <label style={styles.label}>Account Type</label>
          <select name="role" onChange={handleChange} disabled={isLoading}>
              <option value="Customer">Customer</option>
              <option value="Employee">Employee</option>
              <option value="Superemployee">Superemployee</option>
          </select>
        </div>

        <div style={styles.divider}></div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Security Question</label>
          <select name="securityQuestion" onChange={handleChange} disabled={isLoading}>
              <option>What is your pet's name?</option>
              <option>What is your mother's maiden name?</option>
              <option>What city were you born in?</option>
          </select>
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Answer</label>
          <input 
            name="securityAnswer" 
            placeholder="Your answer" 
            onChange={handleChange} 
            required 
            disabled={isLoading}
          />
        </div>

        {msg && (
          <div style={{...styles.message, ...(msg.includes('successful') ? styles.success : styles.error)}}>
            {msg}
          </div>
        )}

        <button 
          type="submit" 
          className="btn" 
          disabled={isLoading}
        >
          {isLoading ? 'Creating Account...' : 'Create Account'}
        </button>
      </form>
      
      <div style={styles.footer}>
        <span style={styles.footerText}>Already have an account?</span>
        <Link to="/login" style={styles.link}>Sign In</Link>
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
  divider: {
    height: '1px',
    backgroundColor: '#e5e5e5',
    margin: '24px 0',
  },
  message: {
    padding: '12px',
    borderRadius: '4px',
    fontSize: '14px',
    marginBottom: '20px',
    textAlign: 'center',
  },
  error: {
    backgroundColor: '#f5f5f5',
    border: '1px solid #ddd',
    color: '#000',
  },
  success: {
    backgroundColor: '#f5f5f5',
    border: '1px solid #000',
    color: '#000',
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    paddingTop: '20px',
    borderTop: '1px solid #e5e5e5',
  },
  footerText: {
    fontSize: '14px',
    color: '#666',
  },
  link: {
    fontSize: '14px',
    color: '#000',
    textDecoration: 'none',
    fontWeight: '500',
  },
};

export default RegisterPage;