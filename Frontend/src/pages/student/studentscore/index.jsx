import './studentscore.css';
import axios from '../../../utils/axios';
import { useLocation, useNavigate } from 'react-router-dom';

const StudentScore = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { score, category, count,totalScore } = location.state || {};
  const username = localStorage.getItem('username');
  const studentId = localStorage.getItem('id');
  const instituteCode = localStorage.getItem('code');

  const scorepost = () => {
    axios.post('/score/add', {
      name: username,
      score,
      maxscore: count,
      category,
      studentId,
      instituteCode,
    });
  };

  const gohome = () => {
    scorepost();
    navigate('/studentdashboard');
  };
  const goAnswer = () => {
    scorepost();
    navigate(`/studentanswer/${category}`);
  };
  return (
    <div className="scorePage-body">
      <div className="scorePage-container">
        <h1>Quiz Completed!</h1>
        <div className="scorePage-details">
          <p>
            <strong>Category:</strong> {category}
          </p>
          <p>
            <strong>Username:</strong> {username}
          </p>
          <p>
            <strong>Score:</strong> {score}/{totalScore}
          </p>
          <p>
            <strong>Total Question:</strong> {count}
          </p>
        </div>
        <div className="scorePage-buttons-container">
        <div className="scorePage-buttons">
          <button onClick={gohome}>Về Tường Nhà</button>
        </div>
        <div className="scorePage-buttons-answer">
          <button onClick={goAnswer}>Xem Đáp Án</button>
        </div>
        </div>
      
      </div>
    </div>
  );
};

export default StudentScore;
