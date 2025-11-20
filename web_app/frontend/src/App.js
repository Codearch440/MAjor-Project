import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate, Link } from 'react-router-dom';
import './App.css'; // Importing the new colorful CSS

// Import Components
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage';
import ForgotPassword from './components/ForgotPassword';
import AdminDashboard from './components/AdminDashboard';
import SuperemployeeDashboard from './components/SuperemployeeDashboard';
import EmployeeDashboard from './components/EmployeeDashboard';
import CustomerDashboard from './components/CustomerDashboard';

// Simple Auth Context
const AuthContext = React.createContext();

function App() {
  const [auth, setAuth] = useState(null); // { token, role, username, id }

  // On app load, check localStorage for existing session
  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    const username = localStorage.getItem('username');
    const id = localStorage.getItem('id');
    if (token && role && username && id) {
      setAuth({ token, role, username, id });
    }
  }, []);

  const login = (data) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('role', data.role);
    localStorage.setItem('username', data.username);
    localStorage.setItem('id', data.id);
    setAuth(data);
  };

  const logout = () => {
    localStorage.clear();
    setAuth(null);
  };

  // Wrapper for protected routes
  const ProtectedRoute = ({ children, role }) => {
    if (!auth) {
      return <Navigate to="/login" />;
    }
    if (auth.role !== role) {
      return <Navigate to={getHomeRoute(auth.role)} />;
    }
    return children;
  };

  const getHomeRoute = (role) => {
    if (role === 'Admin') return '/admin';
    if (role === 'Superemployee') return '/super';
    if (role === 'Employee') return '/employee';
    if (role === 'Customer') return '/customer';
    return '/login';
  };

  return (
    <AuthContext.Provider value={{ auth, login, logout }}>
      <Router>
        <div className="container">
          {/* Navigation Bar */}
          <nav className="glass-card" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 30px'}}>
            <h2 style={{margin: 0, color: '#333'}}>📦 Secure Supply Chain</h2>
            <div>
              {auth ? (
                <div style={{display: 'flex', alignItems: 'center', gap: '15px'}}>
                    <span style={{fontWeight: 'bold'}}>Hello, {auth.username}</span>
                    <button className="btn btn-red" style={{width: 'auto', padding: '8px 15px'}} onClick={logout}>Logout</button>
                </div>
              ) : (
                <div style={{display: 'flex', gap: '15px'}}>
                   <Link to="/login" style={{fontWeight: 'bold'}}>Login</Link>
                   <Link to="/register" style={{fontWeight: 'bold'}}>Register</Link>
                </div>
              )}
            </div>
          </nav>

          {/* Main Content */}
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            {/* Protected Routes */}
            <Route path="/admin" element={
              <ProtectedRoute role="Admin"><AdminDashboard /></ProtectedRoute>
            } />
            <Route path="/super" element={
              <ProtectedRoute role="Superemployee"><SuperemployeeDashboard /></ProtectedRoute>
            } />
            <Route path="/employee" element={
              <ProtectedRoute role="Employee"><EmployeeDashboard /></ProtectedRoute>
            } />
            <Route path="/customer" element={
              <ProtectedRoute role="Customer"><CustomerDashboard /></ProtectedRoute>
            } />

            {/* Default Redirect */}
            <Route path="/" element={
              auth ? <Navigate to={getHomeRoute(auth.role)} /> : <Navigate to="/login" />
            } />
          </Routes>
        </div>
      </Router>
    </AuthContext.Provider>
  );
}

export default App;
export { AuthContext };