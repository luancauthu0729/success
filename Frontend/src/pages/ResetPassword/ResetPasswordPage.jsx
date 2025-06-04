import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../../utils/axios';
import './ResetPasswordPage.css'; // Create this CSS file

const ResetPasswordPage = () => {
    const { token } = useParams();
    const navigate = useNavigate();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Optional: Verify token validity on load (Backend can have a GET route for this)
    // useEffect(() => {
    //     const verifyToken = async () => {
    //         try {
    //             await axios.get(`/users/reset-password/${token}`);
    //         } catch (err) {
    //             setError('Token không hợp lệ hoặc đã hết hạn. Vui lòng thử lại yêu cầu quên mật khẩu.');
    //             // Optionally redirect after a delay
    //         }
    //     };
    //     verifyToken();
    // }, [token]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            setError('Mật khẩu không khớp.');
            return;
        }
        setLoading(true);
        setMessage('');
        setError('');
        try {
            const response = await axios.post(`/user/reset-password/${token}`, { password });
            setMessage(response.data.message + " Bạn sẽ được chuyển hướng đến trang đăng nhập sau giây lát.");
            setTimeout(() => {
                navigate('/login'); // Or your student login page
            }, 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Đã xảy ra lỗi. Vui lòng thử lại.');
        }
        setLoading(false);
    };

    return (
        <div className="reset-password-container">
            <div className="reset-password-card">
                <h2>Đặt lại Mật khẩu</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="password">Mật khẩu mới</label>
                        <input
                            type="password"
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            placeholder="Nhập mật khẩu mới"
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="confirmPassword">Xác nhận mật khẩu mới</label>
                        <input
                            type="password"
                            id="confirmPassword"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            placeholder="Xác nhận mật khẩu mới"
                        />
                    </div>
                    {message && <p className="success-message">{message}</p>}
                    {error && <p className="error-message">{error}</p>}
                    <button type="submit" className="submit-btn" disabled={loading}>
                        {loading ? 'Đang cập nhật...' : 'Đặt lại Mật khẩu'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ResetPasswordPage;