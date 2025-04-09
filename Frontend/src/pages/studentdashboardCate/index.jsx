import React, { useState } from 'react';
import './ParticipantPage.css';  // Tạo một file CSS riêng cho bảng
import { CircularProgressbar } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
const ParticipantPage = () => {
  const [participants] = useState([
    { name: 'Trần Linh', correct: 41, total: 41, score: 49100, attempts: 7 },
    { name: 'Bón lù', correct: 40, total: 41, score: 42740, attempts: 6, incorrect: 1 },
    { name: 'Phương Phương', correct: 40, total: 41, score: 42470, attempts: 5, incorrect: 1 },
    { name: 'Nguyễn Anh', correct: 38, total: 41, score: 41675, attempts: 5, incorrect: 3 },
    { name: 'Hải', correct: 37, total: 41, score: 37150, attempts: 4, incorrect: 4 },
    { name: 'Phương 1', correct: 34, total: 41, score: 36435, attempts: 7, incorrect: 7 },
  ]);

  return (
    <div className="participant-page">
      <h1 className="title">Participants</h1>
      <table className="participant-table">
        <thead>
          <tr>
            <th>Name</th>
            <th className='Accuracy-title'>Accuracy</th>
            <th>Points</th>
            <th>Score</th>
            <th>Attempts</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {participants.map((participant, index) => {
            const accuracy = ((participant.correct / participant.total) * 100).toFixed(2);
            return (
              <tr key={index}>
                <td>{participant.name}</td>
                <td className='td-progress-bar'>
                  <div className="progress-bar-container">
                    <div
                      className="progress-bar"
                      style={{ width: `${accuracy}%` }}
                    ></div>
                  </div>
                  <div style={{ width: 100, height: 100 }} className='CircularProgressbarContainer'>
                  <CircularProgressbar value={60} text={`${60}%`} />;
</div>
             
                  {/* {accuracy}%  */}
                </td>
                <td>{participant.correct}/{participant.total}</td>
                <td>{participant.score}</td>
                <td>{participant.attempts} attempts</td>
                <td>
                  <button className="evaluate-button">Evaluate</button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default ParticipantPage;
