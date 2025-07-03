import React, { useState, useMemo, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from '../../utils/axios';
import { FiClock, FiUser, FiAlertCircle, FiCheckCircle, FiGift, FiTrendingUp, FiAward } from 'react-icons/fi';
import './CourseDetail.css';

const CourseDetail = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const course = location.state?.course;

  const [isEnrolling, setIsEnrolling] = useState(false);
  const [enrollmentError, setEnrollmentError] = useState(null);
  
  // State để lưu gói đã chọn. Mặc định là 'lifetime' để logic cũ hoạt động
  const [selectedPlan, setSelectedPlan] = useState('lifetime'); 

  const dynamicSubtitle = useMemo(() => {
    if (!course) return "Chào mừng bạn đến với chi tiết khóa học!";
    const messages = [
        `Đầu tư vào ${course.subject} là đầu tư cho tương lai của bạn.`,
        `Nâng tầm kỹ năng ${course.subject} của bạn lên một tầm cao mới.`,
        `Đừng bỏ lỡ cơ hội làm chủ ${course.subject} cùng chuyên gia hàng đầu.`
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  }, [course]);

  // Cập nhật lại giá trị mặc định của selectedPlan khi course thay đổi
  useEffect(() => {
    if (course) {
        // Ưu tiên chọn gói có sẵn, ví dụ gói tháng nếu có
        if (course.priceMonthly > 0) setSelectedPlan('monthly');
        else if (course.priceQuarterly > 0) setSelectedPlan('quarterly');
        else if (course.priceYearly > 0) setSelectedPlan('yearly');
        else if (course.price > 0) setSelectedPlan('lifetime');
    }
  }, [course]);


  if (!course) {
    return (
      <div className="course-detail-page error-container">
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

  const handleEnroll = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setEnrollmentError('Vui lòng đăng nhập để tiếp tục đăng ký.');
      return;
    }

    setIsEnrolling(true);
    setEnrollmentError(null);

    try {
      const response = await axios.post(
        `/prod/createpaymentcource`,
        {
          classId: course._id,
          instituteCode: course.instituteCode,
          plan: selectedPlan // Gửi plan đã chọn lên server
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data && response.data.link) {
        window.open(response.data.link, '_blank');
      } else {
        setEnrollmentError('Không thể tạo liên kết thanh toán. Vui lòng thử lại.');
      }
    } catch (error) {
      console.error('Enrollment failed:', error.response || error.message || error);
      setEnrollmentError(error.response?.data?.message || 'Quá trình đăng ký gặp sự cố.');
    } finally {
      setIsEnrolling(false);
    }
  };

  const benefitsArray = [];
  if (course.benefits) {
    if (typeof course.benefits === 'string') {
      benefitsArray.push(...course.benefits.split(/[;\n]+/).map(b => b.trim()).filter(b => b));
    } else if (Array.isArray(course.benefits)) {
      benefitsArray.push(...course.benefits.map(b => String(b).trim()).filter(b => b));
    }
  }

  const whatYouWillLearn = course.whatYouWillLearn || [
    `Kiến thức chuyên sâu về ${course.subject}`,
    "Kỹ năng thực chiến áp dụng ngay vào công việc",
    "Case studies và ví dụ thực tế",
    "Phương pháp học tập hiệu quả và tối ưu"
  ];

  const targetAudience = course.targetAudience || `Những ai muốn nâng cao kiến thức và kỹ năng về ${course.subject}, từ người mới bắt đầu đến người đã có kinh nghiệm muốn hệ thống hóa kiến thức.`;


  return (
    <div className="course-detail-page">
      <div className="course-hero-section">
        <div className="hero-content">
          <h1 className="course-main-title">{course.title}</h1>
          <p className="course-tagline">{dynamicSubtitle}</p>
          <div className="course-meta-short">
            <span><FiUser /> {course.teacherInfo?.fullName || "Chuyên gia hàng đầu"}</span>
            <span><FiClock /> {course.timeframe || "Linh hoạt"}</span>
            {course.rating && <span><FiAward /> {course.rating}/5 sao</span>}
          </div>
        </div>
        <div className="hero-image-container">
          <img
            src={import.meta.env.VITE_API_BASE_URL_IMAGE + course.image}
            alt={`Khóa học ${course.title}`}
            className="course-hero-image"
            onError={(e) => { e.target.onerror = null; e.target.src="https://via.placeholder.com/600x400.png?text=Hinh+Anh+Khoa+Hoc"; }}
          />
           {/* <div className="course-price-badge">
                {course.price ? (typeof course.price === 'number' ? (((parseFloat(course.price) || 0) * 1.25) * 1.10).toLocaleString('vi-VN') + ' VNĐ' : course.price) : "Liên hệ"}
            </div> */}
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
              <h3 className="enroll-box-title">Chọn Gói Đăng Ký</h3>
              
              <div className="plan-selector">
                  {course.priceMonthly > 0 && (
                    <label className={`plan-option ${selectedPlan === 'monthly' ? 'selected' : ''}`}>
                      <input type="radio" name="plan" value="monthly" checked={selectedPlan === 'monthly'} onChange={(e) => setSelectedPlan(e.target.value)} />
                      <span><strong>Theo Tháng:</strong>  {course.priceMonthly ? (typeof course.priceMonthly === 'number' ? (((parseFloat(course.priceMonthly) || 0) * 1.25) * 1.10).toLocaleString('vi-VN') + ' VNĐ' : course.priceMonthly) : "Liên hệ"}</span>
                    </label>
                  )}
                  {course.priceQuarterly > 0 && (
                     <label className={`plan-option ${selectedPlan === 'quarterly' ? 'selected' : ''}`}>
                      <input type="radio" name="plan" value="quarterly" checked={selectedPlan === 'quarterly'} onChange={(e) => setSelectedPlan(e.target.value)} />
                      <span><strong>Theo Quý:</strong>   {course.priceQuarterly ? (typeof course.priceQuarterly === 'number' ? (((parseFloat(course.priceQuarterly) || 0) * 1.25) * 1.10).toLocaleString('vi-VN') + ' VNĐ' : course.priceQuarterly) : "Liên hệ"}</span>
                    </label>
                  )}
                  {course.priceYearly > 0 && (
                    <label className={`plan-option ${selectedPlan === 'yearly' ? 'selected' : ''}`}>
                      <input type="radio" name="plan" value="yearly" checked={selectedPlan === 'yearly'} onChange={(e) => setSelectedPlan(e.target.value)} />
                      <span><strong>Theo Năm:</strong>   {course.priceYearly ? (typeof course.priceYearly === 'number' ? (((parseFloat(course.priceYearly) || 0) * 1.25) * 1.10).toLocaleString('vi-VN') + ' VNĐ' : course.priceYearly) : "Liên hệ"}</span>
                    </label>
                  )}
                  {course.price > 0 && (
                     <label className={`plan-option ${selectedPlan === 'lifetime' ? 'selected' : ''}`}>
                      <input type="radio" name="plan" value="lifetime" checked={selectedPlan === 'lifetime'} onChange={(e) => setSelectedPlan(e.target.value)} />
                      <span><strong>Vĩnh Viễn:</strong> {course.price ? (typeof course.price === 'number' ? (((parseFloat(course.price) || 0) * 1.25) * 1.10).toLocaleString('vi-VN') + ' VNĐ' : course.price) : "Liên hệ"}</span>
                    </label>
                  )}
              </div>

              <button className="cta-button" onClick={handleEnroll} disabled={isEnrolling || !selectedPlan}>
                {isEnrolling ? 'Đang xử lý...' : `Thanh Toán Ngay`}
              </button>
              {enrollmentError && (
                <p className="enrollment-error-message">
                  <FiAlertCircle /> {enrollmentError}
                </p>
              )}
              <ul className="enroll-box-assurances">
                <li><FiCheckCircle /> Truy cập theo gói đã chọn</li>
                <li><FiCheckCircle /> Học liệu chất lượng cao</li>
                <li><FiCheckCircle /> Hỗ trợ từ giảng viên</li>
              </ul>
            </div>

            <div className="teacher-info-box">
              <h3 className="teacher-box-title">Giảng viên</h3>
              <h4>{course.teacherInfo?.fullName || "Chuyên gia Kinh Nghiệm"}</h4>
              <p>{course.teacherInfo?.bio || `Với nhiều năm kinh nghiệm trong lĩnh vực ${course.subject}, giảng viên sẽ mang đến cho bạn những kiến thức và kỹ năng thực tế nhất.`}</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CourseDetail;