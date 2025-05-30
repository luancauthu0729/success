import React from 'react';
import './CourseDetail.css'; // Thêm file CSS để tạo giao diện đẹp
import { useLocation } from 'react-router-dom';
import axios from '../../utils/axios';
const CourseDetail = () => {
   const location = useLocation();
  const course = location.state?.course;
  return (
    <div className="course-detail-container">
      <div className="course-header">
        <h1 className="course-title">{course.title}</h1>
        <p className="course-subtitle">Học {course.subject} nhiều sau này tính tiền cho nhanh .</p>
      </div>

      <div className="course-image">
        <img 
          src={import.meta.env.VITE_API_BASE_URL_IMAGE+course.image} 
          alt="Course Thumbnail" 
          className="course-thumbnail"
        />
      </div>

      <div className="course-info">
        <div className="info-box">
          <h3 className="info-heading">Thông Tin Bộ Đề</h3>
          <p className="info-text"><strong>Thời gian:</strong> {course.timeframe}</p>
          <p className="info-text"><strong>Giảng viên:</strong> {course.teacherInfo.fullName}</p>
          <p className="info-text"><strong>Học phí:</strong> {course.price}</p>
        </div>

        <div className="info-box">
          <h3 className="info-heading">Mô Tả Khóa Học</h3>
          <p className="info-text">
            {course.description}
          </p>
        </div>

        <div className="info-box">
          <h3 className="info-heading">Lợi Ích</h3>
          <ul className="benefits-list">
            <li>  {course.benefits}</li>
        
          </ul>
        </div>
      </div>

      <div className="enroll-container">
        <button className="enroll-button" onClick={ async () => {
                 const token = localStorage.getItem('token');
          
                  if (!token) {
                    console.error('Token  is missing');
                    return;
                  }
          
                  const response = await axios.post(
                    `/prod/createpaymentcource`,{
                      amount:99000,
                      description:'',
                      classId:course._id,
                      instituteCode:course.instituteCode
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
                      }}>Đăng Ký Ngay</button>
      </div>
    </div>
  );
};

export default CourseDetail;
