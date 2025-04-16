import React, { useState } from 'react';
import './CourseListPage.css'; // Import CSS file
import { useNavigate } from 'react-router-dom';

const CourseListPage = () => {
  const navigate = useNavigate();
  // Mảng các khóa học giả lập, thêm trường 'price' (giá khóa học)
  const courses = [
    { id: 1, name: 'Lập trình React', category: 'Lập trình', teacher: 'Nguyễn Văn A', students: 120, date: '2024-01-10', price: 500000 },
    { id: 2, name: 'Marketing số', category: 'Marketing', teacher: 'Trần Thị B', students: 80, date: '2024-02-15', price: 300000 },
    { id: 3, name: 'Quản lý dự án', category: 'Kinh doanh', teacher: 'Phan Minh C', students: 150, date: '2024-03-01', price: 0 },
    { id: 4, name: 'Dữ liệu lớn', category: 'Công nghệ', teacher: 'Lê Quang D', students: 200, date: '2024-04-05', price: 1000000 },
    { id: 5, name: 'Quản trị sản phẩm', category: 'Kinh doanh', teacher: 'Nguyễn Thị E', students: 90, date: '2024-01-20', price: 0 },
  ];

  const [filteredCourses, setFilteredCourses] = useState(courses);
  const [filter, setFilter] = useState({
    name: '',
    teacher: '',
    students: '',
    date: '',
    priceRange: '',
    free: false, // Lọc khóa học miễn phí
  });

  // Hàm lọc khóa học
  const handleFilterChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newFilter = {
      ...filter,
      [name]: type === 'checkbox' ? checked : value, // Xử lý checkbox và input khác
    };
    setFilter(newFilter);

    // Lọc khóa học dựa trên tất cả các tiêu chí
    setFilteredCourses(
      courses.filter(course =>
        (newFilter.name === '' || course.name.toLowerCase().includes(newFilter.name.toLowerCase())) &&
        (newFilter.teacher === '' || course.teacher.toLowerCase().includes(newFilter.teacher.toLowerCase())) &&
        (newFilter.students === '' || course.students >= parseInt(newFilter.students)) &&
        (newFilter.date === '' || course.date.includes(newFilter.date)) &&
        (newFilter.priceRange === '' || 
          (newFilter.priceRange === 'under500k' && course.price < 500000) ||
          (newFilter.priceRange === '500kto1m' && course.price >= 500000 && course.price <= 1000000) ||
          (newFilter.priceRange === 'above1m' && course.price > 1000000)
        ) &&
        (!newFilter.free || course.price === 0)  // Lọc theo khóa học miễn phí
      )
    );
  };

  return (  <div className="loading-container">
    <p className="loading-message">Coming Soon</p>
  </div>
    // <div className="course-list-page">
    //   {/* Các input lọc */}
    //   <div className="filters">
    //     <div className="filter-group">
    //       <input
    //         type="text"
    //         name="name"
    //         value={filter.name}
    //         onChange={handleFilterChange}
    //         placeholder="Tên khóa học..."
    //         className="filter-input"
    //       />
    //       <input
    //         type="text"
    //         name="teacher"
    //         value={filter.teacher}
    //         onChange={handleFilterChange}
    //         placeholder="Tên giáo viên..."
    //         className="filter-input"
    //       />
    //     </div>

    //     <div className="filter-group">
    //       <select
    //         name="students"
    //         value={filter.students}
    //         onChange={handleFilterChange}
    //         className="filter-select"
    //       >
    //         <option value="">Số lượng học sinh</option>
    //         <option value="50">Dưới 50</option>
    //         <option value="100">Dưới 100</option>
    //         <option value="150">Dưới 150</option>
    //         <option value="200">Dưới 200</option>
    //       </select>
    //       <input
    //         type="date"
    //         name="date"
    //         value={filter.date}
    //         onChange={handleFilterChange}
    //         className="filter-input"
    //       />
    //     </div>

    //     {/* Lọc theo khoảng giá (Giá từ - Giá đến) */}
    //     <div className="filter-group-select">
    //       <select
    //         name="priceRange"
    //         value={filter.priceRange}
    //         onChange={handleFilterChange}
    //         className="filter-select"
    //       >
    //         <option value="">Chọn khoảng giá</option>
    //         <option value="under500k">Dưới 500,000 VND</option>
    //         <option value="500kto1m">Từ 500,000 VND đến 1,000,000 VND</option>
    //         <option value="above1m">Trên 1,000,000 VND</option>
    //       </select>
    //       <label className="free-course-label">
    //         <input
    //           type="checkbox"
    //           name="free"
    //           checked={filter.free}
    //           onChange={handleFilterChange}
    //           className="filter-checkbox"
    //         />
    //         Khóa học miễn phí
    //       </label>
    //     </div>

    //     {/* Thêm phần lọc theo khóa học miễn phí */}
    //     {/* <div className="filter-group">
        
    //     </div> */}
    //   </div>

    //   {/* Hiển thị danh sách khóa học đã lọc */}
    //   <div className="course-list">
    //     {filteredCourses.length > 0 ? (
    //       filteredCourses.map(course => (
    //         <div key={course.id} className="course-card" onClick={()=>{
    //           navigate('/detailcourse')
    //         }}>
    //           <h3 className="course-name">{course.name}</h3>
    //           <p className="course-category">{course.category}</p>
    //           <p className="course-teacher"><strong>Giáo viên:</strong> {course.teacher}</p>
    //           <p className="course-students"><strong>Số lượng học sinh:</strong> {course.students}</p>
    //           <p className="course-date"><strong>Ngày phát hành:</strong> {course.date}</p>
    //           <p className="course-price"><strong>Giá khóa học:</strong> {course.price === 0 ? 'Miễn phí' : `${course.price} VND`}</p>
    //         </div>
    //       ))
    //     ) : (
    //       <p className="no-results">Không có khóa học nào phù hợp.</p>
    //     )}
    //   </div>
    // </div>
  );
};

export default CourseListPage;
