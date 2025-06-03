import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FlashcardArray } from "react-quizlet-flashcard";
import { Button, Spinner } from "react-bootstrap";
import { BsArrowLeft, BsVolumeUp } from 'react-icons/bs';
import axiosLocal from "../../utils/axios";
import axios from "axios";
import './css.css';


function formatExplanationForHtml(explanationString) {
  if (typeof explanationString !== 'string') {
    // Xử lý trường hợp đầu vào không phải là chuỗi (ví dụ: trả về nguyên gốc hoặc báo lỗi)
    console.warn("Hàm formatExplanationForHtml mong đợi một chuỗi.");
    return explanationString;
  }

  // Regex sẽ tìm kiếm theo thứ tự ưu tiên:
  // 1. Chuỗi literal "/n"
  // 2. Một hoặc nhiều dấu "/" liên tiếp (ví dụ: "//", "///", hoặc "/")
  // 3. Ký tự xuống dòng thực sự (\n)
  return explanationString.replace(/(\/n)|(\/+)|(\n)/g, (match, literalSlashN, multipleSlashes, actualNewline) => {
    if (literalSlashN) {
      // Khớp với chuỗi "/n" (ví dụ: "text /n text")
      return '<br/>';
    } else if (multipleSlashes) {
      // Khớp với một hoặc nhiều dấu "/" (ví dụ: "/", "//", "///")
      // multipleSlashes sẽ là chuỗi các dấu "/" đã khớp (ví dụ: "/", "//")
      // Số lượng <br/> sẽ bằng số lượng dấu "/"
      return '<br/>'.repeat(multipleSlashes.length);
    } else if (actualNewline) {
      // Khớp với ký tự xuống dòng thực sự (\n)
      return '<br/>';
    }
    // Trường hợp này không nên xảy ra nếu regex được thiết kế đúng
    return match;
  });
}
function StudentFlashCard() {
  const { categoryId } = useParams();
  const navigate = useNavigate();
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCards() {
         const token = localStorage.getItem("token");
      try {
        const res = await axiosLocal.get(`/teacherquestions/studentquestions/${categoryId}`,  {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = res.data.questions;

        // Giả sử mỗi phần tử có dạng: { question: string, answer: string }
const formattedCards = await Promise.all(
  data.map(async (item, index) => {
    const API_KEY = '9G8qY5TKqPY7euVsNmBMVnXN0ZUNtYRAGWKOAevtpI72tgur2Sj2xMTo';

    const res = await axios.get('https://api.pexels.com/v1/search', {
      params: {
        query: (item.question.match(/\(([^)]+)\)/) || [])[1] || ""?(item.question.match(/\(([^)]+)\)/) || [])[1] || "":item.question.replace(/\s*\(.*?\)\s*/g, '').trim(),
        per_page: 1,
      },
      headers: {
        Authorization: API_KEY,
      },
    });

    const image = res.data.photos?.[0]?.src?.original || null;

    return {
      id: index + 1,
      frontHTML: (
        <>
      
          <div dangerouslySetInnerHTML={{ __html: item.question.replace(/\s*\(.*?\)\s*/g, '').trim() }} />
                 <div
  style={{ cursor: "pointer", float: "right", fontSize: "1.5rem" }}
  onClick={(e) => {
    e.stopPropagation(); // Ngăn click lan ra flashcard
    const utterance = new SpeechSynthesisUtterance(item.question.replace(/\s*\(.*?\)\s*/g, '').trim());
    utterance.pitch = 2;
speechSynthesis.speak(utterance);

  }}
  title="Nghe đọc"
>
  <BsVolumeUp fontSize='40px'/>
</div>
          {image && <img src={image} alt="pexels" style={{ marginTop: 10, width: '300px',height:'230px' }} />}
        </>
      ),
      backHTML: <div dangerouslySetInnerHTML={{ __html:  formatExplanationForHtml(item.explanation) }} />,
      image,
    };
  })
);

        console.log(formattedCards)
        setCards(formattedCards);
      } catch (err) {
        console.error("Lỗi khi tải dữ liệu flashcard:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchCards();
  }, [categoryId]);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: "100vh" }}>
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  return (
    <div className="studentflashcard-container">
      <Button
        variant="outline-light"
        className="custom-back-btn button-nav"
        onClick={() => navigate(-1)}
      >
        <BsArrowLeft style={{ marginRight: '6px' }} />
        BACK
      </Button>

      <FlashcardArray
      // cycle={true}
        cards={cards}
        frontContentStyle={{
          backgroundColor: "#fffaf0",
          color: "#333",
          fontWeight: "bold",
          fontSize: "18px",
          borderRadius: "16px",
          boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          flexDirection:'column',
          padding: "20px"
        }}
        backContentStyle={{
          backgroundColor: "#e0ffff",
          color: "#222",
          fontWeight: "normal",
          fontSize: "16px",
          borderRadius: "16px",
          boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "20px"
        }}
      />
    </div>
  );
}

export default StudentFlashCard;
