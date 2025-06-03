import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FlashcardArray } from "react-quizlet-flashcard";
import { Button, Spinner } from "react-bootstrap";
import { BsArrowLeft, BsVolumeUp } from 'react-icons/bs';
import axiosLocal from "../../utils/axios";
import axios from "axios";
import './css.css'; // Đảm bảo import CSS

// Hàm format không đổi, nhưng có thể đặt ra ngoài nếu dùng ở nhiều nơi khác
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

// Style cho Flashcard (có thể đặt trong file CSS hoặc ở đây)
const commonCardStyle = {
  borderRadius: "20px", // Bo tròn nhiều hơn
  boxShadow: "0 8px 30px rgba(0, 0, 0, 0.15)", // Bóng đổ mềm mại hơn
  display: "flex",
  flexDirection: 'column', // Để icon TTS có thể đặt ở dưới cùng
  justifyContent: "center",
  alignItems: "center",
  padding: "25px",
  position: 'relative', // Để định vị icon TTS
  boxSizing: 'border-box', // Đảm bảo padding không làm tăng kích thước
  minHeight: '350px', // Chiều cao tối thiểu cho thẻ
};

const frontCardStyle = {
  ...commonCardStyle,
  backgroundColor: "#FFFFFF", // Nền trắng tinh tế
  color: "#333",
  fontWeight: "bold",
  fontSize: "20px", // Tăng kích thước chữ câu hỏi
};

const backCardStyle = {
  ...commonCardStyle,
  backgroundColor: "#F0F8FF", // AliceBlue - một màu xanh nhạt nhẹ nhàng
  color: "#2A2A2A",
  fontWeight: "normal",
  fontSize: "18px", // Tăng kích thước chữ câu trả lời
  lineHeight: "1.6", // Giãn dòng cho dễ đọc
};


