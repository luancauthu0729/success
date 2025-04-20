import './studentlist.css';
import React, { useState, useEffect } from 'react';
import axios from '../../../utils/axios';

const StudentList = () => {
  const [students, setStudents] = useState([]);
  const [scores, setScores] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await axios.get('/list/students', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
        const res = await axios.get('/score');

        setScores(res.data);
        setStudents(response.data);
      } catch (err) {
        setError('Failed to fetch student data');
      }
    };
    fetchStudents();
  }, []);

  // Hàm xử lý kick student
  const kickStudent = async (studentId) => {
    try {
      await axios.delete(`/list/students/${studentId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      
      // Cập nhật lại danh sách học sinh sau khi kick
      setStudents(students.filter(student => student._id !== studentId));
    } catch (err) {
      setError('Failed to kick student');
    }
  };

  return (
    <div className="student-list-container">
      <div className="student-list-main">
        <h1 className="student-list-title">📋 Student List</h1>

        {error ? (
          <p className="error-message">{error}</p>
        ) : students.length > 0 ? (
          <table className="student-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>School</th>
                <th>Attended Quizzes</th>
                <th>Scores</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student, i) => (
                <tr key={student._id}>
                  <td>{student._id}</td>
                  <td>{student.fname} {student.lname}</td>
                  <td>{student.school}</td>
                  <td>
                    {scores.some(s => s.studentId === student._id)
                      ? scores.map(s =>
                          s.studentId === student._id ? (
                            <p key={s._id}>{s.category}</p>
                          ) : null
                        )
                      : 0}
                  </td>
                  <td>
                    {scores.some(s => s.studentId === student._id) ? (
                      scores.map(s =>
                        s.studentId === student._id ? (
                          <p key={s.studentId}>
                            {String(Number(s.score).toFixed(2))}/{s.maxscore}
                          </p>
                        ) : null
                      )
                    ) : (
                      <>-</>
                    )}
                  </td>
                  <td>
                    <button className="kick-btn" onClick={() => kickStudent(student._id)}>
                      Đuổi Học
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No students found for your institute.</p>
        )}
      </div>
    </div>
  );
};

export default StudentList;
