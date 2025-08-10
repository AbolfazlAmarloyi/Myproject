import React, { useState } from 'react';
import axios from 'axios';
import './Register.css'; // فرض می‌کنیم این فایل استایل شماست

const Register = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [password2, setPassword2] = useState(''); // <-- ۱. فیلد جدید برای تکرار رمز
    const [message, setMessage] = useState('');

    const handleSubmit = async (event) => {
        event.preventDefault();
        setMessage('');

        // ۲. بررسی اینکه رمزهای عبور مطابقت دارند
        if (password !== password2) {
            setMessage('خطا: رمزهای عبور با یکدیگر مطابقت ندارند.');
            return; // اجرای تابع متوقف می‌شود
        }

        // ۳. ارسال هر دو رمز به بک‌اند
        const userData = {
            username: username,
            email: email,
            password: password,
            password2: password2, // <-- فیلد دوم اضافه شد
        };

        try {
            const response = await axios.post('http://127.0.0.1:8000/dj-rest-auth/registration/', userData);
            console.log('پاسخ سرور:', response.data);
            setMessage('ثبت‌نام با موفقیت انجام شد! می‌توانید وارد شوید.');
        } catch (error) {
            console.error('خطا در ثبت‌نام:', error.response ? error.response.data : error.message);
            if (error.response && error.response.data) {
                const errors = error.response.data;
                let errorMessages = [];
                for (const key in errors) {
                    errorMessages.push(`${key}: ${errors[key].join(' ')}`);
                }
                setMessage(`خطا: ${errorMessages.join(', ')}`);
            } else {
                setMessage('یک خطای پیش‌بینی نشده رخ داد.');
            }
        }
    };

    return (
        <div className="form-container">
            <h2>ایجاد حساب کاربری جدید</h2>
            <form onSubmit={handleSubmit}>
                {message && <p className="message">{message}</p>}
                
                <div className="form-group">
                    <label>نام کاربری</label>
                    <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required />
                </div>
                <div className="form-group">
                    <label>ایمیل</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div className="form-group">
                    <label>رمز عبور</label>
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>
                {/* ۴. اضافه کردن فیلد جدید در فرم */}
                <div className="form-group">
                    <label>تکرار رمز عبور</label>
                    <input type="password" value={password2} onChange={(e) => setPassword2(e.target.value)} required />
                </div>
                <button type="submit" className="submit-btn">ثبت‌نام</button>
            </form>
        </div>
    );
};

export default Register;