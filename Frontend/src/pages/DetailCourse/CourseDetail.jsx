import React from 'react';
import './CourseDetail.css'; // Thêm file CSS để tạo giao diện đẹp

const CourseDetail = () => {
  return (
    <div className="course-detail-container">
      <div className="course-header">
        <h1 className="course-title">Đề Toán - Từ Cơ Bản đến Mất Gốc</h1>
        <p className="course-subtitle">Học Toán nhiều sau này tính tiền cho nhanh .</p>
      </div>

      <div className="course-image">
        <img 
          src="https://vuuxuanhao.com/wp-content/uploads/2025/02/AI-Animation-System.jpg" 
          alt="Course Thumbnail" 
          className="course-thumbnail"
        />
      </div>

      <div className="course-info">
        <div className="info-box">
          <h3 className="info-heading">Thông Tin Bộ Đề</h3>
          <p className="info-text"><strong>Thời gian:</strong> 15 đề (3 đề/tuần)</p>
          <p className="info-text"><strong>Giảng viên:</strong> Nguyễn Văn Dốt Toán</p>
          <p className="info-text"><strong>Học phí:</strong> 50.000 VNĐ</p>
        </div>

        <div className="info-box">
          <h3 className="info-heading">Mô Tả Khóa Học</h3>
          <p className="info-text">
            Bộ Đề này sẽ giúp bạn làm quen với những khái niệm cơ bản của Toán, từ đó nâng cao kỹ năng để giải những bài toán phức tạp. 
            Chúng tôi sẽ cùng bạn tìm hiểu về ... và rất nhiều kỹ thuật khác.
          </p>
        </div>

        <div className="info-box">
          <h3 className="info-heading">Lợi Ích</h3>
          <ul className="benefits-list">
            <li>Được GV support tận răng</li>
        
          </ul>
        </div>
      </div>

      <div className="enroll-container">
        <button className="enroll-button">Đăng Ký Ngay</button>
      </div>
    </div>
  );
};

export default CourseDetail;
