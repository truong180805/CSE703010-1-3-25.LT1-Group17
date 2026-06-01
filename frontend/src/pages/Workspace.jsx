import { useNavigate } from 'react-router-dom';

function Workspace() {
    const navigate = useNavigate();
    const username = localStorage.getItem('username');

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        navigate('/login');
    };

    return (
        <div style={{ padding: '20px', textAlign: 'center' }}>
            <h1>Chào mừng Tester: {username}</h1>
            <p>Đây sẽ là không gian làm việc chính với nhiều Tab Test Case.</p>
            <button onClick={handleLogout} className="run-btn fail-bg">Đăng xuất</button>
        </div>
    );
}

export default Workspace;