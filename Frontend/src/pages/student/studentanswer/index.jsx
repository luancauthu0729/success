import './studentanswer.css';
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from '../../../utils/axios';
import  { MathJax } from 'better-react-mathjax'

function formatExplanationForHtml(explanationString) {
  if (typeof explanationString !== 'string') {
    console.warn("Hàm formatExplanationForHtml mong đợi một chuỗi.");
    return explanationString;
  }
  return explanationString.replace(/(\/n)|(\|+)|(\n)/g, (match, literalSlashN, multipleSlashes, actualNewline) => {
    if (literalSlashN) return '<br/>';
    if (multipleSlashes) return '<br/>'.repeat(multipleSlashes.length);
    if (actualNewline) return '<br/>';
    return match;
  });
}
const StudentAnswer = () => {
  const { categoryId } = useParams();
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

        if (!token) {
          console.error('Token  is missing');
          return;
        }

        const response = await axios.get(
          `/teacherquestions/studentquestions/${categoryId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        setQuestions(shuffleArray(response.data.questions));
      } catch (error) {
        console.error(
          'Failed to fetch questions:',
          error.response?.data || error
        );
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

  const handleNext = () => {
    if (currentQuestion + 1 < questions.length) {
      setCurrentQuestion(currentQuestion + 1);
    }else{
      navigate('/studentdashboard')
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
      });
      navigate('/studentscore', {
        state: {
          score: response.data.score,
          category: category,
          count: currentQuestion + 1,
        },
      });
    } catch (error) {
      console.error('Failed to submit answers:', error);
    }
  };
  if (!questions.length) {
    return (
      <div className="loading-container">
        <p className="loading-message">Giáo viên đang cập nhật đáp án...</p>
      </div>
    );
  }
  

  return (
    <div className="student-answer">
      <div className="student-answer-container">
        {/* <h2>{category} Đáp Án</h2> */}
        <div className="answer-section">
          {/* <p> */}
       
            {/* {questions[currentQuestion].question} */}

          {/* </p> */}
          <div>
          <p>{currentQuestion + 1}/{questions.length}</p>{' '}
          <div className="answer-section-question">
          {/* <h4>Giải thích:</h4> */}
          
          <MathJax>
          <div style={{ maxHeight: '20vh', overflowY: 'auto' }} className="scrollable-container">
   <div  className='Explanation-content' dangerouslySetInnerHTML={{ __html: formatExplanationForHtml(questions[currentQuestion].question) }} />
         </div>

       
          </MathJax>
          
        </div>
          </div>
        
    {questions[currentQuestion].type==0?(<div className="options-section">
        {questions[currentQuestion].options.map((option, index) => {
          const correct = option==questions[currentQuestion].correctanswer
          return (
            <button
            key={index}
            className={`option-button ${correct ? 'correctanswer' : ''} option-button${index + 1}`}
          >
                <div
                  dangerouslySetInnerHTML={{
                    __html:option,
                  }}
                />
            {correct && <span className="checkmark">&#10004;</span>} {/* Dấu tick xanh */}
          </button>
          );
        })}
      </div> ):(<div className="options-section">
            <button
            className={`option-button } option-button${1}`}
          >
            {questions[currentQuestion].explanation}
            { <span className="checkmark">&#10004;</span>} {/* Dấu tick xanh */}
          </button>
    
      </div>)}
    

      {/* Hiển thị giải thích chi tiết nếu có lựa chọn */}
      
        <div className="explanation">
          {/* <h4>Giải thích:</h4> */}
          <MathJax>
          <div style={{ maxHeight:'200px' ,overflowY: 'auto' }} className='scrollable-container'>
   <div  className='Explanation-content' dangerouslySetInnerHTML={{ __html: formatExplanationForHtml(questions[currentQuestion].explanation) }} />
</div>
        
       
          </MathJax>
        </div>
      
 
        </div>
        <div className="navigation-section-answers">
          <button
            onClick={handlePrev}
            disabled={currentQuestion === 0}
            className="nav-button"
          >
            &lt; Trở Về
          </button>
          <button
            onClick={handleNext}
            // disabled={currentQuestion + 1 === questions.length}
            className="nav-button"
          >
           {currentQuestion + 1 === questions.length?`Hết`:`Tiếp >`}
          </button>
          {/* {currentQuestion + 1 === questions.length && (
            <button onClick={handleFinish} className="finish-button">
              Nộp Bài
            </button>
          )} */}
        </div>
      </div>
    </div>
  );
};

export default StudentAnswer;
