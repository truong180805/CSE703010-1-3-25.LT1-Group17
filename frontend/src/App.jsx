import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Workspace from './pages/Workspace';
import './App.css';

// Component bảo vệ route (Chưa đăng nhập -> Đẩy về trang Login)
const ProtectedRoute = ({ children }) => {
    const token = localStorage.getItem('token');
    if (!token) {
        return <Navigate to="/login" replace />;
    }
    return children;
};

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Các trang công khai */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Trang cần đăng nhập */}
                <Route 
                    path="/" 
                    element={
                        <ProtectedRoute>
                            <Workspace />
                        </ProtectedRoute>
                    } 
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;