// src/components/LoginPage.jsx

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';

function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const auth = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch('http://127.0.0.1:8000/api/auth/login/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username,
          password,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        const errorMessages = Object.values(data).join('\n');
        throw new Error(errorMessages || 'اطلاعات ورود نامعتبر است.');
      }

      if (data.key && data.user) {
        auth.login(data.key, data.user);
      } else {
        throw new Error('پاسخ سرور برای ورود نامعتبر است.');
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>ورود به حساب کاربری</h2>
        
        {error && <p className="error-message">{error}</p>}

        <div className="form-group">
          <label htmlFor="username">نام کاربری</label>
          <input 
            type="text" 
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required 
            disabled={isLoading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">رمز عبور</label>
          <input 
            type="password" 
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required 
            disabled={isLoading}
          />
        </div>
        
        <button type="submit" className="submit-btn" disabled={isLoading}>
          {isLoading ? 'در حال ورود...' : 'ورود'}
        </button>
        
        <div className="form-footer">
          <p>حساب کاربری ندارید؟ <Link to="/register">ثبت نام کنید</Link></p>
        </div>
      </form>
    </div>
  );
}

export default LoginPage;
