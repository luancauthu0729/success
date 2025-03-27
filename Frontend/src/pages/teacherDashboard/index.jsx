import React, { useState, useEffect } from 'react';
import axios from '../../utils/axios';
import { Link, useNavigate } from 'react-router-dom';
import './teacherDashboard.css';

const TeacherDashboard = () => {
  const [students, setStudents] = useState([]);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const [studentId, setStudentId] = useState('');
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
  const handleAddStudent = async () => {
    try {
      if (!studentId) {
        alert('Vui lòng nhập studentId');
        return;
      }

      // Gửi yêu cầu API để thêm học sinh (cập nhật endpoint API theo yêu cầu của bạn)
      const response = await axios.post('/list/students', { studentId }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      alert('Thêm học sinh thành công!');
      console.log(response.data);  // In kết quả trả về từ API
    } catch (error) {
      console.error('Lỗi khi thêm học sinh:', error);
      alert('Có lỗi xảy ra khi thêm học sinh');
    }
  };
  useEffect(() => {
    fetchStudents();
  }, []);

  return (
    <div className="teacher-dashboard-container">
      <div className="teacher-dashboard-main">
        <h1 className="teacher-dashboard-title">👨‍🏫 Teacher Dashboard</h1>

        <div className="teacher-dashboard-header">
          <h2>Welcome, {localStorage.getItem('teacherName')}</h2>
          <h3>
            {localStorage.getItem('code')} &#40;
            {localStorage.getItem('institute')}&#41;
          </h3>
          <p>Manage quizzes and track your students' progress!</p>
        </div>

        <div className="teacher-dashboard-cards">
          <section className="teacher-dashboard-card students">
            <h2>👩‍🎓 Học Sinh Của Bạn</h2>
            {students.length > 0 ? (
              <>
                <ul>
                  {students.map((student, i) => (
                    <li key={student._id}>
                      <strong>{i + 1}. </strong>
                      <strong>
                        {student.fname} {student.lname}
                      </strong>
                    </li>
                  ))}
                </ul>
                <p
                  onClick={() => {
                    navigate('/studentlist');
                  }}
                  className="view-more-btn"
                >
                  View All Students
                </p>
              
                <div className="form-container">
  <div className="input-group">
    <label htmlFor="studentId" className="input-label">Student ID:</label>
    <input
      type="text"
      id="studentId"
      value={studentId}
      onChange={(e) => setStudentId(e.target.value)}  // Cập nhật giá trị khi thay đổi
      className="input-field"
    />
  </div>

  <button onClick={handleAddStudent} className="submit-btn">Thêm học sinh</button>
</div>

              </>
            ) : (<>
            <p>No students found for your institute.</p>
                          <div className="form-container">
  <div className="input-group">
    <label htmlFor="studentId" className="input-label">Student ID:</label>
    <input
      type="text"
      id="studentId"
      value={studentId}
      onChange={(e) => setStudentId(e.target.value)}  // Cập nhật giá trị khi thay đổi
      className="input-field"
    />
  </div>

  <button onClick={handleAddStudent} className="submit-btn">Thêm học sinh</button>
</div>

            </>
             
              
            )}
          </section>

          <section className="teacher-dashboard-card quizzes">
            <h2>📚 Manage Your Quizzes</h2>
            <p>Review and edit the quizzes you’ve created for students</p>
            <p>Classify quizzes into different categories</p>
            <p
              onClick={() => {
                navigate('/teachercategory');
              }}
              className="view-more-btn"
            >
              View All Quizzes
            </p>
          </section>
          
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
