import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

function Register() {
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        try {
            await axios.post('http://localhost:5000/api/auth/register', formData);
            setSuccess('Đăng ký thành công! Đang chuyển hướng...');
            setTimeout(() => navigate('/login'), 1500); // Chuyển sang login sau 1.5s
        } catch (err) {
            setError(err.response?.data?.error || 'Có lỗi xảy ra. Vui lòng thử lại.');
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2 className="subtitle">Đăng Ký Tài Khoản</h2>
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
                    {success && <div className="alert success">{success}</div>}
                    <button type="submit" className="run-btn">Đăng Ký</button>
                </form>
                <p className="subtitle" className="auth-link">
                    Đã có tài khoản? <Link to="/login">Đăng nhập ngay</Link>
                </p>
            </div>
        </div>
    );
}

export default Register;