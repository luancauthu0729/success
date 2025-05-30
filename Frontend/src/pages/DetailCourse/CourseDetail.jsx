import React from 'react';
import './CourseDetail.css'; // Thêm file CSS để tạo giao diện đẹp
import { useLocation } from 'react-router-dom';
import axios from '../../utils/axios';
const CourseDetail = () => {
   const location = useLocation();
  const course = location.state?.course;
  const messages = [
    `Học ${course.subject} cho giỏi, mai mốt khỏi sợ đi chợ bị lừa.`,
    `${course.subject} không khó, khó là bạn chưa chịu học!`,
    `Học ${course.subject} hôm nay, thành công ngày mai.`,
    `Tương lai nằm trong tay bạn… và cả trong giờ ${course.subject}.`,
    `Học ${course.subject} để biết: đời không đơn giản như ta nghĩ!`,
    `Mai này đi làm, bạn sẽ thấy ${course.subject} không thừa đâu.`,
    `Học ${course.subject} – cứu cánh cho những ngày cuối tháng!`,
    `Học đi, ${course.subject} không học thì biết gì mà nói chuyện!`,
    `${course.subject} là chân ái, học đi kẻo lỡ.`,
    `Bỏ học ${course.subject} một ngày, lạc hậu 10 năm!`,
    `${course.subject} giúp bạn sống sót trong thế giới phức tạp này.`,
    `Học ${course.subject} là tự đầu tư cho chính mình!`,
    `Có ${course.subject} trong đầu, vào đời mới ngầu!`,
    `Học ${course.subject} để còn biết đúng sai phải trái.`,
    `${course.subject} – người bạn đồng hành không thể thiếu!`,
    `Học ${course.subject} để mốt làm sếp không bị cấp dưới lừa!`,
    `Chăm học ${course.subject}, mai này ngẩng cao đầu.`,
    `Học không vì điểm, học để không bị quê!`,
    `Đường dài mới biết ngựa hay, học nhiều mới biết ${course.subject} hay cỡ nào!`,
    `${course.subject} giúp ta hiểu đời, hiểu người, và cả… hóa đơn!`,
  ];
  return (
    <div className="course-detail-container">
      <div className="course-header">
        <h1 className="course-title">{course.title}</h1>
        <p className="course-subtitle">{messages[Math.floor(Math.random() * messages.length)]}</p>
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
