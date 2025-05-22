import './studentscore.css';
import axios from '../../../utils/axios';
import { useLocation, useNavigate } from 'react-router-dom';

const StudentScore = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { score, category, count,totalScore,categoryId,correctanswer ,totalQuest} = location.state || {};
  const username = localStorage.getItem('username');
  const studentId = localStorage.getItem('id');
  const instituteCode = localStorage.getItem('code');
  const scorepost = async() => {
   await axios.post('/score/add', {
      name: username,
      score,
      maxscore: totalScore,
      correctanswer,
      totalQuest,
      category,
      studentId,
      instituteCode,
      categoryId
    });
  };

  const gohome = () => {
    scorepost();
    navigate('/studentdashboard');
  };
  const goAnswer = () => {
    scorepost();
    navigate(`/studentanswer/${categoryId}`);
  };
  const goBack = () => {
    scorepost();
    navigate(-1);
  };
  return (
    <div className="scorePage-body">
      <div className="scorePage-container">
        <h1 className='gradient-text'>Chúc Mừng Bạn Đã Hoàn Thành Bài Thi!</h1>
        <div className="scorePage-details">
          {/* <p>
            <strong>Category:</strong> {category}
          </p>
          <p>
            <strong>Username:</strong> {username}
          </p>
          <p>
            <strong>Score:</strong> {score}/{totalScore}
          </p>
          <p>
            <strong>Total Question:</strong> {totalQuest}
          </p>
          <p>
            <strong>Total Correct: </strong> {correctanswer}
          </p> */}
          <div className="circle-score">
  <div className="text">
    <div className="label">Điểm</div>
    <div className="score">{score}/{totalScore}</div>
  </div>
      
</div>
<div>
  <div className="result-row">
  <span className="dot green"></span>
  <span><b>({correctanswer})</b> Đúng</span>
</div>

<div className="result-row">
  <span className="dot red"></span>
  <span><b>({totalQuest-correctanswer})</b> Sai</span>
</div>

</div>
        </div>
        <div className="scorePage-buttons-container">
        <div className="scorePage-buttons">
          <button onClick={gohome}>Về Tường Nhà</button>
        </div>
        <div className="scorePage-buttons-answer">
          <button onClick={goAnswer}>Xem Đáp Án</button>
        </div>
        <div className="scorePage-buttons-answer">
          <button onClick={goBack}>Làm Lại</button>
        </div>
        </div>
      
      </div>
    </div>
  );
};

export default StudentScore;
