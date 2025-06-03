import './studentlist.css';
import React, { useEffect, useState } from 'react';
import axios from '../../../utils/axios';
import html2pdf from 'html2pdf.js';

function formatSeconds(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  const pad = n => String(n).padStart(2, '0');
  return `${pad(h)}h ${pad(m)}m ${pad(s)}s`;
}

const StudentList = () => {
  const [students, setStudents] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await axios.get('/list/students', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
        setStudents(response.data);
      } catch (err) {
        console.error('Fetch student error:', err);
        setError('Failed to fetch student data. Please try again later.');
      }
    };
    fetchStudents();
  }, []);

  const handleExportPDF = (studentId, studentName) => {
    const tempDiv = document.createElement('div');
    // Apply styles for PDF rendering
    tempDiv.style.fontFamily = "'Arial', sans-serif";
    tempDiv.style.fontSize = '12px';
    tempDiv.style.lineHeight = '1.5';
    tempDiv.style.color = '#333';
    tempDiv.style.backgroundColor = '#fff';
    tempDiv.style.padding = '15mm';
    tempDiv.style.boxSizing = 'border-box';
    tempDiv.style.width = '210mm'; // A4 width

    const studentData = students.find(i => i._id === studentId);
    if (studentData && studentData.evaluations && studentData.evaluations.length > 0) {
      studentData.evaluations.forEach(evaluationEntry => {
        const wrapper = document.createElement('div');
        // Ensure each evaluation HTML string is contained and has page break styling if needed
        wrapper.style.pageBreakAfter = 'always'; // Ensures each evaluation starts on a new page
        wrapper.innerHTML = evaluationEntry.evaluation;
        tempDiv.appendChild(wrapper);
      });
      // Remove page break from the last element
      if (tempDiv.lastChild) {
        tempDiv.lastChild.style.pageBreakAfter = 'auto';
      }
    } else {
      const noDataMessage = document.createElement('p');
      noDataMessage.textContent = 'No evaluation data available for this student.';
      tempDiv.appendChild(noDataMessage);
    }

    html2pdf()
      .set({
        margin: 0, // Margin is applied via padding in tempDiv
        filename: `evaluation_${studentName.replace(/\s+/g, '_')}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, logging: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] } // Handles page breaks
      })
      .from(tempDiv)
      .save()
      .catch(err => {
        console.error("PDF Export Error:", err);
        setError("Could not generate PDF. Please try again.");
      })
      .finally(() => {
        // Clean up the temporary div if it was added to the body for any reason
        if (tempDiv.parentElement) {
            tempDiv.parentElement.removeChild(tempDiv);
        }
      });
  };

  const kickStudent = async (studentId) => {
    const confirmKick = window.confirm("Bạn có chắc chắn muốn đuổi học sinh viên này không?");
    if (confirmKick) {
      try {
        await axios.delete(`/list/students/${studentId}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
        setStudents(students.filter(student => student._id !== studentId));
      } catch (err) {
        console.error('Kick student error:', err);
        setError('Failed to kick student. Please try again.');
      }
    } else {
      console.log('Kick student action cancelled.');
    }
  };

  return (
    <div className="sl-container">
      <div className="sl-main">
        <h1 className="sl-title">📋 Student List</h1>

        {error && <p className="sl-error-message">{error}</p>}

        {students.length > 0 ? (
          <table className="sl-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>School</th>
                <th>Phone</th>
                <th>Attended Quizzes</th>
                <th>Online (Last 7 days)</th>
                <th>Evaluate</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student._id}>
                  <td>{student._id}</td>
                  <td>{student.fname} {student.lname}</td>
                  <td>{student.school || '-'}</td>
                  <td>{student.phonenumber || '-'}</td>
                  <td>
                    {student.scoresByCategory && student.scoresByCategory.length > 0 ? (
                      <ul className="sl-quiz-category-list">
                        {student.scoresByCategory.map((item, index) => (
                          <li key={index} className="sl-quiz-item">
                            <span className="sl-quiz-category-name">{item.categoryName}</span>
                            <div className="sl-quiz-scores">
                              <span className="sl-quiz-score sl-quiz-score-max">
                                Max: {item.maxScore?item.maxScore.toFixed(1):''}
                              </span>
                              <span className="sl-quiz-score sl-quiz-score-min">
                                Min: {item.minScore?item.minScore.toFixed(1):''}
                              </span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td>{formatSeconds(student.onlineTimeLast7Days)}</td>
                  <td>
                    <button
                      onClick={() => handleExportPDF(student._id, `${student.fname}_${student.lname}`)}
                      className="sl-btn sl-btn-pdf"
                    >
                      Tải PDF
                    </button>
                  </td>
                  <td>
                    <button
                      className="sl-btn sl-btn-kick"
                      onClick={() => kickStudent(student._id)}
                    >
                      Đuổi Học
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          !error && <p className="sl-no-students-message">{error ? '' : 'No students found for your institute.'}</p>
        )}
      </div>
    </div>
  );
};

export default StudentList;