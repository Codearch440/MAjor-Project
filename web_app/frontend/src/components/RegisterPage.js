import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const API_URL = 'http://localhost:5000/api/auth/register';

function RegisterPage() {
  const [formData, setFormData] = useState({
      username: '', password: '', role: 'Customer',
      securityQuestion: 'What is your pet\'s name?', securityAnswer: ''
  });
  const [msg, setMsg] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({...formData, [e.target.name]: e.target.value});

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(API_URL, formData);
      setMsg('Registration successful! Redirecting...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setMsg(err.response?.data?.msg || 'Failed');
    }
  };

  return (
    <div className="glass-card auth-container">
      <h2 style={{textAlign: 'center'}}>Create Account</h2>
      <form onSubmit={handleSubmit}>
        <input name="username" placeholder="Username" onChange={handleChange} required />
        <input name="password" type="password" placeholder="Password" onChange={handleChange} required />
        
        <label>I am a:</label>
        <select name="role" onChange={handleChange}>
            <option value="Customer">Customer</option>
            <option value="Employee">Employee</option>
            <option value="Superemployee">Superemployee</option>
        </select>

        <label>Security Question (For Recovery):</label>
        <select name="securityQuestion" onChange={handleChange}>
            <option>What is your pet's name?</option>
            <option>What is your mother's maiden name?</option>
            <option>What city were you born in?</option>
        </select>
        <input name="securityAnswer" placeholder="Your Answer" onChange={handleChange} required />

        <button type="submit" className="btn btn-green">Register</button>
      </form>
      <p style={{textAlign: 'center'}}>{msg}</p>
      <p style={{textAlign: 'center'}}><Link to="/login">Back to Login</Link></p>
    </div>
  );
}
export default RegisterPage;