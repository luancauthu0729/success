import React, { useState, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from '../../utils/axios';
import { FiClock, FiUser, FiDollarSign, FiCheckCircle, FiAlertCircle, FiGift, FiTrendingUp, FiAward } from 'react-icons/fi'; // Thêm icons mới
import './CourseDetail.css';

const CourseDetail = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const course = location.state?.course;

  const [isEnrolling, setIsEnrolling] = useState(false);
  const [enrollmentError, setEnrollmentError] = useState(null);

  // Cân nhắc thay thế random messages bằng một tagline/mô tả ngắn tập trung vào giá trị cốt lõi
  // Ví dụ: "Mở khóa tiềm năng của bạn với khóa học [Tên khóa học]!"
  // Hoặc "Trở thành chuyên gia [Lĩnh vực] chỉ sau [Thời gian]!"
  const dynamicSubtitle = useMemo(() => {
    if (!course) return "Chào mừng bạn đến với chi tiết khóa học!";
    // Lựa chọn 1: Tagline bán hàng cố định (nên ưu tiên)
    // return `Nắm vững ${course.subject} để bứt phá sự nghiệp!`; // Ví dụ

    // Lựa chọn 2: Giữ lại random messages (nếu vẫn muốn)
    const messages = [
        `Đầu tư vào ${course.subject} là đầu tư cho tương lai của bạn.`,
        `${course.subject} hôm nay, thành công ngày mai!`,
        `Nâng tầm kỹ năng ${course.subject} của bạn lên một tầm cao mới.`,
        `Khóa học ${course.subject} này sẽ thay đổi cách bạn nhìn nhận vấn đề.`,
        `Đừng bỏ lỡ cơ hội làm chủ ${course.subject} cùng chuyên gia hàng đầu.`
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  }, [course]);


  if (!course) {
    return (
      <div className="course-detail-container error-container">
        <FiAlertCircle size={48} className="error-icon" />
        <h2>Thông tin khóa học không khả dụng</h2>
        <p>Rất tiếc, chúng tôi không tìm thấy chi tiết cho khóa học bạn yêu cầu. Vui lòng thử lại hoặc chọn khóa học khác.</p>
        <button
          className="cta-button error-button"
          onClick={() => navigate('/')}
        >
          Khám Phá Các Khóa Học Khác
        </button>
      </div>
    );
  }

  let benefitsArray = [];
  if (course.benefits) {
    if (typeof course.benefits === 'string') {
      benefitsArray = course.benefits.split(/[;\n]+/).map(b => b.trim()).filter(b => b);
    } else if (Array.isArray(course.benefits)) {
      benefitsArray = course.benefits.map(b => String(b).trim()).filter(b => b);
    }
  }

  const handleEnroll = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setEnrollmentError('Vui lòng đăng nhập để tiếp tục đăng ký.');
      // navigate('/login'); // Cân nhắc chuyển hướng
      return;
    }

    setIsEnrolling(true);
    setEnrollmentError(null);

    let amount = 0;
    if (course.price) {
        const priceString = String((((parseFloat(course.price) || 0) * 1.25) * 1.10)).replace(/[^0-9]/g, '');
        amount = parseInt(priceString, 10);
        if (isNaN(amount)) amount = 0;
    }

    try {
      const response = await axios.post(
        `/prod/createpaymentcource`,
        {
          amount: amount,
          description: `Thanh toán khóa học: ${course.title}`,
          classId: course._id,
          instituteCode: course.instituteCode
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data && response.data.link) {
        var linkElement = document.createElement('a');
        linkElement.id = 'paymentLinkRedirect';
        document.body.appendChild(linkElement);
        linkElement.href = response.data.link;
        linkElement.target = '_blank';
        linkElement.click();
        document.body.removeChild(linkElement);
      } else {
        setEnrollmentError('Không thể tạo liên kết thanh toán. Vui lòng thử lại.');
      }
    } catch (error) {
      console.error('Enrollment failed:', error.response || error.message || error);
      setEnrollmentError(error.response?.data?.message || 'Quá trình đăng ký gặp sự cố. Vui lòng thử lại sau.');
    } finally {
      setIsEnrolling(false);
    }
  };
  
  // Giả lập thêm các thông tin để trang "chuẩn bán hàng" hơn
  const whatYouWillLearn = course.whatYouWillLearn || [ // Thêm prop này vào data `course` của bạn
    `Kiến thức chuyên sâu về ${course.subject}`,
    "Kỹ năng thực chiến áp dụng ngay vào công việc",
    "Case studies và ví dụ thực tế",
    "Phương pháp học tập hiệu quả và tối ưu"
  ];

  const targetAudience = course.targetAudience || `Những ai muốn nâng cao kiến thức và kỹ năng về ${course.subject}, từ người mới bắt đầu đến người đã có kinh nghiệm muốn hệ thống hóa kiến thức.`; // Thêm prop này

  return (
    <div className="course-detail-page">
      <div className="course-hero-section">
        <div className="hero-content">
          <h1 className="course-main-title">{course.title}</h1>
          <p className="course-tagline">{dynamicSubtitle}</p>
          <div className="course-meta-short">
            <span><FiUser /> {course.teacherInfo?.fullName || "Chuyên gia hàng đầu"}</span>
            <span><FiClock /> {course.timeframe || "Linh hoạt"}</span>
            {course.rating && <span><FiAward /> {course.rating}/5 sao</span>} {/* Nếu có rating */}
          </div>
        </div>
        <div className="hero-image-container">
          <img
            src={import.meta.env.VITE_API_BASE_URL_IMAGE + course.image}
            alt={`Khóa học ${course.title}`}
            className="course-hero-image"
            onError={(e) => { e.target.onerror = null; e.target.src="https://via.placeholder.com/600x400.png?text=Hinh+Anh+Khoa+Hoc"; }}
          />
           <div className="course-price-badge">
                {course.price ? (typeof course.price === 'number' ? (((parseFloat(course.price) || 0) * 1.25) * 1.10).toLocaleString('vi-VN') + ' VNĐ' : course.price) : "Liên hệ"}
            </div>
        </div>
      </div>

      <div className="course-content-section">
        <div className="main-course-column">
          <div className="course-section">
            <h2 className="section-title"><FiGift className="section-title-icon" />Bạn sẽ học được gì?</h2>
            <ul className="custom-list checkmark-list">
              {whatYouWillLearn.map((item, index) => (
                <li key={index}><FiCheckCircle className="list-icon" />{item}</li>
              ))}
            </ul>
          </div>

          <div className="course-section">
            <h2 className="section-title">Mô tả khóa học</h2>
            <p className="course-description-text">
              {course.description || "Thông tin mô tả chi tiết của khóa học này đang được cập nhật. Chúng tôi cam kết mang đến nội dung chất lượng nhất để giúp bạn đạt được mục tiêu học tập."}
            </p>
          </div>

          {benefitsArray.length > 0 && (
            <div className="course-section">
              <h2 className="section-title"><FiTrendingUp className="section-title-icon" />Lợi ích vượt trội</h2>
              <ul className="custom-list star-list">
                {benefitsArray.map((benefit, index) => (
                  <li key={index}><FiAward className="list-icon" />{benefit}</li>
                ))}
              </ul>
            </div>
          )}
           <div className="course-section">
            <h2 className="section-title">Đối tượng học viên</h2>
            <p>{targetAudience}</p>
          </div>
        </div>

        <aside className="sidebar-course-column">
          <div className="sticky-sidebar-content">
            <div className="course-enroll-box">
              <h3 className="enroll-box-title">Đăng ký ngay!</h3>
              <p className="enroll-box-price">
                Học phí: <strong>{course.price ? (typeof course.price === 'number' ? `${(((parseFloat(course.price) || 0) * 1.25) * 1.10).toLocaleString('vi-VN')}` + ' VNĐ' : course.price) : "Đang cập nhật"}</strong>
              </p>
              {/* <p className="enroll-box-offer">Ưu đãi đặc biệt chỉ còn hôm nay!</p> */}
              <button className="cta-button enroll-now-button" onClick={handleEnroll} disabled={isEnrolling}>
                {isEnrolling ? 'Đang xử lý...' : `Tham Gia Khóa Học Ngay`}
              </button>
              {enrollmentError && (
                <p className="enrollment-error-message">
                  <FiAlertCircle /> {enrollmentError}
                </p>
              )}
              <ul className="enroll-box-assurances">
                <li><FiCheckCircle /> Truy cập trọn đời</li>
                <li><FiCheckCircle /> Học liệu chất lượng cao</li>
                <li><FiCheckCircle /> Hỗ trợ từ giảng viên</li>
              </ul>
            </div>

            <div className="teacher-info-box">
              <h3 className="teacher-box-title">Giảng viên</h3>
              {/* <img src={course.teacherInfo?.avatar || "https://via.placeholder.com/80"} alt={course.teacherInfo?.fullName} className="teacher-avatar" /> */}
              <h4>{course.teacherInfo?.fullName || "Chuyên gia Kinh Nghiệm"}</h4>
              <p>{course.teacherInfo?.bio || `Với nhiều năm kinh nghiệm trong lĩnh vực ${course.subject}, giảng viên sẽ mang đến cho bạn những kiến thức và kỹ năng thực tế nhất.`}</p>
              {/* <a href="#" className="teacher-profile-link">Xem thêm về giảng viên</a> */}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CourseDetail;