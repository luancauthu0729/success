import React, { useState, useEffect } from 'react';
import axios from '../../utils/axios';
import { Link, useNavigate } from 'react-router-dom';
import './teacherDashboard.css';

const TeacherDashboard = () => {
  const [students, setStudents] = useState([]);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const [studentId, setStudentId] = useState('');
  const [classes, setClasses] = useState([]); // Danh sách lớp học
  const [selectedClass, setSelectedClass] = useState(''); // Lớp học được chọn

  useEffect(() => {
    fetchStudents();
    fetchClasses();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await axios.get('/list/students', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      setStudents(response.data);
    } catch (err) {
      setError('Failed to fetch student data');
    }
  };
  const handleCopy = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      alert('Đã sao chép vào clipboard!'); // Thông báo khi sao chép thành công
    }).catch(err => {
      alert('Không thể sao chép: ', err); // Thông báo nếu có lỗi
    });
  };
  const fetchClasses = async () => {
    try {
      const response = await axios.get('/class/all', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      setClasses(response.data);
    } catch (err) {
      setError('Failed to fetch class data');
    }
  };

  const handleAddStudent = async () => {
    if (!studentId) {
      alert('Vui lòng nhập Student ID');
      return;
    }
    if (!selectedClass) {
      alert('Vui lòng chọn lớp học');
      return;
    }
    try {
      const response = await axios.post(
        '/list/students',
        { studentId, classId: selectedClass },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );
      alert('Thêm học sinh thành công!');

    } catch (error) {
      console.error('Lỗi khi thêm học sinh:', error);
      alert('Có lỗi xảy ra khi thêm học sinh');
    }
  };

  return (
    <div className="teacher-dashboard-container">
      <div className="teacher-dashboard-main">
        <h1 className="teacher-dashboard-title">👨‍🏫 Teacher Dashboard</h1>

        <div className="teacher-dashboard-header">
          <h2>Chào Mừng, {localStorage.getItem('teacherName')}</h2>
          <h3>
            {localStorage.getItem('code')} &#40;
            {localStorage.getItem('institute')}&#41;
          </h3>
          <p>Quản lý Lớp và Học sinh!</p>
        </div>

        <div className="teacher-dashboard-cards">
          <section className="teacher-dashboard-card students">
            <h2>👩‍🎓 Học Sinh Của Bạn</h2>
            {students.length > 0 ? (
              <>
                {/* <ul>
                  {students.slice(0, 5).map((student, i) => (
                    <li key={student._id}>
                      <strong>{i + 1}. </strong>
                      <strong>
                        {student.fname} {student.lname}
                      </strong>
                    </li>
                  ))}
                </ul> */}
                <p onClick={() => navigate('/studentlist')} className="view-more-btn">
                  Xem Tất Cả Học Sinh 
                </p>

                <div className="form-container">
                  <div className="input-group">
                    <label htmlFor="studentId" className="input-label">
                      Student ID:
                    </label>
                    <input
                      type="text"
                      id="studentId"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      className="input-field"
                    />
                  </div>

                  <div className="input-group">
                    <label htmlFor="classSelect" className="input-label">
                      Chọn Lớp Học:
                    </label>
                    <select
                      id="classSelect"
                      value={selectedClass}
                      onChange={(e) => setSelectedClass(e.target.value)}
                      className="input-field"
                    >
                      <option value="">-- Chọn lớp học --</option>
                      {classes.map((cls) => (
                        <option key={cls._id} value={cls._id}>
                          {cls.className}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button onClick={handleAddStudent} className="submit-btn">
                    Thêm học sinh
                  </button>
                </div>
              </>
            ) : (
              <>
                <p>No students found for your institute.</p>
                <div className="form-container">
                  <div className="input-group">
                    <label htmlFor="studentId" className="input-label">
                      Student ID:
                    </label>
                    <input
                      type="text"
                      id="studentId"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      className="input-field"
                    />
                  </div>

                  <div className="input-group">
                    <label htmlFor="classSelect" className="input-label">
                      Chọn Lớp Học:
                    </label>
                    <select
                      id="classSelect"
                      value={selectedClass}
                      onChange={(e) => setSelectedClass(e.target.value)}
                      className="input-field"
                    >
                      <option value="">-- Chọn lớp học --</option>
                      {classes.map((cls) => (
                        <option key={cls._id} value={cls._id}>
                          {cls.className}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button onClick={handleAddStudent} className="submit-btn">
                    Thêm học sinh
                  </button>
                </div>
              </>
            )}
          </section>

          <section className="teacher-dashboard-card quizzes">
            <h2>📚 Quản Lý Nội Dung</h2>
            <p>Xem trước và chỉnh sửa các bài kiểm tra</p>
            <p>Quản lý các bài kiểm tra thuộc các lớp khác nhau</p>
            <div className='teacher-dashboard-btn-content'>
            <p onClick={() => navigate('/teacherclass')} className="view-more-btn">
              Lớp Học
            </p>
            <p onClick={() => navigate('/teacherbundle')} className="view-more-btn">
              Bộ Đề
            </p>
            <p onClick={() => navigate('/teachercategory')} className="view-more-btn">
            Đề Thi
            </p>
            <p onClick={() => navigate('/teachergroup')} className="view-more-btn">
            Nhóm Câu hỏi
            </p>
            </div>
         
            
          </section>
<section className="dashboard-card leaderboard">
  {/* <h2>🎁 Mã Giới Thiệu</h2>
  <h4>{localStorage.getItem('myReferralCode')}</h4>
  <p>Dùng mã này để giới thiệu bạn bè và nhận phần thưởng khi họ tham gia.</p> */}

  <div className="referral-cost-details" style={{ marginTop: '1rem', background: '#f9f9f9', padding: '2px', borderRadius: '8px' }}>
    <h4>📌 Cách tính chi phí khóa học:</h4>
    <ul style={{ paddingLeft: '1.2rem', marginBottom: '0.5rem' }}>
      <li>💰 Giá hiển thị = <strong>Giá gốc</strong> + <strong>25% phí nền tảng</strong></li>
      <li>🧾 Cộng thêm <strong>10% VAT</strong></li>
      <li>📉 *Chưa bao gồm: <strong>8% thuế thu nhập cá nhân</strong> (tính trên giá gốc)</li>
    </ul>
    <p style={{ fontSize: '0.9rem', color: '#666' }}>
      (Ví dụ: Nếu giá gốc là 100.000đ → Giá hiển thị ~ 137.500đ)
    </p>
  </div>

  {/* <div className="dashboard-teachers-refferal" style={{ marginTop: '1rem' }}>
    <button
      className="view-more"
      onClick={() => {
        handleCopy(localStorage.getItem('myReferralCode'));
      }}
    >
      📋 Nhấn để Copy Mã
    </button>

    <button
      className="view-more"
      onClick={() => {
        const referralCode = localStorage.getItem('myReferralCode');
        const currentDomain = window.location.origin;
        const fullLink = `${currentDomain}/signup?referralCode=${referralCode}`;
        handleCopy(fullLink);
      }}
    >
      🔗 Nhấn để Copy Link
    </button>
  </div> */}
</section>

        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
