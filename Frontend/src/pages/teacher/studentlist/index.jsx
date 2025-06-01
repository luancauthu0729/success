import './studentlist.css';
import React, { useRef, useEffect, useState } from 'react';
import axios from '../../../utils/axios';
import html2pdf from 'html2pdf.js';
function formatSeconds(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  const pad = n => String(n).padStart(2, '0');
  return `${pad(h)}h${pad(m)}p${pad(s)}s`;
}
const StudentList = () => {
  const [students, setStudents] = useState([]);
  const [scores, setScores] = useState([]);
  const [error, setError] = useState(null);
  const studentRefs = useRef({});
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
  const handleExportPDF = (studentId, studentName) => {
  const tempDiv = document.createElement('div');
  tempDiv.style.display = 'block';
 tempDiv.style.fontFamily = "'Arial', sans-serif";
tempDiv.style.fontSize = '15px';
tempDiv.style.lineHeight = '1.6';
tempDiv.style.color = '#333';
tempDiv.style.backgroundColor = '#fff';
tempDiv.style.padding = '10mm';
tempDiv.style.boxSizing = 'border-box';
  tempDiv.style.boxSizing = 'border-box';

  // Clone tất cả các con của element sang div ảo

 const data = students
  .filter(i => i._id === studentId)
  .flatMap(i => i.evaluations)  // mảng các evaluations
  .map(e => e.evaluation); 
  // Xuất PDF từ div ảo, không ảnh hưởng element gốc

  data.forEach(htmlString => {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = htmlString;
  tempDiv.appendChild(wrapper);
});
  html2pdf()
    .set({
      margin: 0,
      filename: `evaluation_${studentName}.pdf`,
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    })
    .from(tempDiv)
    .save();
  };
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
                 <th>Phone</th>
                <th>Attended Quizzes</th>
                  <th>Online 7days</th>
                {/* <th>Scores</th> */}
                 <th>Evaluate</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student, i) => (
                <tr key={student._id}>
                  <td>{student._id}</td>
                  <td>{student.fname} {student.lname}</td>
                  <td>{student.school}</td>
              
                       <td>{student.phonenumber}</td>
                              
                   <td>
                    <ul>
                       {student.scoresByCategory.map((item,i)=>{
                      return(
                        <li  key={i}>  <h5>{item.categoryName}(Max:{item.maxScore}, Min:{item.minScore})</h5></li>
                  
                     
                    )
                    })}
                    </ul>
                 
                      
                  </td> 
                   <td>{formatSeconds(student.onlineTimeLast7Days)}</td>
                  {/* <td>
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
                  </td> */}
                  <td> 
     <button
  onClick={() => handleExportPDF(student._id, student.fname + student.lname)}
  style={{
    backgroundColor: '#4CAF50',      // xanh lá đẹp
    color: 'white',
    padding: '10px 20px',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '16px',
    transition: 'background-color 0.3s ease',
  }}
  onMouseEnter={e => (e.target.style.backgroundColor = '#45a049')}
  onMouseLeave={e => (e.target.style.backgroundColor = '#4CAF50')}
>
  Tải PDF Chi tiết
</button>
<br></br>
<br></br>
     {/* <button
  onClick={() => handleExportPDF(student._id, student.fname + student.lname)}
  style={{
    backgroundColor: '#4CAF50',      // xanh lá đẹp
    color: 'white',
    padding: '10px 20px',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '16px',
    transition: 'background-color 0.3s ease',
  }}
  onMouseEnter={e => (e.target.style.backgroundColor = '#45a049')}
  onMouseLeave={e => (e.target.style.backgroundColor = '#4CAF50')}
>
  Tải PDF Đánh Giá Tổng quan
</button> */}
        {/* <div
            ref={el => (studentRefs.current[student._id] = el)}
            style={{ display: 'none' }}
          >
            {console.log(student.evaluations.map((html, i)=>{
                    return html.evaluation
            }))}
            {student.evaluations.map((html, i) => (
             
              <div
                key={i}
                // style={{
                //   minHeight: '297mm',
                //   width: '210mm',
                //   padding: '20mm',
                //   boxSizing: 'border-box',
                //   pageBreakAfter: 'always',
                // }}
                dangerouslySetInnerHTML={{ __html: html.evaluation }}
              />
            ))}
          </div> */}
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
