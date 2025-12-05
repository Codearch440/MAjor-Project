// App.js - Monochrome Minimalist Design
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate, Link } from 'react-router-dom';
import './App.css';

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
          <nav className="glass-card" style={styles.nav}>
            <div style={styles.navBrand}>
              <svg style={styles.navIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
              <span style={styles.navTitle}>Supply Chain</span>
            </div>
            
            <div style={styles.navRight}>
              {auth ? (
                <div style={styles.navAuth}>
                    <div style={styles.userInfo}>
                      <span style={styles.userName}>{auth.username}</span>
                      <span style={styles.userRole}>{auth.role}</span>
                    </div>
                    <button className="btn btn-red" style={styles.logoutBtn} onClick={logout}>
                      Sign Out
                    </button>
                </div>
              ) : (
                <div style={styles.navLinks}>
                   <Link to="/login" style={styles.navLink}>Sign In</Link>
                   <Link to="/register" style={styles.navLinkPrimary}>Create Account</Link>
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

const styles = {
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px 32px',
    marginBottom: '24px',
    borderBottom: '2px solid #000',
  },
  navBrand: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  navIcon: {
    width: '28px',
    height: '28px',
    color: '#000',
    strokeWidth: 2,
  },
  navTitle: {
    fontSize: '20px',
    fontWeight: '600',
    letterSpacing: '-0.3px',
  },
  navRight: {
    display: 'flex',
    alignItems: 'center',
  },
  navAuth: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
  },
  userInfo: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: '2px',
  },
  userName: {
    fontSize: '15px',
    fontWeight: '600',
  },
  userRole: {
    fontSize: '12px',
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  logoutBtn: {
    width: 'auto',
    padding: '10px 20px',
    fontSize: '14px',
  },
  navLinks: {
    display: 'flex',
    gap: '24px',
    alignItems: 'center',
  },
  navLink: {
    fontSize: '15px',
    color: '#000',
    textDecoration: 'none',
    fontWeight: '500',
    borderBottom: '1px solid transparent',
    transition: 'border-color 0.2s',
  },
  navLinkPrimary: {
    fontSize: '15px',
    color: '#fff',
    backgroundColor: '#000',
    padding: '10px 20px',
    borderRadius: '4px',
    textDecoration: 'none',
    fontWeight: '500',
    transition: 'all 0.2s',
  },
};

export default App;
export { AuthContext };