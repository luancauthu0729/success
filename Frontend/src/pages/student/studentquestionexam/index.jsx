import './studentquestion.css';
import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import axios from '../../../utils/axios';
import { MathJax } from 'better-react-mathjax';
import Loading from '../../loading/index';
import { Globe, BookOpen, ListDashes } from 'phosphor-react';
import { Button, Modal, Pagination } from 'react-bootstrap';
import { Howl } from 'howler';
import ProgressBar from 'react-bootstrap/ProgressBar';

const StudentExam = () => {
  const { categoryId, category } = useParams();
  const [timeLeft, setTimeLeft] = useState(0);
  const [durationInSeconds, setDurationInSeconds] = useState(0);
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notAgain, setNotAgain] = useState(false);
  const navigate = useNavigate();
  const [showModalPagi, setShowModalPagi] = useState(false);
  const [valueInput, setValueInput] = useState('');

  // State và Ref cho câu hỏi sắp xếp và vẽ đường nối
  const [orderedBItems, setOrderedBItems] = useState([]);
  const [lines, setLines] = useState([]);
  const dragItem = useRef(null);
  const dragOverItem = useRef(null);
  const containerRef = useRef(null);
  const itemARefs = useRef([]);
  const itemBRefs = useRef([]);

  const shuffleArray = (array) => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`/teacherquestions/studentexams/${categoryId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const shuffle = false;
        setDurationInSeconds(response.data.durationInSeconds);
        setNotAgain(response.data.status === 409);
        setQuestions(shuffle ? shuffleArray(response.data.questions) : response.data.questions);
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch questions:', error);
        setLoading(false);
      }
    };
    fetchQuestions();
  }, [categoryId]);

  useEffect(() => {
    if (loading || !questions.length || !durationInSeconds) return;
    const timerKey = `examStart_${categoryId}`;
    let startTime = localStorage.getItem(timerKey);
    if (!startTime) {
      startTime = Date.now().toString();
      localStorage.setItem(timerKey, startTime);
    }
    const elapsed = Math.floor((Date.now() - parseInt(startTime, 10)) / 1000);
    const initialTimeLeft = Math.max(0, durationInSeconds - elapsed);
    setTimeLeft(initialTimeLeft);
    if (initialTimeLeft <= 0) {
      handleFinish();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleFinish();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [loading, questions, durationInSeconds]);

  // Effect để khởi tạo và cập nhật thứ tự câu trả lời
  useEffect(() => {
    const currentQ = questions[currentQuestion];
    if (!currentQ || currentQ.type !== 3) {
      setOrderedBItems([]);
      return;
    }
    
    const bItemsWithIndex = currentQ.matchingItemsB.map((text, originalIndex) => ({ text, originalIndex }));
    const currentAnswer = selectedOptions[currentQuestion] || '';
    let initialBOrder = [];

    if (currentAnswer) {
      const answerMap = new Map();
      currentAnswer.split(',').forEach(pair => {
        const [a, b] = pair.split('-');
        if(a && b) answerMap.set(parseInt(a, 10) - 1, b.charCodeAt(0) - 97);
      });

      const sortedItems = new Array(currentQ.matchingItemsA.length).fill(null);
      const usedBIndices = new Set();
      for (let i = 0; i < currentQ.matchingItemsA.length; i++) {
        if (answerMap.has(i)) {
          const bIndex = answerMap.get(i);
          if (bItemsWithIndex[bIndex]) {
            sortedItems[i] = bItemsWithIndex[bIndex];
            usedBIndices.add(bIndex);
          }
        }
      }
      const unusedBItems = bItemsWithIndex.filter(item => !usedBIndices.has(item.originalIndex));
      initialBOrder = sortedItems.map(item => (item === null ? unusedBItems.shift() : item)).filter(Boolean);
    } else {
      initialBOrder = shuffleArray(bItemsWithIndex);
    }
    setOrderedBItems(initialBOrder);
  }, [currentQuestion, questions, selectedOptions]);
  
  // Effect để vẽ đường nối
  useEffect(() => {
      if (questions[currentQuestion]?.type !== 3 || !containerRef.current) {
          setLines([]);
          return;
      }

      const calculateLines = () => {
          const containerRect = containerRef.current.getBoundingClientRect();
          const newLines = orderedBItems.map((_, index) => {
              const elA = itemARefs.current[index];
              const elB = itemBRefs.current[index];

              if (!elA || !elB) return null;

              const rectA = elA.getBoundingClientRect();
              const rectB = elB.getBoundingClientRect();

              const x1 = rectA.right - containerRect.left;
              const y1 = rectA.top + rectA.height / 2 - containerRect.top;
              const x2 = rectB.left - containerRect.left;
              const y2 = rectB.top + rectB.height / 2 - containerRect.top;
              
              const controlOffset = Math.abs(x2 - x1) * 0.5;
              const path = `M ${x1} ${y1} C ${x1 + controlOffset} ${y1}, ${x2 - controlOffset} ${y2}, ${x2} ${y2}`;

              return { id: `line-${index}`, path };
          }).filter(Boolean);
          setLines(newLines);
      };
      
      const animationFrameId = requestAnimationFrame(calculateLines);
      window.addEventListener('resize', calculateLines);
      
      return () => {
          window.removeEventListener('resize', calculateLines);
          cancelAnimationFrame(animationFrameId);
      };
  }, [orderedBItems, currentQuestion, questions]);

  const handleAnswer = (answerForCurrentQuestion) => {
    const updatedSelectedOptions = [...selectedOptions];
    updatedSelectedOptions[currentQuestion] = answerForCurrentQuestion;
    setSelectedOptions(updatedSelectedOptions);
  };

  const handleDragStart = (e, index) => {
    dragItem.current = index;
    e.currentTarget.classList.add('dragging');
  };

  const handleDragEnter = (e, index) => {
    if (dragItem.current === null || dragItem.current === index) return;
    dragOverItem.current = index;
    const list = [...orderedBItems];
    const draggedItemContent = list[dragItem.current];
    list.splice(dragItem.current, 1);
    list.splice(dragOverItem.current, 0, draggedItemContent);
    dragItem.current = dragOverItem.current;
    setOrderedBItems(list);
  };

  const handleDragEnd = (e) => {
    e.currentTarget.classList.remove('dragging');
    const answerString = orderedBItems
      .map((bItem, aIndex) => `${aIndex + 1}-${String.fromCharCode(97 + bItem.originalIndex)}`)
      .sort()
      .join(',');
    handleAnswer(answerString);
    dragItem.current = null;
    dragOverItem.current = null;
  };

  const handleNext = () => currentQuestion + 1 < questions.length && setCurrentQuestion(currentQuestion + 1);
  const handlePrev = () => currentQuestion > 0 && setCurrentQuestion(currentQuestion - 1);
  const handleFinish = async () => {
    localStorage.removeItem(`examStart_${categoryId}`);
    try {
      const username = localStorage.getItem('username');
      const allQuestionsWithAnswers = questions.map((q, index) => ({
        questionid: q._id,
        selectedoption: selectedOptions[index] || '',
      }));

      const response = await axios.post('/teacherquestions/score', {
        username,
        answers: allQuestionsWithAnswers,
        category,
        categoryId,
        questions,
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      navigate('/studentscore', { state: { ...response.data } });
    } catch (error) {
      console.error('Failed to submit answers:', error);
    }
  };

  if (loading) return <Loading />;
  if (notAgain) return <div className="loading-container"><p className="loading-message">Bạn đã hoàn thành bài kiểm tra này rồi...</p></div>;
  if (!questions.length) return <div className="loading-container"><p className="loading-message">Giáo viên đang cập nhật Bộ Đề này...</p></div>;

  const currentQ = questions[currentQuestion];

  return (
    <div className="student-exam">
      <div className="timer">⏰ {Math.floor(timeLeft / 60).toString().padStart(2, '0')}:{(timeLeft % 60).toString().padStart(2, '0')}</div>
      <div className="student-exam-container">
        <div className='header-container'>
          <div className='headerCount'>
            <span>Câu hỏi</span>
            <p onClick={() => setShowModalPagi(true)}>{currentQuestion + 1}/{questions.length}</p>
          </div>
          <ProgressBar now={((currentQuestion + 1) * 100) / questions.length} variant="info" />
        </div>
        <div className="question-section">
          <div className="question-section-conatiner">
            <div>
              <div className="question-section-question">
                 <MathJax>
                  <div className="scrollable-container">
                    <div className="Explanation-content" dangerouslySetInnerHTML={{ __html: currentQ.question }} />
                    {currentQ.image && <img src={`${import.meta.env.VITE_API_BASE_URL_IMAGE}${currentQ.image}`} alt="question illustration" />}
                  </div>
                </MathJax>
              </div>
            </div>
            
            {currentQ.type === 0 && (
              <div className="options-section">
                {currentQ.options.map((option, index) => (
                  <button key={index} onClick={() => handleAnswer(option)} className={`option-button ${selectedOptions[currentQuestion] === option ? 'selected' : ''} option-button${index + 1}`}>
                    <div dangerouslySetInnerHTML={{ __html: option }} />
                  </button>
                ))}
              </div>
            )}
            {currentQ.type === 1 && (
              <div className="options-section options-section-inputvalue">
                <input
                  value={valueInput}
                  onChange={(e) => {
                    setValueInput(e.target.value);
                    handleAnswer(e.target.value);
                  }}
                  placeholder='Điền đáp án...'
                />
              </div>
            )}
            
            {currentQ.type === 3 && (
              <div className="matching-reorder-container" ref={containerRef}>
                <svg className="connector-svg">
                    {lines.map(line => (
                        <path key={line.id} d={line.path} className="connector-line" />
                    ))}
                </svg>
                <div className="matching-reorder-column">
                  <h4>Cột A</h4>
                  {currentQ.matchingItemsA.map((item, aIndex) => (
                    <div key={`A-${aIndex}`} className="reorder-item reorder-item-a" ref={el => itemARefs.current[aIndex] = el}>
                      <span className="item-number">{aIndex + 1}.</span>
                      <div className="item-content" dangerouslySetInnerHTML={{ __html: item }} />
                    </div>
                  ))}
                </div>
                <div className="matching-reorder-column">
                  <h4>Cột B (Kéo để sắp xếp)</h4>
                  {orderedBItems.map((itemB, bIndex) => (
                    <div
                      key={itemB.originalIndex}
                      className="reorder-item reorder-item-b"
                      draggable
                      onDragStart={(e) => handleDragStart(e, bIndex)}
                      onDragEnter={(e) => handleDragEnter(e, bIndex)}
                      onDragEnd={handleDragEnd}
                      onDragOver={(e) => e.preventDefault()}
                      ref={el => itemBRefs.current[bIndex] = el}
                    >
                      <ListDashes size={20} className="drag-handle" />
                      <div className="item-content" dangerouslySetInnerHTML={{ __html: itemB.text }} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="navigation-section">
            <button onClick={handlePrev} disabled={currentQuestion === 0} className="nav-button">&lt; Trở Về</button>
            <button onClick={handleNext} disabled={currentQuestion + 1 === questions.length} className="nav-button">Tiếp &gt;</button>
            {currentQuestion + 1 === questions.length && (
              <button onClick={handleFinish} className="finish-button">Nộp Bài</button>
            )}
          </div>
        </div>
        
        <Modal show={showModalPagi} onHide={() => setShowModalPagi(false)} centered contentClassName='modalcontent' dialogClassName="modaldialog">
            <Modal.Header closeButton><Modal.Title>Danh sách câu hỏi</Modal.Title></Modal.Header>
            <Modal.Body>
                <div className="d-flex flex-wrap justify-content-center mt-3 gap-2">
                    {questions.map((_, index) => (
                        <Button
                            key={index}
                            variant={selectedOptions[index] ? 'success' : 'outline-secondary'}
                            className={index === currentQuestion ? 'active' : ''}
                            onClick={() => {
                                setCurrentQuestion(index);
                                setShowModalPagi(false);
                            }}
                        >
                            {index + 1}
                        </Button>
                    ))}
                </div>
            </Modal.Body>
        </Modal>
      </div>
    </div>
  );
};

export default StudentExam;
