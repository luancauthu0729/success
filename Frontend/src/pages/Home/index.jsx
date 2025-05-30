import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './home.css';
import { Modal, Button } from 'react-bootstrap';
import axios from '../../utils/axios';
 import { ToastContainer, toast ,Bounce } from 'react-toastify';
function generateFakeUserActivities(count = 1) {
  const firstNames = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Vũ', 'Đặng', 'Bùi', 'Đỗ', 'Ngô'];
  const givenNames = ['Minh', 'An', 'Linh', 'Hùng', 'Hoa', 'Nam', 'Thảo', 'Dũng', 'Hà', 'Tuấn'];

  const actions = [
    'đã hoàn thành bài kiểm tra',
    'vừa mua khóa học "Luyện đề cấp tốc"',
    'đã đạt điểm cao trong bài kiểm tra',
    'vừa đăng ký lớp học của Thầy Minh',
     'vừa đăng ký lớp học của Thầy Công',
         'vừa đăng ký lớp học của Cô  Chi',
    'nhận được chứng chỉ hoàn thành',
    'vừa xem bài giảng số 5',
    // 'đặt câu hỏi trong nhóm học tập',
    'vừa tải về tài liệu ôn tập',
    // 'nhận phần thưởng từ sự kiện tháng 5',
    'được giáo viên phản hồi bài làm'
  ];

  const activities = [];

  for (let i = 0; i < count; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const givenName = givenNames[Math.floor(Math.random() * givenNames.length)];
    const action = actions[Math.floor(Math.random() * actions.length)];

    activities.push(`Bạn ${firstName} ${givenName} ${action}`);
  }

  return activities;
}

