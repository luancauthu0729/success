import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './home.css';
import { Modal, Button } from 'react-bootstrap';
import axios from '../../utils/axios';
import { ToastContainer, toast ,Bounce } from 'react-toastify';
// Import a new image from the Figma design
// import MOTION1 from "./MOTION-1.png";
// import bag from "./bag.png";
// import certificate from "./certificate.png";
// import clock from "./clock.png";
// import cup from "./cup.png";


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
  const [show, setShow] = useState(false);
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
        <div className="group">
                <img className="bag" alt="Bag" src='bag.png' />
                <div className="overlap">
                    <img className="clock" alt="Clock" src='clock.png' />
                    <div className="overlap-group">
                        <img className="certificate" alt="Certificate" src='certificate.png' />
                        <img className="cup" alt="Cup" src='cup.png' />
                        <img className="MOTION" alt="Motion" src='MOTION 1.png' />
                    </div>
                </div>
            </div>
            <div className="content">
                <div className="paragraph">
                    <p className="text-wrapper">Xin chào bạn đến Success Link</p>
                    <p className="kh-m-ph-quizly-n-i-b">
                        <span className="span">Khám phá Success Link</span>
                        <span className="text-wrapper-2">
                            {" "}
                            – nơi bạn thử thách kiến thức, vui học nhiều chủ đề thú vị và so
                            tài cùng bạn bè. Học mà chơi, chơi mà giỏi!
                        </span>
                    </p>
                </div>
                <div className="button" onClick={ localStorage.getItem('token')? async () => {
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
        var link = document.getElementById('link');
        link.setAttribute('href', menuAddress);
        link.click();
                
              }: signupbtn}>
                    <div className="box" />
                    <div className="div">
                        <p className="label">THI THỬ NHƯ THI THẬT</p>
                    </div>
                </div>
            </div>
          
        </div>
<div className='title-course'>
<div className='title-course-container'>
  <h1>Khám phá các </h1>
 <h1>khóa học phổ biến</h1>
</div>
 
