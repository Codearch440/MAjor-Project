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
  const navigate = useNavigate();

  const handleGetQuestion = async (e) => {
      e.preventDefault();
      try {
          const res = await axios.post(`${API_URL}/get-question`, { username });
          setQuestion(res.data.question);
          setStep(2); setMsg('');
      } catch (err) { setMsg('User not found'); }
  };

  const handleReset = async (e) => {
      e.preventDefault();
      try {
          await axios.post(`${API_URL}/reset-password`, { username, securityAnswer: answer, newPassword });
          setMsg('Success! Redirecting...');
          setTimeout(() => navigate('/login'), 2000);
      } catch (err) { setMsg(err.response?.data?.msg || 'Failed'); }
  };

  return (
    <div className="glass-card auth-container">
      <h2 style={{textAlign: 'center'}}>Reset Password</h2>
      
      {step === 1 ? (
          <form onSubmit={handleGetQuestion}>
              <input placeholder="Enter Username" value={username} onChange={(e) => setUsername(e.target.value)} required />
              <button type="submit" className="btn">Next</button>
          </form>
      ) : (
          <form onSubmit={handleReset}>
              <p><strong>Question:</strong> {question}</p>
              <input placeholder="Your Answer" value={answer} onChange={(e) => setAnswer(e.target.value)} required />
              <input type="password" placeholder="New Password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
              <button type="submit" className="btn btn-green">Reset Password</button>
          </form>
      )}
      <p style={{textAlign: 'center', color: 'red'}}>{msg}</p>
      <p style={{textAlign: 'center'}}><Link to="/login">Back to Login</Link></p>
    </div>
  );
}
export default ForgotPassword;