const Home = () => {
  const navigate = useNavigate();
  const signupbtn = () => {
    navigate('/signup');
  };
  useEffect(() => {
    const interval = setInterval(() => {
      toast(`🦄 ${generateFakeUserActivities()}!`, {
        position: 'bottom-right',
        autoClose: 2000,
        hideProgressBar: false,
        closeOnClick: false,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: 'light',
        transition: Bounce,
      });
    }, 10000); // Mỗi 3 giây

    return () => clearInterval(interval); // Dọn dẹp khi component unmount
  }, []);
  const [show, setShow] = useState(true);
  const handleClose = () => setShow(false);
  return (
    <div className="home">
      <ToastContainer
position="bottom-right"
autoClose={3000}
hideProgressBar={false}
newestOnTop={false}
closeOnClick={false}
rtl={false}
pauseOnFocusLoss
draggable
pauseOnHover
theme="light"
transition={Bounce}
/>
       <Modal show={show} onHide={handleClose} centered size="lg">
 <Modal.Header closeButton>
  <Modal.Title>
    🔥 ĐỘT PHÁ ĐIỂM SỐ TIẾNG ANH VÀO 10! THI THỬ ONLINE - CHUẨN NHƯ THI THẬT! 📚✨
  </Modal.Title>
</Modal.Header>

<Modal.Body>
  <p><strong>📌 Theo nguyện vọng của đông đảo học sinh và từ nhu cầu thực tiễn ôn luyện, thầy cô chính thức tổ chức:</strong></p>
  <h5 style={{ color: '#d63384' }}>🎯 KỲ THI THỬ ONLINE - MÔ PHỎNG CHUẨN NHƯ THI THẬT</h5>

  <p><strong>Bạn sẽ được trải nghiệm:</strong></p>
  <ul>
    <li>✅ Đề thi thử mô phỏng <strong>chuẩn như thi thật</strong>, khác biệt hoàn toàn so với các đề tự luyện.</li>
    <li>✅ <strong>Đánh giá chính xác năng lực</strong> so với đề thi chính thức.</li>
    <li>✅ Nhận <strong>kết quả điểm số</strong> kèm <strong>giải thích chi tiết từng câu hỏi</strong>.</li>
    <li>✅ Phân tích <strong>điểm mạnh - điểm yếu</strong> và gợi ý <strong>lộ trình cải thiện hiệu quả</strong>.</li>
    <li>✅ Làm quen với <strong>áp lực thời gian</strong>, <strong>chiến thuật làm bài</strong> và <strong>sẵn sàng tâm lý thi thật</strong>.</li>
  </ul>

  <p>🎯 <strong>Đề thi do đội ngũ giáo viên cốt cán biên soạn</strong>, bám sát <strong>ma trận đề thi vào 10 của Sở GD&ĐT Phú Thọ</strong>.</p>


  <p>💥 <strong>Ưu đãi đặc biệt:</strong> <span style={{ color: 'red' }}>GIẢM NGAY 10%</span> phí thi thử <strong>cho mỗi lượt chia sẻ thành công!</strong></p>

  <p><strong>👇 Cách tham gia rất đơn giản:</strong></p>
  <ol>
    <li>🔗 Truy cập <a href="https://quiz.successlink.net" target="_blank" rel="noopener noreferrer"><strong>Tường Nhà</strong> tại quiz.successlink.net</a></li>
    <li>📋 Sao chép <strong>link giới thiệu cá nhân</strong></li>
    <li>📣 Chia sẻ với bạn bè, nhóm học sinh hoặc trên mạng xã hội</li>
  </ol>

  <p>💰 <strong>Phí thi thử:</strong> <span style={{ color: 'green', fontWeight: 'bold' }}>Chỉ 99.000đ cho 5 lần</span> <br />
    (Khoản phí này hỗ trợ công tác ra đề, chấm chữa, phân tích kết quả và duy trì hệ thống.)
  </p>


  <p>🚀 <strong>Cơ hội vàng:</strong> Bạn đã ôn luyện nghiêm túc, giờ là lúc <strong>kiểm tra xem mình đang ở đâu</strong>!<br />
  Rất nhiều bạn đã và đang tham gia — <strong>Đừng bỏ lỡ!</strong></p>
</Modal.Body>

      <Modal.Footer>
          { localStorage.getItem('token')?  <button className="signup-btn" onClick={ async () => {
         const token = localStorage.getItem('token');
  
          if (!token) {
            console.error('Token  is missing');
            return;
          }
  
          const response = await axios.post(
            `/prod/createpayment`,{
              amount:99000,
              description:''
            },
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );

   var linkElement = document.createElement('a');
    linkElement.id = 'link';
    window.document.body.appendChild(linkElement);
      var menuAddress = response.data.link;
        //window.open(menuAddress);

        // Thanks https://stackoverflow.com/a/44487883
        var link = document.getElementById('link');
        link.setAttribute('href', menuAddress);
        link.click();
              }}>
            Thi Thử Như Thi Thật
          </button>:  
          <>
            <button className="signup-btn" onClick={signupbtn}>
            Đăng ký miễn phí
          </button>
            {/* <div className="teacher-btn">
            <span
              onClick={() => {
                navigate('/teacherlogin');
              }}
            >
              Tôi là Giáo Viên
            </span>
          </div> */}
          </>
        
          }
        <Button variant="primary" onClick={handleClose}>
          Đã hiểu
        </Button>
      </Modal.Footer>
    </Modal>

      <div className="home-body">
        <img className="idea-img" src="idea.png" alt="" />
        <h1>Welcome to  Success Quiz</h1>
        <p>
        Khám phá trải nghiệm bài kiểm tra tuyệt vời, nơi bạn có thể thử thách kiến thức của mình trên nhiều chủ đề thú vị. Cùng tham gia và xem bạn có thể đạt được bao nhiêu điểm. Quizly là nơi học tập vui vẻ, bổ ích, và một chút cạnh tranh thân thiện dành cho bạn!
        </p>

        <div className="signup-box">
          { localStorage.getItem('token')?  <button className="signup-btn" onClick={ async () => {
         const token = localStorage.getItem('token');
  
          if (!token) {
            console.error('Token  is missing');
            return;
          }
  
          const response = await axios.post(
            `/prod/createpayment`,{
              amount:99000,
              description:''
            },
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );
             var linkElement = document.createElement('a');
    linkElement.id = 'link';
    window.document.body.appendChild(linkElement);
      var menuAddress = response.data.link;
        //window.open(menuAddress);

        // Thanks https://stackoverflow.com/a/44487883
        var link = document.getElementById('link');
        link.setAttribute('href', menuAddress);
        link.click();
                
              }}>
            Thi Thử Như Thi Thật
          </button>:  
          <>
            <button className="signup-btn" onClick={signupbtn}>
            Đăng ký miễn phí
          </button>
            <div className="teacher-btn">
            <span
              onClick={() => {
                navigate('/teacherlogin');
              }}
            >
              Tôi là Giáo Viên
            </span>
          </div>
          </>
        
          }
        
        
        </div>
      </div>

      <div className="home-category-ad">
        <div className="hideoverflow" aria-hidden="true">
          <div
            className="category-scroll"
            style={{ backgroundColor: '#9be7ff' }}
          >
            <h3 className="category-title">Science</h3>
            <img src="biologypic.jpg" className="category-image" />
            <p className="category-content">
              Test your knowledge the world of Science.
            </p>
          </div>

          <div
            className="category-scroll"
            style={{ backgroundColor: '#f3b0ff' }}
          >
            <h3 className="category-title">Challenges</h3>
            <img src="leaderboardpic.png" className="category-image" />
            <p className="category-content">
              Compete with friends and track progress.
            </p>
          </div>

          <div
            className="category-scroll"
            style={{ backgroundColor: '#2633b0' }}
          >
            <h3 className="category-title" style={{ color: 'white' }}>
              Create
            </h3>
            <img src="teachingpic.png" className="category-image" />
            <p className="category-content" style={{ color: 'white' }}>
              Teachers can help us to Create or update quiz questions.
            </p>
          </div>

          <div
            className="category-scroll"
            style={{ backgroundColor: '#ffcc99' }}
          >
            <h3 className="category-title">Practice Tests</h3>
            <img src="testpic.png" className="category-image" />
            <p className="category-content">
              Test your knowledge different category of quizzes.
            </p>
          </div>

          <div
            className="category-scroll"
            style={{ backgroundColor: '#a6e3a1' }}
          >
            <h3 className="category-title">User Friendly</h3>
            <img src="uxpic.png" className="category-image" />
            <p className="category-content">Providing a best user experience</p>
          </div>
        </div>
        <div className="hideoverflow">
          <div
            className="category-scroll"
            style={{ backgroundColor: '#9be7ff' }}
          >
            <h3 className="category-title">Science</h3>
            <img src="biologypic.jpg" className="category-image" />
            <p className="category-content">
              Test your knowledge the world of Science.
            </p>
          </div>

          <div
            className="category-scroll"
            style={{ backgroundColor: '#f3b0ff' }}
          >
            <h3 className="category-title">Challenges</h3>
            <img src="leaderboardpic.png" className="category-image" />
            <p className="category-content">
              Compete with friends and track progress.
            </p>
          </div>

          <div
            className="category-scroll"
            style={{ backgroundColor: '#2633b0' }}
          >
            <h3 className="category-title" style={{ color: 'white' }}>
              Create
            </h3>
            <img src="teachingpic.png" className="category-image" />
            <p className="category-content" style={{ color: 'white' }}>
              Teachers can help us to Create or update quiz questions.
            </p>
          </div>

          <div
            className="category-scroll"
            style={{ backgroundColor: '#ffcc99' }}
          >
            <h3 className="category-title">Practice Tests</h3>
            <img src="testpic.png" className="category-image" />
            <p className="category-content">
              Test your knowledge different category of quizzes.
            </p>
          </div>

          <div
            className="category-scroll"
            style={{ backgroundColor: '#a6e3a1' }}
          >
            <h3 className="category-title">User Friendly</h3>
            <img src="uxpic.png" className="category-image" />
            <p className="category-content">Providing a best user experience</p>
          </div>
        </div>
      </div>

      <div className="aboutus-area">
        <div className="about-us">
          <div className="aboutus-left">
            <h2>Về Chúng Tôi</h2>
            <p>
  Quizly cam kết mang đến một nền tảng học tập vui nhộn và hấp dẫn, giúp người dùng nâng cao kiến thức trong nhiều lĩnh vực khác nhau. Dù bạn là học sinh, giáo viên, hay đơn giản là người yêu thích thử thách, Quizly cung cấp các bài kiểm tra và câu đố thuộc nhiều chủ đề, phù hợp với mọi đối tượng.
</p>
<p>
  Hãy tham gia cùng chúng tôi ngay hôm nay và trở thành một phần của cộng đồng yêu thích quiz đang phát triển!
</p>

          </div>
          <img src="aboutus.gif" alt="" />
        </div>
      </div>

      <div className="how-it-works">
        <h2>Cách Tham Gia</h2>
        <div className="howitwork-desp">
          <img src="howitworks.gif" alt="" />
          <ol>
  <li>Đăng ký để tạo tài khoản.</li>
  <li>Duyệt qua các danh mục khác nhau để tìm bài kiểm tra của bạn.</li>
  <li>Kiểm tra kiến thức của bạn và nhận phần thưởng.</li>
  <li>Theo dõi tiến trình của bạn và thử thách bạn bè!</li>
</ol>

        </div>
      </div>

      <div className="testimonials">
        <div className="test-1">
        <h2>Người Dùng Nói Gì Về Chúng Tôi?</h2>
          <div className="testimonial-item">
          <p>
  Quizly giúp mình học thêm nhiều kiến thức mà vẫn rất vui và thú vị!
</p>
<p>- Thảo, Học sinh</p>

          </div>
        </div>
        <div className="test-2">
          <div className="testimonial-item">
          <p>
  Mình rất thích các thử thách! Đây là cách tuyệt vời để kiểm tra sự tiến bộ của mình.
</p>
<p>- Hải, Học sinh</p>

          </div>
        </div>
      </div>

      <footer className="footer">
        <div className="footer-container">
          <div className="footer-logo">
            <img src="logo.png" alt="Quizly Logo" />
            <h2>Quizly</h2>
          </div>
          <div className="footer-links">
            <div className="footer-column">
              <h3>Explore</h3>
              <ul>
                <li>
                  <a href="#">Home</a>
                </li>
                <li>
                  <a href="#">Categories</a>
                </li>
                <li>
                  <a href="#">Challenges</a>
                </li>
                <li>
                  <a href="#">Practice Tests</a>
                </li>
              </ul>
            </div>
            <div className="footer-column">
              <h3>Support</h3>
              <ul>
                <li>
                  <a href="#">Help Center</a>
                </li>
                <li>
                  <a href="#">FAQs</a>
                </li>
                <li>
                  <a href="#">Contact Us</a>
                </li>
              </ul>
            </div>
            <div className="footer-column">
              <h3>Connect With Us</h3>
              <div className="social-icons">
                <a href="#">
                  <img src="facebook.png" alt="Facebook" />
                </a>
                <a href="#">
                  <img src="twitter.png" alt="Twitter" />
                </a>
                <a href="#">
                  <img src="instagram.png" alt="Instagram" />
                </a>
              </div>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2025 Quizly. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