function StudentFlashCard() {
  const { categoryId } = useParams();
  const navigate = useNavigate();
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentCardIndex, setCurrentCardIndex] = useState(1); // Theo dõi thẻ hiện tại

  // !! QUAN TRỌNG: Chuyển API Key này ra biến môi trường !!
  // Ví dụ: const PEXELS_API_KEY = process.env.REACT_APP_PEXELS_API_KEY;
  const PEXELS_API_KEY = '9G8qY5TKqPY7euVsNmBMVnXN0ZUNtYRAGWKOAevtpI72tgur2Sj2xMTo'; // TẠM THỜI - CẦN THAY ĐỔI

  useEffect(() => {
    async function fetchCards() {
      const token = localStorage.getItem("token");
      try {
        const res = await axiosLocal.get(`/teacherquestions/studentquestions/${categoryId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = res.data.questions;

        const formattedCards = await Promise.all(
          data.map(async (item, index) => {
            const questionText = item.question.replace(/\s*\(.*?\)\s*/g, '').trim();
            const pexelsQueryTerm = (item.question.match(/\(([^)]+)\)/) || [])[1] || questionText;
            let imageUrl = null;

            if (PEXELS_API_KEY && pexelsQueryTerm) { // Chỉ gọi Pexels nếu có key và query term
              try {
                const pexelsRes = await axios.get('https://api.pexels.com/v1/search', {
                  params: { query: pexelsQueryTerm, per_page: 1 },
                  headers: { Authorization: PEXELS_API_KEY },
                });
                imageUrl = pexelsRes.data.photos?.[0]?.src?.large || null; // Lấy ảnh large cho chất lượng tốt hơn
              } catch (pexelsError) {
                console.warn("Lỗi khi gọi Pexels API:", pexelsError.response?.data || pexelsError.message);
                // Không chặn luồng, chỉ log lỗi và tiếp tục không có ảnh
              }
            }
            
            const questionHtml = `<div>${questionText}</div>`;

            return {
              id: index + 1,
           frontHTML: (
  <>
    <div
      style={{ textAlign: 'center', marginBottom: imageUrl ? '15px' : 'auto' }}
      dangerouslySetInnerHTML={{ __html: questionHtml }}
    />
    
    {imageUrl && (
      <img
        src={imageUrl}
        alt={`Hình minh họa cho: ${questionText.substring(0, 50)}...`}
        className="flashcard-image"
      />
    )}

    <div
      className="tts-icon-container"
      onClick={(e) => {
        e.stopPropagation();

        // Kiểm tra trình duyệt có hỗ trợ tính năng đọc văn bản không
        if ('speechSynthesis' in window) {
          // Hủy bất kỳ lời nói nào đang phát
          window.speechSynthesis.cancel();

          const utterance = new SpeechSynthesisUtterance(questionText);

          // Thiết lập ngôn ngữ đọc là tiếng Anh (có thể thay đổi nếu cần)
          utterance.lang = 'en-US';
          utterance.volume = 1.0;
          // Cố gắng chọn một giọng đọc tiếng Anh phù hợp
          const voices = window.speechSynthesis.getVoices();
          const englishVoice = voices.find(voice =>
            voice.lang === 'en-US' || voice.lang.startsWith('en')
          );
          if (englishVoice) {
            utterance.voice = englishVoice;
          }

          // Phát đọc văn bản
          window.speechSynthesis.speak(utterance);
        } else {
          // Thông báo nếu trình duyệt không hỗ trợ
          alert('Trình duyệt của bạn không hỗ trợ chức năng đọc văn bản.');
        }
      }}
      title="Nghe đọc câu hỏi"
      aria-label="Nghe đọc câu hỏi"
    >
      <BsVolumeUp />
    </div>
  </>
),
              backHTML: (
                <>
                  <div style={{width: '100%', textAlign: 'center'}} dangerouslySetInnerHTML={{ __html: formatExplanationForHtml(item.explanation) }} />
                  {/* <div
                     className="tts-icon-container"
                     onClick={(e) => {
                       e.stopPropagation();
                       const utterance = new SpeechSynthesisUtterance(item.explanation);
                       // utterance.pitch = 1; // Thử bỏ hoặc đặt pitch = 1
                       speechSynthesis.speak(utterance);
                     }}
                     title="Nghe đọc giải thích"
                     aria-label="Nghe đọc giải thích"
                   >
                     <BsVolumeUp />
                   </div> */}
                </>
              ),
            };
          })
        );
        setCards(formattedCards);
      } catch (err) {
        console.error("Lỗi khi tải dữ liệu flashcard:", err);
        // TODO: Hiển thị thông báo lỗi cho người dùng thân thiện hơn
      } finally {
        setLoading(false);
      }
    }

    if (categoryId) { // Chỉ fetch khi có categoryId
        fetchCards();
    } else {
        setLoading(false); // Không có categoryId thì không load gì cả
        // Có thể navigate về trang trước hoặc hiển thị thông báo
        console.warn("Không có categoryId để tải flashcards.");
    }

  }, [categoryId, PEXELS_API_KEY]); // Thêm PEXELS_API_KEY vào dependency array nếu nó là biến state/prop

  if (loading) {
    return (
      <div className="loading-container">
        <Spinner animation="border" variant="light" style={{width: '3rem', height: '3rem'}} />
        <p style={{marginTop: '1rem', fontSize: '1.2rem'}}>Đang tải flashcards...</p>
      </div>
    );
  }

  if (!cards.length && !loading) {
    return (
        <div className="studentflashcard-container" style={{flexDirection: 'column'}}>
             <Button
                variant="outline-light"
                className="custom-back-btn button-nav"
                onClick={() => navigate(-1)}
            >
                <BsArrowLeft /> {/* Style cho icon đã được thêm vào CSS */}
                QUAY LẠI
            </Button>
            <h3 style={{color: 'white', textAlign: 'center'}}>Không tìm thấy flashcard nào cho chủ đề này.</h3>
        </div>
    )
  }

  return (
    <div className="studentflashcard-container">
      <Button
        variant="outline-light"
        className="custom-back-btn button-nav"
        onClick={() => navigate(-1)}
      >
        <BsArrowLeft /> {/* Style cho icon đã được thêm vào CSS */}
        QUAY LẠI
      </Button>

      {/* Optional: Progress Bar */}
      { cards.length > 0 && (
        <div style={{
            position: 'absolute',
            top: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            color: 'white',
            backgroundColor: 'rgba(0,0,0,0.3)',
            padding: '5px 15px',
            borderRadius: '10px',
            fontSize: '1rem',
            zIndex: 5
        }}>
            Thẻ {currentCardIndex } / {cards.length}
        </div>
      )}

      <FlashcardArray
        cards={cards}
        frontContentStyle={frontCardStyle}
        backContentStyle={backCardStyle}
        // cycle={true} // Cho phép lặp lại vòng thẻ
        onCardChange={(id, index) => { 
          console.log(index)// Lấy index thẻ hiện tại
            setCurrentCardIndex(index);
        }}
        // Các props khác của react-quizlet-flashcard có thể hữu ích:
        // width="600px" // Set chiều rộng cố định nếu muốn
        // height="400px" // Set chiều cao cố định nếu muốn
        // showCount={false} // Ẩn bộ đếm mặc định nếu bạn tự làm (như ở trên)
      />
    </div>
  );
}

export default StudentFlashCard;