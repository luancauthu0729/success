import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './home.css';
import { Modal, Button } from 'react-bootstrap';
const Home = () => {
  const navigate = useNavigate();
  const signupbtn = () => {
    navigate('/signup');
  };
  const [show, setShow] = useState(true);
  const handleClose = () => setShow(false);
  return (
    <div className="home">
       <Modal show={show} onHide={handleClose} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title>📢 THÔNG BÁO CẬP NHẬT CHỨC NĂNG LUYỆN ĐỀ</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p><strong>Chào các bạn học sinh thân mến,</strong></p>

        <p>
          Nhằm nâng cao trải nghiệm luyện tập và chuẩn bị thi hiệu quả hơn, nền tảng của chúng ta vừa được cập nhật với nhiều tính năng mới:
        </p>

        <ul>
          <li>🔄 <strong>Xáo trộn đề</strong>, tạo nhiều mã đề khác nhau</li>
          <li>✍️ <strong>Phần tự luận</strong> có thể viết trực tiếp trên hệ thống</li>
          <li>🧠 <strong>Chấm – chữa bài tự luận</strong> tiện lợi</li>
          <li>🖥️ <strong>Giao diện luyện đề</strong> hiện đại, phong phú hơn</li>
        </ul>

        <p>
          💡 <strong>Lưu ý:</strong> Do thay đổi <em>cấu trúc lõi</em> của hệ thống để hỗ trợ các chức năng mới, các <strong>tài khoản cũ</strong> sẽ <span style={{ color: 'red' }}>không thể sử dụng</span> tính năng luyện đề theo mã đề.
        </p>

        <p>
          Để đồng bộ dữ liệu, các thầy cô – dù rất tiếc – đã quyết định <strong>xóa toàn bộ dữ liệu cũ</strong>.
          Điều này giúp các bạn <em>không cần phải liên hệ thủ công</em> mà vẫn có thể sử dụng lại Gmail quen thuộc để tạo tài khoản mới.
        </p>

        <p>
          🎯 <strong>Việc cần làm:</strong><br />
          👉 Vui lòng tạo lại tài khoản mới<br />
          👉 Gửi <strong>ID tài khoản</strong> cho thầy/cô để được hỗ trợ nhanh nhất
        </p>

        <p>
          💥 <strong>Đặc biệt:</strong> Từ <u>tuần sau</u>, các bạn sẽ được <span style={{ color: 'green', fontWeight: 'bold' }}>luyện đề theo mã đề hoàn toàn miễn phí!</span>
        </p>

        <p><strong>Rất mong các bạn thông cảm</strong> cho sự bất tiện nhỏ này và cùng đồng hành với nền tảng mới – <span style={{ fontWeight: 'bold', color: '#007bff' }}>mạnh hơn, xịn hơn, học dễ hơn</span>!</p>

        <p><em>Thân mến,</em></p>
      </Modal.Body>
      <Modal.Footer>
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
          { localStorage.getItem('token')?  <button className="signup-btn" onClick={() => {
                navigate('/category');
              }}>
            Vào Ngay Bộ đề Miễn phí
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
