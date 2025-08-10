// src/components/RegisterPage.jsx

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function RegisterPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  // state های جدید برای نام و نام خانوادگی
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    // ... (کدهای دیگر بدون تغییر)

    try {
      const response = await fetch('http://127.0.0.1:8000/api/auth/registration/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          email,
          password, // dj-rest-auth از password و password2 هم پشتیبانی می‌کند
          password2,
          first_name: firstName, // فیلد جدید
          last_name: lastName,  // فیلد جدید
        }),
      });
      // ... (ادامه کد بدون تغییر)
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>ثبت نام در دارالقرآن</h2>
        {error && <p className="error-message">{error}</p>}
        
        {/* فیلدهای جدید نام و نام خانوادگی */}
        <div className="form-group">
          <label htmlFor="firstName">نام</label>
          <input type="text" id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} required disabled={isLoading} />
        </div>
        <div className="form-group">
          <label htmlFor="lastName">نام خانوادگی</label>
          <input type="text" id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} required disabled={isLoading} />
        </div>

        {/* بقیه فیلدها بدون تغییر */}
        <div className="form-group">
          <label htmlFor="username">نام کاربری (انگلیسی)</label>
          <input type="text" id="username" value={username} onChange={(e) => setUsername(e.target.value)} required disabled={isLoading} />
        </div>
        <div className="form-group">
          <label htmlFor="email">ایمیل</label>
          <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={isLoading} />
        </div>
        <div className="form-group">
          <label htmlFor="password">رمز عبور</label>
          <input type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} required disabled={isLoading} />
        </div>
        <div className="form-group">
          <label htmlFor="password2">تکرار رمز عبور</label>
          <input type="password" id="password2" value={password2} onChange={(e) => setPassword2(e.target.value)} required disabled={isLoading} />
        </div>
        
        <button type="submit" className="submit-btn" disabled={isLoading}>
          {isLoading ? 'در حال ثبت نام...' : 'ثبت نام'}
        </button>
        
        <div className="form-footer">
          <p>حساب کاربری دارید؟ <Link to="/login">وارد شوید</Link></p>
        </div>
      </form>
    </div>
  );
}

export default RegisterPage;
