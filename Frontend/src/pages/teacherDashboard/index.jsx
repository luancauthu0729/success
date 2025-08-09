import React, { useState, useEffect } from 'react'; // Bỏ useMemo vì không cần thiết nữa
import axios from '../../utils/axios';
import { Link, useNavigate } from 'react-router-dom';
import './teacherDashboard.css'; 
import BankPaymentHistory from '../../components/bankHistory/BankPaymentHistory';
import { Button, Modal } from 'react-bootstrap';

import { FaUserGraduate, FaUsers, FaPlusCircle, FaChalkboardTeacher, FaBook, FaLayerGroup, FaQuestionCircle, FaUniversity, FaIdCard, FaClipboardList, FaLandmark } from 'react-icons/fa';
import { FiCopy } from 'react-icons/fi'; 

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

  // Không cần tính toán studentCountByClass nữa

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
      const response = await axios.get('/class/all', { // API này đã có studentIds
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
      await axios.post(
        '/list/students',
        { studentId, classId: selectedClass },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );
      alert('Thêm học sinh thành công!');
      setStudentId(''); 
      setSelectedClass(''); 
      fetchStudents(); 
      fetchClasses(); // Cập nhật lại danh sách lớp để có số lượng mới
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
        size="xl"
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
          <p>Nền tảng quản lý lớp học và học sinh của bạn.</p>
        </header>
        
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
                  className="action-link"
                  style={{marginBottom: '25px'}}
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
                  {/* Cập nhật logic hiển thị tại đây */}
                  {classes.map((cls) => (
                    <option key={cls._id} value={cls._id}>
                      {cls.className} (Số học sinh: {cls.studentIds ? cls.studentIds.length : 0})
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
                <button onClick={() => navigate('/teacherai')} className="action-link">
                <FaQuestionCircle style={{ marginRight: '8px' }} /> Tạo Đề bằng AI
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;