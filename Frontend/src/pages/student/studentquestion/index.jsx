import './studentquestion.css';
import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import axios from '../../../utils/axios';
import { MathJax } from 'better-react-mathjax';
import Loading from '../../loading/index'; // Giả sử bạn có một component Loading
import { Globe, Question ,BookOpen} from 'phosphor-react';
import { Button, Modal, Pagination } from 'react-bootstrap';
import { Howl } from 'howler';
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
const StudentQuestion = () => {
  const { categoryId,category } = useParams();
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [loading, setLoading] = useState(true); // Thêm trạng thái loading
  const  [hideAnswer,setHideAnswer] = useState(true);
  const  [holdAnswer,setHoldAnswer] = useState(false);
   const isAlertingRef = useRef(false); 
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search); // Thêm state để kiểm tra hiển thị modal
 const [showModal, setShowModal] = useState(false);
  const [showModalPagi, setShowModalPagi] = useState(false);
  const [showModalCon, setShowModalCon] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [isCorrect, setIsCorrect] = useState(true);
  const shuffle =  JSON.parse(queryParams.get('shuffle'));
  const feedback =  JSON.parse(queryParams.get('feedback'));
  const [valueInput, setValueInput] = useState('');
    const soundHover = new Howl({
        src: [
          '/hover.mp3'  // Đảm bảo đường dẫn đúng tới thư mục public
        ],
        volume: 0.5, // Điều chỉnh âm lượng nếu cần
      });
    const soundCorrect = new Howl({
        src: [
          '/correct.mp3'  // Đảm bảo đường dẫn đúng tới thư mục public
        ],
        volume: 0.5, // Điều chỉnh âm lượng nếu cần
      });
          const soundInCorrect = new Howl({
        src: [
         // Đảm bảo đường dẫn đúng tới thư mục public
           '/incorrect.mp3',
        ],
        volume: 1, // Điều chỉnh âm lượng nếu cần
      });
  const shuffleArray = array => {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  };
  
  const handleSelect = (index) => {
    setCurrentQuestion(index);
  };
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault(); // ngăn trình duyệt reload

      console.log(valueInput);
      handleAnswer(valueInput)
    }
  };
  const handleClick = (e) => {
    // Nếu nhấn lần đầu, chờ 250ms xem có nhấn tiếp không
    if (e.detail===2) {

      handleHoldAnswer(); // Đây là double click
    } else {
 
        handleHideAnswer();

    }
  };
  const handleClickCon = (e) => {
    setShowModalCon(!showModalCon);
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
          `/teacherquestions/studentquestions/${categoryId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        setQuestions(shuffle?shuffleArray(response.data.questions):response.data.questions);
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
   if(feedback){
    const correctAnswer = questions[currentQuestion].correctanswer;
    console.log(selectedOption)
    console.log(questions[currentQuestion])
   const isCorrect = correctAnswer
  .toLowerCase()
  .replace(/[^\w\sÀ-ỹ/]/gi, '')       // Bỏ dấu câu nhưng giữ chữ cái và dấu tiếng Việt, giữ dấu |
  .replace(/\s+/g, '')               // Bỏ khoảng trắng
  .split('/')
  .includes(
    selectedOption
      .replace(/<\/?(b|strong|i|em|u)>/gi, '')       // Xóa các thẻ HTML
      .replace(/[^\w\sÀ-ỹ]/gi, '')                   // Xóa dấu câu
      .replace(/\s+/g, '')                           // Xóa khoảng trắng
      .toLowerCase()
  );
    console.log(correctAnswer.toLowerCase().replace(/\s+/g, '').split('|'))
    console.log(selectedOption.replace(/<\/?(b|strong)>/gi, '')  // Xóa thẻ in đậm
    .replace(/<\/?(i|em)>/gi, '')  
    .replace(/<\/?u>/gi, '').replace(' ','').toLowerCase())
    setIsCorrect(isCorrect)
    setModalMessage(questions[currentQuestion].explanation);
    setShowModal(true);
    if(isCorrect){
       soundCorrect.play();
    }else{
      soundInCorrect.play();
    }
   }

    // Mở modal khi có đáp án
  
      // Sau 2 giây, đóng modal tự động
      // setTimeout(() => {
      //   setShowModal(false);
      // }, 2000);
    }
        

     
  };
 const handleHideAnswer  =()=>{
  setHideAnswer(!hideAnswer);
  setHoldAnswer(false);
 }
  const handleNext = () => {
    if (currentQuestion + 1 < questions.length) {
      setCurrentQuestion(currentQuestion + 1);
      if(questions[currentQuestion].type==1){
        handleAnswer(valueInput);
      }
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
      if(questions[currentQuestion].type==1){
        handleAnswer(valueInput);
      }
      const username = localStorage.getItem('username');
      const response = await axios.post('/teacherquestions/score', {
        username,
        answers,
        category: category,
        categoryId:categoryId,
        questions
      },     {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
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
  const modalStyle = {
    backgroundColor: '#320d3d',  // Màu nền Modal
    color: '#f1f1f1',
    border: 'none',  // Màu chữ trong Modal
    boxShadow: 'rgba(0, 0, 0, 0.17) 0px -23px 25px 0px inset, rgba(0, 0, 0, 0.15) 0px -36px 30px 0px inset, rgba(0, 0, 0, 0.1) 0px -79px 40px 0px inset, rgba(0, 0, 0, 0.06) 0px 2px 1px, rgba(0, 0, 0, 0.09) 0px 4px 2px, rgba(0, 0, 0, 0.09) 0px 8px 4px, rgba(0, 0, 0, 0.09) 0px 16px 8px, rgba(0, 0, 0, 0.09) 0px 32px 16px' 
  };
  return (
    <div className="student-question">
      <div className="student-question-container">
        {/* <h2>{category} Questions</h2> */}
        <div className="question-section">
          <div className={`question-section-conatiner ${questions[currentQuestion].type==1?'inputvalue':''}`}>
          <div >
        
          <p onClick={()=>{setShowModalPagi(true)}}>{currentQuestion + 1}/{questions.length}</p>{' '}
          <div className="question-section-question">
          <div className={`question-section-question-translate ${holdAnswer?'holdTransalate':hideAnswer?'':'selectedTransalate'}`} onClick={handleClick}>
          <Globe size={27} />
            </div>
            {questions[currentQuestion].typeGroup==1||questions[currentQuestion].typeGroup==2||questions[currentQuestion].typeGroup==3?(      <div className={`question-section-question-comprehension`} onClick={handleClickCon}>
      <BookOpen size={27} />
            </div>):''} 
      
            <MathJax>
              <div
                style={{ maxHeight: '300px', overflowY: 'auto' }}
                className="scrollable-container"
              >
                <div
                  className="Explanation-content"
                  dangerouslySetInnerHTML={{
                    __html:(!hideAnswer || holdAnswer?formatExplanationForHtml(questions[currentQuestion].question)+`${questions[currentQuestion].image?`<br/> <img src="${ import.meta.env.VITE_API_BASE_URL_IMAGE+questions[currentQuestion].image}" alt="uploaded image"   style="width: 30%;  display: block; margin: 0 auto;"  />`:``}`:formatExplanationForHtml(questions[currentQuestion].question).replace(/\s*\(.*?\)/g, '')
                    .trim())+`${questions[currentQuestion].image?`<br/> <img src="${ import.meta.env.VITE_API_BASE_URL_IMAGE+questions[currentQuestion].image}" alt="uploaded image"   style="width: 30%;  display: block; margin: 0 auto;"  />`:``}`
                  }}
                />
              </div>
            </MathJax>
          </div>
          </div>
      
        {questions[currentQuestion].type==0?(  <div className="options-section">
            {questions[currentQuestion].options.map((option, index) => {
              const isSelected = selectedOptions[currentQuestion] === option;
              const isDimmed =
                selectedOptions[currentQuestion] && !isSelected; // Điều kiện để mờ các option chưa được chọn
              return (
                option?
                <button
                onMouseEnter={()=>{
                  soundHover.play()
                }}
                  key={index}
                  onClick={() => handleAnswer(option)}
                  className={`option-button ${isSelected ? 'selected' : ''} ${
                    isDimmed ? 'dimmed' : ''
                  } option-button${index + 1}`}
                >
                     <div
                  dangerouslySetInnerHTML={{
                    __html:option,
                  }}
                />
                </button>:''
              );
            })}
          </div>):(<div className="options-section options-section-inputvalue">
                 <input onKeyDown={handleKeyDown} onChange={(e)=>setValueInput(e.target.value)} placeholder='Điền đáp án...'></input>
          </div>)}
        
          </div>
       
          <div className="navigation-section">
          {feedback?'':<>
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
            <button onClick={handleFinish} className="finish-button" >
              Nộp Bài
            </button>
          )}
          </>}
        
    
        </div>
        </div>
        <Modal show={showModal} onHide={() => setShowModal(false)} centered  backdrop="static"   contentClassName='modalcontent' dialogClassName="modaldialog"  keyboard={false}>
        <Modal.Header>
          <Modal.Title style={isCorrect?{'color':'green'}:{'color':'red'}}>{isCorrect?'Đúng!':'Sai!'}</Modal.Title>
        </Modal.Header >
        <Modal.Body>
              <MathJax>
              <div
                style={{ maxHeight: '300px', overflowY: 'auto' }}
                className="scrollable-container-feedback"
              >
                <div
                  className="Explanation-feedback"
                  dangerouslySetInnerHTML={{
                    __html:formatExplanationForHtml(modalMessage)
                  }}
                />
              </div>
            </MathJax>
          {/* <p>{modalMessage}</p> */}
        </Modal.Body>
        <Modal.Footer >
          <Button variant="secondary"  disabled={currentQuestion + 1 === questions.length} onClick={() => {setShowModal(false) ;handleNext()
           }}>
            Tiếp
          </Button>
          {currentQuestion + 1 === questions.length && (
            <Button onClick={handleFinish} className="finish-button">
              Nộp Bài
            </Button>
          )}
        </Modal.Footer>
      </Modal>
    {questions[currentQuestion].typeGroup==1||questions[currentQuestion].typeGroup==2||questions[currentQuestion].typeGroup==3?( <Modal show={showModalCon} onHide={() => setShowModalCon(false)}    contentClassName='modalcontent2' dialogClassName="modaldialog">
        <Modal.Header>
          <Modal.Title style={isCorrect?{'color':'green'}:{'color':'red'}}>Đọc đoạn văn</Modal.Title>
        </Modal.Header >
        <Modal.Body>
              <MathJax>
              <div
                style={{ maxHeight: '300px', overflowY: 'auto' }}
                className="scrollable-container-feedback"
              >
                <div
                  className="Explanation-feedback"
                  dangerouslySetInnerHTML={{
                    __html:questions[currentQuestion].comprehension.replace(
                      /\n/g,
                      '<br/>'
                    ),
                  }}
                />
              </div>
            </MathJax>
          {/* <p>{modalMessage}</p> */}
        </Modal.Body>
        <Modal.Footer >
          {/* <Button variant="secondary"  disabled={currentQuestion + 1 === questions.length} onClick={() => {setShowModal(false) ;handleNext()
           }}>
            Tiếp
          </Button>
          {currentQuestion + 1 === questions.length && (
            <Button onClick={handleFinish} className="finish-button">
              Nộp Bài
            </Button>
          )} */}
        </Modal.Footer>
      </Modal>):''} 

      <Modal show={showModalPagi} onHide={() => setShowModalPagi(false)} centered    contentClassName='modalcontent' dialogClassName="modaldialog">
        <Modal.Header>
          {/* <Modal.Title style={isCorrect?{'color':'green'}:{'color':'red'}}>{isCorrect?'Đúng!':'Sai!'}</Modal.Title> */}
        </Modal.Header >
        <Modal.Body>
          <div  className="d-flex flex-wrap justify-content-center mt-3 gap-2"
        style={{ maxWidth: '100%' }}>
    <Pagination className="mt-3 justify-content-center"  style={{ display: 'contents'  }} >
      {questions.map((_, index) => {
    const answered = selectedOptions[index]; // Kiểm tra đã chọn đáp án chưa
    return (
      <Pagination.Item

         className={answered ? 'pagination-item-answered' : ''}      key={index}
        active={index === currentQuestion}
        onClick={() => handleSelect(index)}
        style={answered ? { backgroundColor: 'red', color: 'white' } : {}}
      >
        {index + 1}
      </Pagination.Item>
    );
  })}
      </Pagination>
          </div>
       
        </Modal.Body>
        {/* <Modal.Footer >
          <Button variant="secondary"  disabled={currentQuestion + 1 === questions.length} onClick={() => {setShowModal(false) ;handleNext()
           }}>
            Tiếp
          </Button>
          {currentQuestion + 1 === questions.length && (
            <Button onClick={handleFinish} className="finish-button">
              Nộp Bài
            </Button>
          )}
        </Modal.Footer> */}
      </Modal>
      </div>
    </div>
  );
};

export default StudentQuestion;
