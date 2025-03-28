import './studentquestion.css';
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from '../../../utils/axios';
import { MathJax } from 'better-react-mathjax';

const StudentQuestion = () => {
  const { category } = useParams();
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const navigate = useNavigate();

  const shuffleArray = array => {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  };

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const token = localStorage.getItem('token');
        // const instituteCode = localStorage.getItem('code');
    if (!token) {
          console.error('Token is missing');
          return;
        }
    

        const response = await axios.get(
          `/teacherquestions/my-questions/${category}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        setQuestions(shuffleArray(response.data));
      } catch (error) {
        console.error(
          'Failed to fetch questions:',
          error.response?.data || error
        );
      }
    };

    fetchQuestions();
  }, [category]);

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

  const handleNext = () => {
    if (currentQuestion + 1 < questions.length) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleFinish = async () => {
    try {
      console.log(answers);
      const username = localStorage.getItem('username');
      const response = await axios.post('/teacherquestions/score', {
        username,
        answers,
        category: category,
      });
      navigate('/studentscore', {
        state: {
          score: response.data.score,
          category: category,
          count: currentQuestion + 1,
          totalScore:response.data.totalScore
        },
      });
    } catch (error) {
      console.error('Failed to submit answers:', error);
    }
  };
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
        <h2>{category} Questions</h2>
        <div className="question-section">
 
         
              <p>Câu {currentQuestion + 1}:</p>{' '}
               <div className="question-section-question">
               {/* <h4>Giải thích:</h4> */}
            
               <MathJax>
               <div style={{ maxHeight: '20vh', overflowY: 'auto' }} className="scrollable-container">
        <div  className='Explanation-content' dangerouslySetInnerHTML={{ __html: questions[currentQuestion].question.replace(/\n/g, '<br/>') }} />
              </div>
     
            
               </MathJax>
             </div>
       
     
          <div className="options-section">
          {questions[currentQuestion].options.map((option, index) => {
  const isSelected = selectedOptions[currentQuestion] === option;
  const isDimmed = selectedOptions[currentQuestion] && !isSelected; // Điều kiện để mờ các option chưa được chọn
  return (
    <button
      key={index}
      onClick={() => handleAnswer(option)}
      className={`option-button ${isSelected ? 'selected' : ''} ${isDimmed ? 'dimmed' : ''} option-button${index + 1}`}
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
  );
};

export default StudentQuestion;
