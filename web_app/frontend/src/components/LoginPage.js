import React, { useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../App';

const API_URL = 'http://localhost:5000/api/auth/login';

function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(API_URL, { username, password });
      login(res.data);
      if (res.data.role === 'Admin') navigate('/admin');
      else if (res.data.role === 'Superemployee') navigate('/super');
      else if (res.data.role === 'Employee') navigate('/employee');
      else navigate('/customer');
    } catch (err) { setError('Invalid Credentials'); }
  };

  return (
    <div className="glass-card auth-container">
      <h2 style={{textAlign: 'center'}}>Login</h2>
      <form onSubmit={handleSubmit}>
        <input placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit" className="btn">Login</button>
      </form>
      {error && <p style={{color:'red', textAlign:'center'}}>{error}</p>}
      
      <div style={{marginTop: '15px', textAlign: 'center'}}>
        <Link to="/forgot-password">Forgot Password?</Link>
        <span style={{margin: '0 10px'}}>|</span>
        <Link to="/register">Register Account</Link>
      </div>
    </div>
  );
}
export default LoginPage;