</div>
        {/* === START: REPLACEMENT FOR home-category-ad === */}
        <div className="course">
            <div className="overlap-wrapper">
                <div className="overlap">
                    <div className="background">
                        <img className="bg-course" alt="Bg course" src="bg-course-3.png" />
                        <div className="group-wrapper">
                            <div className="group">
                                <div className="overlap-group">
                                    <button className="button" onClick={ localStorage.getItem('token') ? async () => {
                                          const token = localStorage.getItem('token');
                                          if (!token) {
                                              console.error('Token is missing');
                                              return;
                                          }
                                          const response = await axios.post(
                                              `/prod/createpayment`, {
                                                  amount: 99000,
                                                  description: ''
                                              }, {
                                                  headers: { Authorization: `Bearer ${token}` },
                                              }
                                          );
                                          var linkElement = document.createElement('a');
                                          linkElement.id = 'link';
                                          window.document.body.appendChild(linkElement);
                                          var menuAddress = response.data.link;
                                          var link = document.getElementById('link');
                                          link.setAttribute('href', menuAddress);
                                          link.click();
                                      } : signupbtn}>
                                        <div className="box" />
                                        <div className="div">
                                            <div className="label">ĐĂNG KÝ NGAY</div>
                                        </div>
                                    </button>
                                    <img className="pointing" alt="Pointing" src="pointing.png" />
                                    <img className="vector" alt="Vector" src="vector-1.png" />
                                    <img className="vector-2" alt="Vector" src="vector-2.png" />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="course-scroll-landing-page">
                        <div className="hideoverflow" aria-hidden="true">
                            <div className="category-scroll">
                                <img src="Course-1.png" className="category-image" alt="English Course" />
                                <div className="card-body">
                                    <p className="card-description">
                                        Ôn thi 12, dành cho các học viên mất căn bản.
                                    </p>
                                    <div className="card-meta">
                                        <div className="card-meta-item">
                                            <span className="meta-icon">👤</span>
                                            <span className="meta-text">673 đã đăng ký</span>
                                        </div>
                                        <div className="card-meta-item">
                                            <span className="meta-icon">💬</span>
                                            <span className="meta-text">Nhóm giáo viên cốt cán</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                 <div className="category-scroll">
                                <img src="Course-1.png" className="category-image" alt="English Course" />
                                <div className="card-body">
                                    <p className="card-description">
                                        Ôn thi 12, dành cho các học viên mất căn bản.
                                    </p>
                                    <div className="card-meta">
                                        <div className="card-meta-item">
                                            <span className="meta-icon">👤</span>
                                            <span className="meta-text">673 đã đăng ký</span>
                                        </div>
                                        <div className="card-meta-item">
                                            <span className="meta-icon">💬</span>
                                            <span className="meta-text">Nhóm giáo viên cốt cán</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                             <div className="category-scroll">
                                <img src="Course-1.png" className="category-image" alt="English Course" />
                                <div className="card-body">
                                    <p className="card-description">
                                        Ôn thi 12, dành cho các học viên mất căn bản.
                                    </p>
                                    <div className="card-meta">
                                        <div className="card-meta-item">
                                            <span className="meta-icon">👤</span>
                                            <span className="meta-text">673 đã đăng ký</span>
                                        </div>
                                        <div className="card-meta-item">
                                            <span className="meta-icon">💬</span>
                                            <span className="meta-text">Nhóm giáo viên cốt cán</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                             <div className="category-scroll">
                                <img src="Course-1.png" className="category-image" alt="English Course" />
                                <div className="card-body">
                                    <p className="card-description">
                                        Ôn thi 12, dành cho các học viên mất căn bản.
                                    </p>
                                    <div className="card-meta">
                                        <div className="card-meta-item">
                                            <span className="meta-icon">👤</span>
                                            <span className="meta-text">673 đã đăng ký</span>
                                        </div>
                                        <div className="card-meta-item">
                                            <span className="meta-icon">💬</span>
                                            <span className="meta-text">Nhóm giáo viên cốt cán</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                             <div className="category-scroll">
                                <img src="Course-1.png" className="category-image" alt="English Course" />
                                <div className="card-body">
                                    <p className="card-description">
                                        Ôn thi 12, dành cho các học viên mất căn bản.
                                    </p>
                                    <div className="card-meta">
                                        <div className="card-meta-item">
                                            <span className="meta-icon">👤</span>
                                            <span className="meta-text">673 đã đăng ký</span>
                                        </div>
                                        <div className="card-meta-item">
                                            <span className="meta-icon">💬</span>
                                            <span className="meta-text">Nhóm giáo viên cốt cán</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                             <div className="category-scroll">
                                <img src="Course-1.png" className="category-image" alt="English Course" />
                                <div className="card-body">
                                    <p className="card-description">
                                        Ôn thi 12, dành cho các học viên mất căn bản.
                                    </p>
                                    <div className="card-meta">
                                        <div className="card-meta-item">
                                            <span className="meta-icon">👤</span>
                                            <span className="meta-text">673 đã đăng ký</span>
                                        </div>
                                        <div className="card-meta-item">
                                            <span className="meta-icon">💬</span>
                                            <span className="meta-text">Nhóm giáo viên cốt cán</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="category-scroll">
                                <img src="Course-1.png" className="category-image" alt="English Course" />
                                <div className="card-body">
                                    <p className="card-description">
                                        Ôn thi 12, dành cho các học viên mất căn bản.
                                    </p>
                                    <div className="card-meta">
                                        <div className="card-meta-item">
                                            <span className="meta-icon">👤</span>
                                            <span className="meta-text">673 đã đăng ký</span>
                                        </div>
                                        <div className="card-meta-item">
                                            <span className="meta-icon">💬</span>
                                            <span className="meta-text">Nhóm giáo viên cốt cán</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                             <div className="category-scroll">
                                <img src="Course-1.png" className="category-image" alt="English Course" />
                                <div className="card-body">
                                    <p className="card-description">
                                        Ôn thi 12, dành cho các học viên mất căn bản.
                                    </p>
                                    <div className="card-meta">
                                        <div className="card-meta-item">
                                            <span className="meta-icon">👤</span>
                                            <span className="meta-text">673 đã đăng ký</span>
                                        </div>
                                        <div className="card-meta-item">
                                            <span className="meta-icon">💬</span>
                                            <span className="meta-text">Nhóm giáo viên cốt cán</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                             <div className="category-scroll">
                                <img src="Course-1.png" className="category-image" alt="English Course" />
                                <div className="card-body">
                                    <p className="card-description">
                                        Ôn thi 12, dành cho các học viên mất căn bản.
                                    </p>
                                    <div className="card-meta">
                                        <div className="card-meta-item">
                                            <span className="meta-icon">👤</span>
                                            <span className="meta-text">673 đã đăng ký</span>
                                        </div>
                                        <div className="card-meta-item">
                                            <span className="meta-icon">💬</span>
                                            <span className="meta-text">Nhóm giáo viên cốt cán</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                             <div className="category-scroll">
                                <img src="Course-1.png" className="category-image" alt="English Course" />
                                <div className="card-body">
                                    <p className="card-description">
                                        Ôn thi 12, dành cho các học viên mất căn bản.
                                    </p>
                                    <div className="card-meta">
                                        <div className="card-meta-item">
                                            <span className="meta-icon">👤</span>
                                            <span className="meta-text">673 đã đăng ký</span>
                                        </div>
                                        <div className="card-meta-item">
                                            <span className="meta-icon">💬</span>
                                            <span className="meta-text">Nhóm giáo viên cốt cán</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                             <div className="category-scroll">
                                <img src="Course-1.png" className="category-image" alt="English Course" />
                                <div className="card-body">
                                    <p className="card-description">
                                        Ôn thi 12, dành cho các học viên mất căn bản.
                                    </p>
                                    <div className="card-meta">
                                        <div className="card-meta-item">
                                            <span className="meta-icon">👤</span>
                                            <span className="meta-text">673 đã đăng ký</span>
                                        </div>
                                        <div className="card-meta-item">
                                            <span className="meta-icon">💬</span>
                                            <span className="meta-text">Nhóm giáo viên cốt cán</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        
                               <div className="category-scroll">
                                <img src="leaderboardpic.png" className="category-image" alt="Challenges Course" />
                                <div className="card-body">
                                    <p className="card-description">
                                        Thử thách bạn bè và leo hạng trên bảng xếp hạng.
                                    </p>
                                    <div className="card-meta">
                                        <div className="card-meta-item">
                                            <span className="meta-icon">👤</span>
                                            <span className="meta-text">1,204 đã đăng ký</span>
                                        </div>
                                        <div className="card-meta-item">
                                            <span className="meta-icon">💬</span>
                                            <span className="meta-text">Cộng đồng Success Link</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                               <div className="category-scroll">
                                <img src="leaderboardpic.png" className="category-image" alt="Challenges Course" />
                                <div className="card-body">
                                    <p className="card-description">
                                        Thử thách bạn bè và leo hạng trên bảng xếp hạng.
                                    </p>
                                    <div className="card-meta">
                                        <div className="card-meta-item">
                                            <span className="meta-icon">👤</span>
                                            <span className="meta-text">1,204 đã đăng ký</span>
                                        </div>
                                        <div className="card-meta-item">
                                            <span className="meta-icon">💬</span>
                                            <span className="meta-text">Cộng đồng Success Link</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                        </div>
            
                        
                    </div>
                </div>
            </div>
        </div>
        {/* === END: REPLACEMENT FOR home-category-ad === */}
        
        {/* START: About Section from Figma */}
        <div className="about">
            <div className="container">
                <div className="paragraph">
                    <div className="text-wrapper">Success Link?</div>
                    <p className="quizly-cam-k-t-mang">
                        Success Link cam kết mang đến một nền tảng học tập vui nhộn và hấp dẫn, 
                        giúp&nbsp;&nbsp;người dùng nâng cao kiến thức trong nhiều lĩnh vực 
                        khác nhau. Dù bạn là&nbsp;&nbsp;học sinh, giáo viên, hay đơn giản là 
                        người yêu thích thử thách, Success Link&nbsp;&nbsp;cung cấp các bài kiểm 
                        tra và câu đố thuộc nhiều chủ đề, phù hợp với mọi&nbsp;&nbsp;đối 
                        tượng.
                    </p>
                </div>
                <img className="element" alt="Element" src="aboutus.gif" />
            </div>
        </div>
        {/* END: About Section from Figma */}

      {/* START: How To Register Section */}
      <div className="how-to-register">
            <div className="container">
                <img className="register" alt="Register" src="register-3.png" />
                <div className="paragraph">
                    <div className="text-wrapper">Cách tham gia</div>
                    <div className="list">
                        <div className="check-item">
                            <img className="check-mark" alt="Check mark" src="check-mark-1.png" />
                            <p className="div">Đăng ký để tạo tài khoản.</p>
                        </div>
                        <div className="check-item">
                            <img className="check-mark" alt="Check mark" src="check-mark-1.png" />
                            <p className="div">
                                Duyệt qua các danh mục khác nhau để tìm bài kiểm tra của bạn.
                            </p>
                        </div>
                        <div className="check-item">
                            <img className="check-mark" alt="Check mark" src="check-mark-1.png" />
                            <p className="div">
                                Kiểm tra kiến thức của bạn và nhận phần thưởng.
                            </p>
                        </div>
                        <div className="check-item">
                            <img className="check-mark" alt="Check mark" src="check-mark-1.png" />
                            <p className="div">
                                Theo dõi tiến trình của bạn và thử thách bạn bè!
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      {/* END: How To Register Section */}

      {/* START: New Testimonials Section from Figma */}
      <div className="testimonials-section">
        <div className="overlap-group">
          <img
            className="mask-group"
            alt="Mask group background"
            src="Mask group.png"
          />
          <div className="frame">
            <div className="text-wrapper">Người Dùng Nói Gì Về Chúng Tôi?</div>
            <div className="cards-container">
              <div className="card-testimonial">
                <p className="p">
                  Success Link giúp mình học thêm nhiều kiến thức mà vẫn rất vui và thú vị!
                </p>
                <div className="frame-2">
                  <img
                    className="icon"
                    alt="User Icon"
                    src="https://c.animaapp.com/YJ9cjWdX/img/icon-01-1.png"
                  />
                  <div className="frame-3">
                    <div className="text-wrapper-2">Thảo,</div>
                    <div className="text-wrapper-3">Học sinh</div>
                  </div>
                </div>
              </div>
              <div className="card-testimonial">
                <p className="text-wrapper-4">
                  Mình rất thích các thử thách! Đây là cách tuyệt vời để kiểm tra sự tiến bộ của mình.
                </p>
                <div className="frame-2">
                  <img
                    className="icon"
                    alt="User Icon"
                    src="https://c.animaapp.com/YJ9cjWdX/img/icon-02-1.png"
                  />
                  <div className="frame-3">
                    <div className="text-wrapper-2">Hải,</div>
                    <div className="text-wrapper-3">Học sinh</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="group">
              <div className="rectangle" />
            </div>
          </div>
        </div>
      </div>
      {/* END: New Testimonials Section from Figma */}

      <footer className="footer">
        <div className="footer-container">
          <div className="footer-logo">
            <img src="logo.png" alt="Quizly Logo" />
            {/* <h2>Quizly</h2> */}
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
          <p>© 2025 Success Link. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;