import './studentquestion.css';
import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import axios from '../../../utils/axios';
import { MathJax } from 'better-react-mathjax';
import Loading from '../../loading/index'; // Giả sử bạn có một component Loading
import { Globe } from 'phosphor-react';
const StudentQuestion = () => {
  const { categoryId,category } = useParams();
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [loading, setLoading] = useState(true); // Thêm trạng thái loading
  const  [hideAnswer,setHideAnswer] = useState(true);
  const  [holdAnswer,setHoldAnswer] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const shuffle =  JSON.parse(queryParams.get('shuffle'));
  const shuffleArray = array => {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  };

  const handleClick = (e) => {
    // Nếu nhấn lần đầu, chờ 250ms xem có nhấn tiếp không
    if (e.detail===2) {

      handleHoldAnswer(); // Đây là double click
    } else {
 
        handleHideAnswer();

    }
  };
  const handleHoldAnswer = ()=>{
     setHoldAnswer(true);
     setHideAnswer(false);
  }
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          console.error('Token is missing');
          return;
        }

        const response = await axios.get(
          `/teacherquestions/my-questions/${categoryId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        setQuestions(shuffle?shuffleArray(response.data):response.data);
        setTimeout(()=>{
          setLoading(false);
        },1000)
      } catch (error) {
        console.error('Failed to fetch questions:', error.response?.data || error);
        setLoading(false); // Đặt trạng thái loading thành false nếu có lỗi
      }
    };

    fetchQuestions();
  }, [categoryId]);

  const handleAnswer = selectedOption => {
    const updatedSelectedOptions = [...selectedOptions];
    updatedSelectedOptions[currentQuestion] = selectedOption;
    setSelectedOptions(updatedSelectedOptions);

    const questionId = questions[currentQuestion]._id;
    const existingAnswerIndex = answers.findIndex(
      answer => answer.questionid === questionId
    );

    if (existingAnswerIndex !== -1) {
      const updatedAnswers = [...answers];
      updatedAnswers[existingAnswerIndex].selectedoption = selectedOption;
      setAnswers(updatedAnswers);
    } else {
      setAnswers([
        ...answers,
        { questionid: questionId, selectedoption: selectedOption },
      ]);
    }
  };
 const handleHideAnswer  =()=>{
  setHideAnswer(!hideAnswer);
  setHoldAnswer(false);
 }
  const handleNext = () => {
    if (currentQuestion + 1 < questions.length) {
      setCurrentQuestion(currentQuestion + 1);
      setHideAnswer(true);
    }
  };

  const handlePrev = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleFinish = async () => {
    try {
      const username = localStorage.getItem('username');
      const response = await axios.post('/teacherquestions/score', {
        username,
        answers,
        category: category,
        categoryId:categoryId
      });
      navigate('/studentscore', {
        state: {
          score: response.data.score,
          category: category,
          count: currentQuestion + 1,
          totalScore: response.data.totalScore,
          categoryId:categoryId,
          correctanswer: response.data.correctanswer,
          totalQuest:response.data.totalQuest
          
        },
      });
    } catch (error) {
      console.error('Failed to submit answers:', error);
    }
  };

  // Hiển thị màn hình loading khi dữ liệu chưa được tải
  if (loading) {
    return <Loading />; // Component Loading mà bạn có thể thiết kế riêng hoặc sử dụng thư viện
  }
  if (!questions.length) {
    return (
      <div className="loading-container">
        <p className="loading-message">Giáo viên đang cập nhật Bộ Đề này...</p>
      </div>
    );
  }
  return (
    <div className="student-question">
      <div className="student-question-container">
        {/* <h2>{category} Questions</h2> */}
        <div className="question-section">
          <div className='question-section-conatiner'>
          <div >
        
          <p>{currentQuestion + 1}/{questions.length}</p>{' '}
          <div className="question-section-question">
          <div className={`question-section-question-translate ${holdAnswer?'holdTransalate':hideAnswer?'':'selectedTransalate'}`} onClick={handleClick}>
          <Globe size={27} />
            </div>
            <MathJax>
              <div
                style={{ maxHeight: '300px', overflowY: 'auto' }}
                className="scrollable-container"
              >
                <div
                  className="Explanation-content"
                  dangerouslySetInnerHTML={{
                    __html:!hideAnswer || holdAnswer?questions[currentQuestion].question.replace(
                      /\n/g,
                      '<br/>'
                    ):questions[currentQuestion].question.replace(
                      /\n/g,
                      '<br/>'
                    ).replace(/\s*\(.*?\)/g, '')
                    .trim(),
                  }}
                />
              </div>
            </MathJax>
          </div>
          </div>
      
        
          <div className="options-section">
            {questions[currentQuestion].options.map((option, index) => {
              const isSelected = selectedOptions[currentQuestion] === option;
              const isDimmed =
                selectedOptions[currentQuestion] && !isSelected; // Điều kiện để mờ các option chưa được chọn
              return (
                <button
                  key={index}
                  onClick={() => handleAnswer(option)}
                  className={`option-button ${isSelected ? 'selected' : ''} ${
                    isDimmed ? 'dimmed' : ''
                  } option-button${index + 1}`}
                >
                  {option}
                </button>
              );
            })}
          </div>
          </div>
       
          <div className="navigation-section">
          <button
            onClick={handlePrev}
            disabled={currentQuestion === 0}
            className="nav-button"
          >
            &lt; Trở Về
          </button>
          <button
            onClick={handleNext}
            disabled={currentQuestion + 1 === questions.length}
            className="nav-button"
          >
            Tiếp &gt;
          </button>
          {currentQuestion + 1 === questions.length && (
            <button onClick={handleFinish} className="finish-button">
              Nộp Bài
            </button>
          )}
        </div>
        </div>
      
      </div>
    </div>
  );
};

export default StudentQuestion;
