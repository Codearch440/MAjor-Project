// ForgotPassword.js - Monochrome Minimalist Design
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const API_URL = 'http://localhost:5000/api/auth';

function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleGetQuestion = async (e) => {
      e.preventDefault();
      setIsLoading(true);
      setMsg('');
      
      try {
          const res = await axios.post(`${API_URL}/get-question`, { username });
          setQuestion(res.data.question);
          setStep(2);
          setIsLoading(false);
      } catch (err) { 
          setMsg('User not found');
          setIsLoading(false);
      }
  };

  const handleReset = async (e) => {
      e.preventDefault();
      setIsLoading(true);
      setMsg('');
      
      try {
          await axios.post(`${API_URL}/reset-password`, { username, securityAnswer: answer, newPassword });
          setMsg('Password reset successful! Redirecting...');
          setTimeout(() => navigate('/login'), 2000);
      } catch (err) { 
          setMsg(err.response?.data?.msg || 'Reset failed');
          setIsLoading(false);
      }
  };

  return (
    <div className="glass-card auth-container">
      {/* Icon */}
      <div style={styles.iconWrapper}>
        <svg style={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>

      <h2 style={styles.title}>Reset Password</h2>
      <p style={styles.subtitle}>
        {step === 1 ? 'Enter your username to continue' : 'Answer your security question'}
      </p>
      
      {/* Progress Indicator */}
      <div style={styles.progressBar}>
        <div style={{...styles.progressStep, ...(step >= 1 ? styles.progressStepActive : {})}}>1</div>
        <div style={{...styles.progressLine, ...(step >= 2 ? styles.progressLineActive : {})}}></div>
        <div style={{...styles.progressStep, ...(step >= 2 ? styles.progressStepActive : {})}}>2</div>
      </div>

      {step === 1 ? (
          <form onSubmit={handleGetQuestion}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Username</label>
                <input 
                  placeholder="Enter your username" 
                  value={username} 
                  onChange={(e) => setUsername(e.target.value)} 
                  required 
                  disabled={isLoading}
                />
              </div>

              {msg && <div style={styles.error}>{msg}</div>}

              <button type="submit" className="btn" disabled={isLoading}>
                {isLoading ? 'Checking...' : 'Continue'}
              </button>
          </form>
      ) : (
          <form onSubmit={handleReset}>
              <div style={styles.questionBox}>
                <label style={styles.label}>Security Question</label>
                <p style={styles.questionText}>{question}</p>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Your Answer</label>
                <input 
                  placeholder="Enter your answer" 
                  value={answer} 
                  onChange={(e) => setAnswer(e.target.value)} 
                  required 
                  disabled={isLoading}
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>New Password</label>
                <input 
                  type="password" 
                  placeholder="Enter new password" 
                  value={newPassword} 
                  onChange={(e) => setNewPassword(e.target.value)} 
                  required 
                  disabled={isLoading}
                />
              </div>

              {msg && (
                <div style={{...styles.message, ...(msg.includes('successful') ? styles.success : styles.error)}}>
                  {msg}
                </div>
              )}

              <button type="submit" className="btn" disabled={isLoading}>
                {isLoading ? 'Resetting...' : 'Reset Password'}
              </button>
          </form>
      )}
      
      <div style={styles.footer}>
        <Link to="/login" style={styles.link}>← Back to Sign In</Link>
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
  progressBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '32px',
    gap: '0',
  },
  progressStep: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    border: '2px solid #ddd',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
    fontWeight: '600',
    color: '#999',
    backgroundColor: '#fff',
  },
  progressStepActive: {
    border: '2px solid #000',
    color: '#000',
  },
  progressLine: {
    width: '60px',
    height: '2px',
    backgroundColor: '#ddd',
  },
  progressLineActive: {
    backgroundColor: '#000',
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
  questionBox: {
    padding: '16px',
    backgroundColor: '#f9f9f9',
    border: '1px solid #e5e5e5',
    borderRadius: '4px',
    marginBottom: '20px',
  },
  questionText: {
    fontSize: '15px',
    color: '#000',
    fontWeight: '500',
    margin: '8px 0 0 0',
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
    padding: '12px',
    borderRadius: '4px',
    fontSize: '14px',
    marginBottom: '20px',
    textAlign: 'center',
  },
  success: {
    backgroundColor: '#f5f5f5',
    border: '1px solid #000',
    color: '#000',
  },
  footer: {
    textAlign: 'center',
    paddingTop: '20px',
    borderTop: '1px solid #e5e5e5',
  },
  link: {
    fontSize: '14px',
    color: '#000',
    textDecoration: 'none',
    fontWeight: '500',
  },
};

export default ForgotPassword;