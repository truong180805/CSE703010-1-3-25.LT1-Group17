import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

function Login() {
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const res = await axios.post('http://localhost:5000/api/auth/login', formData);
            // Lưu token và tên user vào trình duyệt
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('username', res.data.username);
            
            // Chuyển hướng vào Không gian làm việc
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.error || 'Sai tài khoản hoặc mật khẩu.');
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2 className="subtitle">Đăng Nhập</h2>
                <p className="subtitle">Hệ thống Kiểm thử API Tự động</p>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Tên đăng nhập</label>
                        <input type="text" name="username" required onChange={handleChange} />
                    </div>
                    <div className="form-group">
                        <label>Mật khẩu</label>
                        <input type="password" name="password" required onChange={handleChange} />
                    </div>
                    {error && <div className="alert error">{error}</div>}
                    <button type="submit" className="run-btn">Đăng Nhập</button>
                </form>
                <p className="subtitle" className="auth-link">
                    Chưa có tài khoản? <Link to="/register">Đăng ký ngay</Link>
                </p>
            </div>
        </div>
    );
}

export default Login;