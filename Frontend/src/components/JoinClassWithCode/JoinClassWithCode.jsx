import React, { useState } from 'react';
import axios from '../../utils/axios';
import './JoinClassWithCode.css';
import { ArrowRight, CheckCircle, XCircle } from 'lucide-react';

const JoinClassWithCode = ({ onClassJoined }) => {
    const [code, setCode] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [feedback, setFeedback] = useState({ type: '', message: '' });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!code.trim()) return;

        setIsLoading(true);
        setFeedback({ type: '', message: '' });

        try {
            const response = await axios.post('/zalo/redeem-code', { code: code.trim() },{
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
            setFeedback({ type: 'success', message: response.data.message });
            setCode('');
            if (onClassJoined) {
                onClassJoined(response.data.class);
            }
        } catch (err) {
            setFeedback({ type: 'error', message: err.response?.data?.message || 'Đã có lỗi xảy ra. Vui lòng thử lại.' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="join-class-container">
            <h3>Tham gia lớp học bằng mã mời</h3>
            <p>Nhập mã mời bạn nhận được từ Zalo để tham gia lớp học mới.</p>
            <form onSubmit={handleSubmit} className="join-class-form">
                <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Nhập mã mời..."
                    className="join-class-input"
                    disabled={isLoading}
                    maxLength="8"
                    autoComplete="off"
                />
                <button type="submit" className="join-class-button" disabled={isLoading || !code.trim()}>
                    {isLoading ? 'Đang xử lý...' : <ArrowRight size={20} />}
                </button>
            </form>
            {feedback.message && (
                <div className={`join-class-feedback ${feedback.type}`}>
                    {feedback.type === 'success' ? <CheckCircle size={18} /> : <XCircle size={18} />}
                    <span>{feedback.message}</span>
                </div>
            )}
        </div>
    );
};

export default JoinClassWithCode;
