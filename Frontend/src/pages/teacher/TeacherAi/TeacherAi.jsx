import axios from '../../../utils/axios';
import React, { useState, useEffect } from 'react';
import './AIGenerator.css'; // <<-- Import file CSS mới

// Các component Icon không còn chứa className, giúp chúng linh hoạt hơn
const IconPencil = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>);
const IconBook = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>);
const IconList = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/></svg>);
const IconPlusCircle = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="16"/><line x1="8" x2="16" y1="12" y2="12"/></svg>);
const IconUsers = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>);
const IconUpload = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>);

const FLEXIBLE_QUESTION_TYPES = { 'mc': { label: "Trắc nghiệm (ABCD)" }, 'essay': { label: "Tự luận" }, 'matching': { label: "Nối từ (Matching)" }, 'reading_mc': { label: "Đọc hiểu & Trả lời trắc nghiệm" }, 'reading_essay': { label: "Đọc hiểu & Trả lời tự luận" }, 'reading_fill_blank': { label: "Đọc hiểu & Điền từ (ABCD)" }, 'flashcard': { label: "Flash Card" }, };

const AIGenerator = () => {
    // Toàn bộ logic state và hàm xử lý được giữ nguyên
    const [creationMode, setCreationMode] = useState('manual');
    const [bundleName, setBundleName] = useState('');
    const [subject, setSubject] = useState('');
    const [classes, setClasses] = useState([]);
    const [selectedClassId, setSelectedClassId] = useState('');
    const [isClassesLoading, setIsClassesLoading] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const [numCategories, setNumCategories] = useState(1);
    const [additionalRequirements, setAdditionalRequirements] = useState('');
    const [questionCounts, setQuestionCounts] = useState({ 'mc': 5, 'essay': 0, 'matching': 0, 'reading_mc': 0, 'reading_essay': 0, 'reading_fill_blank': 0, 'flashcard': 0, });
    const [examFile, setExamFile] = useState(null);

    useEffect(() => {
        const fetchClasses = async () => {
            try {
                const response = await axios.get('/class/all', { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
                setClasses(response.data);
                if (response.data.length > 0) setSelectedClassId(response.data[0]._id);
            } catch (err) {
                setError('Failed to fetch class data. Please try again later.');
                console.error(err);
            } finally {
                setIsClassesLoading(false);
            }
        };
        fetchClasses();
    }, []);

    const handleQuestionCountChange = (type, value) => { setQuestionCounts({ ...questionCounts, [type]: Math.max(0, parseInt(value, 10) || 0) }); };
    const handleFileChange = (e) => { setExamFile(e.target.files[0]); };
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedClassId) { setError('Vui lòng chọn một lớp học.'); return; }
        setIsLoading(true);
        setResult(null);
        setError(null);
        try {
            const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }, timeout: 0 };
            let response;
            if (creationMode === 'manual') {
                const payload = { bundleName, subject, numCategories, questionCounts, additionalRequirements, classId: selectedClassId, teacherId: "teacher_123", instituteCode: "inst_xyz" };
                response = await axios.post('/ai/generate-bundle', payload, config);
            } else {
                if (!examFile) throw new Error('Vui lòng chọn một file đề thi để tải lên.');
                const formData = new FormData();
                formData.append('document', examFile);
                formData.append('bundleName', bundleName);
                formData.append('subject', subject);
                formData.append('classId', selectedClassId);
              formData.append('numCategories', numCategories);
                formData.append('teacherId', "teacher_123");
                formData.append('instituteCode', "inst_xyz");
                response = await axios.post('/aifile/generate-from-file', formData, config);
            }
            setResult(response.data);
        } catch (err) {
            const errorMessage = err.response?.data?.message || err.message || 'Có lỗi xảy ra, vui lòng thử lại.';
            setError(errorMessage);
            console.error("Lỗi khi gửi request:", err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="ai-generator-page">
            <div className="page-container">
                <div className="card-ai">
                    <header className="card-header">
                        <h1 className="card-title">Tạo Bộ Đề Thi Bằng AI</h1>
                        <p className="card-subtitle">Tạo đề thi chi tiết hoặc tải file lên để AI phân tích.</p>
                    </header>

                    <div className="mode-switcher">
                        <button onClick={() => setCreationMode('manual')} className={`mode-button ${creationMode === 'manual' ? 'active' : ''}`}>
                            Tạo thủ công
                        </button>
                        <button onClick={() => setCreationMode('file')} className={`mode-button ${creationMode === 'file' ? 'active' : ''}`}>
                            Tạo từ File
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="form-container">
                            <div className="form-grid">
                                <div className="form-group">
                                    <label htmlFor="bundleName" className="form-label"><IconPencil /><span className="label-text">Tên bộ đề</span></label>
                                    <input type="text" id="bundleName" value={bundleName} onChange={(e) => setBundleName(e.target.value)} className="input-style" placeholder="Ví dụ: Đề cương cuối kỳ" required />
                                </div>
                                <div className="form-group">
                                    <label htmlFor="subject" className="form-label"><IconBook /><span className="label-text">Môn học</span></label>
                                    <input type="text" id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="input-style" placeholder="Ví dụ: Tiếng Anh lớp 12" required />
                                </div>
                            </div>
                            <div className="form-group">
                                <label htmlFor="classId" className="form-label"><IconUsers /><span className="label-text">Chọn lớp học</span></label>
                                <select id="classId" value={selectedClassId} onChange={(e) => setSelectedClassId(e.target.value)} className="input-style" disabled={isClassesLoading || classes.length === 0} required>
                                    {isClassesLoading ? (<option>Đang tải...</option>) : (classes.length > 0 ? (classes.map(cls => (<option key={cls._id} value={cls._id}>{cls.className}</option>))) : (<option>Không tìm thấy lớp</option>))}
                                </select>
                            </div>
                            
                            {creationMode === 'manual' ? (
                                <>
                                    <div className="form-group">
                                        <label htmlFor="numCategories" className="form-label"><IconList /><span className="label-text">Số lượng đề trong bộ</span></label>
                                        <input type="number" id="numCategories" value={numCategories} onChange={(e) => setNumCategories(Math.max(1, parseInt(e.target.value, 10) || 1))} className="input-style" min="1" required />
                                    </div>
                                    <div>
                                        <h3 className="form-section-title">Số lượng câu hỏi cho mỗi loại trong một đề</h3>
                                        <div className="question-grid">
                                            {Object.entries(FLEXIBLE_QUESTION_TYPES).map(([key, { label }]) => (
                                                <div key={key} className="form-group">
                                                    <label htmlFor={`q_type_${key}`} className="question-label">{label}</label>
                                                    <input type="number" id={`q_type_${key}`} value={questionCounts[key]} onChange={(e) => handleQuestionCountChange(key, e.target.value)} className="input-style" min="0" />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="additionalRequirements" className="form-label"><IconPlusCircle /><span className="label-text">Yêu cầu thêm cho AI</span></label>
                                        <textarea id="additionalRequirements" rows="4" value={additionalRequirements} onChange={(e) => setAdditionalRequirements(e.target.value)} className="input-style" placeholder="Ví dụ: Tập trung vào thì hiện tại đơn..."></textarea>
                                    </div>
                                </>
                            ) : (
                                <div className="form-group">
                                    <label htmlFor="examFile" className="form-label"><IconUpload /><span className="label-text">Tải file đề thi</span></label>
                                    <input type="file" id="examFile" onChange={handleFileChange} className="file-input" accept=".txt,.doc,.docx,.pdf" required />
                                    <p className="input-note">Hỗ trợ các định dạng: .txt, .doc, .docx, .pdf</p>
                                </div>
                            )}
                        </div>

                        <div className="submit-container">
                            <button type="submit" className="submit-button" disabled={isLoading || isClassesLoading}>
                                {isLoading ? (
                                    <>
                                        <svg className="loader" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Đang tạo...
                                    </>
                                ) : ( '✨ Bắt đầu tạo bằng AI' )}
                            </button>
                        </div>
                    </form>

                    <div className="alert-container">
                        {error && (
                            <div className="alert alert-error" role="alert">
                                <p className="alert-title">Lỗi!</p>
                                <p>{error}</p>
                            </div>
                        )}
                        {result && (
                            <div className="alert alert-success" role="alert">
                                <p className="alert-title">Thành công!</p>
                                <p>Bộ đề {result.bundleName} đã được tạo thành công với ID: {result.bundleId}</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AIGenerator;