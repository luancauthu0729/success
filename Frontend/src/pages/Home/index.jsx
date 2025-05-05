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
      <Modal.Title>🎉Cập Nhật Về Nền Tảng – Hành Trình Mới Cùng Các Bạn!🎉</Modal.Title>
      </Modal.Header>
      <Modal.Body>
    <p><strong>Chào các bạn học sinh thân mến,</strong></p>

    <p>
      Chúng tôi xin gửi lời cảm ơn chân thành vì sự đồng hành tuyệt vời của các bạn trong suốt quá trình cập nhật nền tảng. Mọi thông tin và dữ liệu của các bạn đã được đồng bộ hoàn tất và nền tảng hiện tại đang hoạt động trơn tru hơn bao giờ hết!
    </p>

    <p>
      🎯 Các tính năng nổi bật mà bạn sẽ trải nghiệm:
    </p>

    <ul>
      <li>📚 Đề thi xáo trộn tự động**, giúp các bạn luyện tập với nhiều bộ đề khác nhau để ôn luyện hiệu quả.</li>
      <li>🖋️ Tự luận trực tiếp trên hệ thống**, bạn có thể dễ dàng viết và gửi bài mà không cần phải tải lên.</li>
      <li>⏱️ Chấm tự luận tự động**, hệ thống sẽ chấm điểm nhanh chóng và chính xác.</li>
      <li>💻 Giao diện mới** giúp việc luyện đề trở nên thú vị và dễ dàng hơn.</li>
    </ul>

    <p>
      🛠️ Các thầy cô luôn ở đây để hỗ trợ các bạn:
    </p>
    <ul>
      <li>👉 Với ID tài khoản mới, các bạn sẽ nhận được sự hỗ trợ nhanh chóng và chính xác.</li>
      <li>👉 Hãy liên hệ với thầy/cô nếu bạn gặp bất kỳ vấn đề nào về việc đăng nhập hoặc sử dụng các tính năng mới.</li>
    </ul>

    <p>
      💥 Chúc các bạn có những trải nghiệm học tập tuyệt vời!** Từ giờ, việc luyện tập sẽ trở nên  dễ dàng và hiệu quả hơn bao giờ hết! Cùng chúng tôi bước vào hành trình học tập với nền tảng mới – mạnh mẽ và hiện đại hơn.
    </p>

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
