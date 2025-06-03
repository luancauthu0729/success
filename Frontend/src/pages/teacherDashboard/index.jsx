import React, { useState, useEffect } from 'react';
import axios from '../../utils/axios';
import { Link, useNavigate } from 'react-router-dom';
import './teacherDashboard.css'; // CSS đã được cập nhật
import BankPaymentHistory from '../../components/bankHistory/BankPaymentHistory';
import { Button, Modal } from 'react-bootstrap';

// Import icons (ví dụ với Font Awesome từ react-icons)
import { FaUserGraduate, FaUsers, FaPlusCircle, FaChalkboardTeacher, FaBook, FaLayerGroup, FaQuestionCircle, FaUniversity, FaIdCard, FaClipboardList, FaLandmark } from 'react-icons/fa';
import { FiCopy } from 'react-icons/fi'; // Icon cho copy

const TeacherDashboard = () => {
  const [students, setStudents] = useState([]);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const [studentId, setStudentId] = useState('');
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [showModal, setShowModal] = useState(false);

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
      setError('Failed to fetch student data. Please try again later.');
      // Cân nhắc hiển thị lỗi này một cách thân thiện hơn trên UI
      console.error(err);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      alert('Đã sao chép vào clipboard!');
    }).catch(err => {
      alert('Không thể sao chép: ', err);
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
      setError('Failed to fetch class data. Please try again later.');
      console.error(err);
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
      await axios.post( // Không cần gán response nếu không dùng
        '/list/students',
        { studentId, classId: selectedClass },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );
      alert('Thêm học sinh thành công!');
      setStudentId(''); // Xóa input sau khi thêm
      setSelectedClass(''); // Reset lựa chọn lớp
      fetchStudents(); // Cập nhật lại danh sách học sinh nếu cần hiển thị ngay
    } catch (error) {
      console.error('Lỗi khi thêm học sinh:', error);
      alert(error.response?.data?.message || 'Có lỗi xảy ra khi thêm học sinh');
    }
  };

  return (
    <div className="teacher-dashboard-container">
      {/* Modal hiển thị BankPaymentHistory */}
      <Modal 
        show={showModal} 
        onHide={() => setShowModal(false)} 
        centered 
        backdrop="static" 
        size="xl" /* Hoặc lg, thay vì fullscreen nếu không cần thiết */
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <FaLandmark style={{ marginRight: '10px' }} /> Lịch Sử Thanh Toán Ngân Hàng
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <BankPaymentHistory />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Đóng
          </Button>
        </Modal.Footer>
      </Modal>

      <div className="teacher-dashboard-main">
        <h1 className="teacher-dashboard-title">
           👨‍🏫 Teacher Dashboard
        </h1>

        <header className="teacher-dashboard-header">
          <h2>Chào Mừng, {localStorage.getItem('teacherName') || 'Giáo viên'}!</h2>
          {/* <h3>
            <FaUniversity style={{ marginRight: '8px', color: '#5e35b1' }} />
            {localStorage.getItem('institute') || 'Tên Trường'} - Mã: {localStorage.getItem('code') || 'N/A'}
          </h3> */}
          <p>Nền tảng quản lý lớp học và học sinh của bạn.</p>
        </header>

        {/* Nút xem lịch sử thanh toán - có thể đặt ở đây hoặc vị trí khác phù hợp */}
        <div style={{ marginBottom: '30px', textAlign: 'right' }}>
            <Button variant="outline-primary" onClick={() => setShowModal(true)} className="action-link" style={{width: 'auto'}}>
                <FaLandmark style={{ marginRight: '8px' }} /> Xem Lịch Sử Thanh Toán
            </Button>
        </div>


        {error && <p className="empty-state-message" style={{color: 'red', borderColor: 'red'}}>{error}</p>}

        <div className="teacher-dashboard-cards">
          <section className="teacher-dashboard-card students">
            <h2>
              <FaUsers style={{ marginRight: '10px' }} /> Học Sinh Của Bạn
            </h2>
            {students.length > 0 ? (
              <>
                <p 
                  onClick={() => navigate('/studentlist')} 
                  className="action-link" // Sử dụng class mới cho các nút/link hành động
                  style={{marginBottom: '25px'}} // Thêm khoảng cách dưới
                >
                  <FaClipboardList style={{ marginRight: '8px' }} /> Xem Tất Cả Học Sinh ({students.length})
                </p>
              </>
            ) : (
              !error && <p className="empty-state-message">Hiện tại chưa có học sinh nào trong hệ thống của bạn.</p>
            )}
            
            <div className="form-container">
              <h3 style={{textAlign: 'center', marginBottom: '20px', color: 'var(--primary-color)'}}>Thêm Học Sinh Mới</h3>
              <div className="input-group">
                <label htmlFor="studentId" className="input-label">
                  <FaIdCard style={{ marginRight: '8px' }} /> Student ID:
                </label>
                <input
                  type="text"
                  id="studentId"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="input-field"
                  placeholder="Nhập ID học sinh"
                />
              </div>

              <div className="input-group">
                <label htmlFor="classSelect" className="input-label">
                  <FaChalkboardTeacher style={{ marginRight: '8px' }} /> Chọn Lớp Học:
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
                <FaPlusCircle style={{ marginRight: '8px' }} /> Thêm Học Sinh
              </button>
            </div>
          </section>

          <section className="teacher-dashboard-card quizzes">
            <h2>
              <FaBook style={{ marginRight: '10px' }} /> Quản Lý Nội Dung
            </h2>
            <p style={{marginBottom: '20px', color: 'var(--text-color-light)'}}>
              Tạo mới, xem trước và chỉnh sửa các bài kiểm tra, quản lý tài liệu học tập cho các lớp.
            </p>
            <div className='teacher-dashboard-btn-content'>
              <button onClick={() => navigate('/teacherclass')} className="action-link">
                <FaChalkboardTeacher style={{ marginRight: '8px' }} /> Lớp Học
              </button>
              <button onClick={() => navigate('/teacherbundle')} className="action-link">
                <FaLayerGroup style={{ marginRight: '8px' }} /> Bộ Đề Thi
              </button>
              <button onClick={() => navigate('/teachercategory')} className="action-link">
                <FaBook style={{ marginRight: '8px' }} /> Đề Thi Lẻ
              </button>
              <button onClick={() => navigate('/teachergroup')} className="action-link">
                <FaQuestionCircle style={{ marginRight: '8px' }} /> Nhóm Câu Hỏi
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;