import React, { useState, useEffect } from 'react';
import './CourseListPage.css';
import { useNavigate } from 'react-router-dom';
import axios from '../../utils/axios';

const CourseListPage = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [filter, setFilter] = useState({
    name: '',
    teacher: '',
    students: '',
    date: '',
    priceRange: '',
    free: false,
  });

  // Gọi API để lấy danh sách khóa học
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axios.get('/class/course', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      }); // Thay bằng URL thật
        setCourses(response.data);
        setFilteredCourses(response.data);
      } catch (error) {
        console.error('Lỗi khi lấy dữ liệu khóa học:', error);
      }
    };

    fetchCourses();
  }, []);

  // Hàm lọc khi có thay đổi input
  const handleFilterChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newFilter = {
      ...filter,
      [name]: type === 'checkbox' ? checked : value,
    };
    setFilter(newFilter);

    // Lọc dữ liệu theo tiêu chí
    const filtered = courses.filter(course =>
      (newFilter.name === '' || course.className.toLowerCase().includes(newFilter.name.toLowerCase())) &&
      (newFilter.teacher === '' || course.teacherInfo.fullName.toLowerCase().includes(newFilter.teacher.toLowerCase())) &&
      (newFilter.students === '' || course.numberStudent >= parseInt(newFilter.students)) &&
      // (newFilter.date === '' || course.createdAt.includes(newFilter.date)) &&
      (newFilter.priceRange === '' || 
        (newFilter.priceRange === 'under500k' && course.price < 500000) ||
        (newFilter.priceRange === '500kto1m' && course.price >= 500000 && course.price <= 1000000) ||
        (newFilter.priceRange === 'above1m' && course.price > 1000000)
      ) &&
      (!newFilter.free || course.price === 0)
    );

    setFilteredCourses(filtered);
  };

  return (
    <div className="course-list-page">
      <div className="filters">
        <div className="filter-group">
          <input
            type="text"
            name="name"
            value={filter.name}
            onChange={handleFilterChange}
            placeholder="Tên khóa học..."
            className="filter-input"
          />
          <input
            type="text"
            name="teacher"
            value={filter.teacher}
            onChange={handleFilterChange}
            placeholder="Tên giáo viên..."
            className="filter-input"
          />
               <select
            name="students"
            value={filter.students}
            onChange={handleFilterChange}
            className="filter-select"
          >
            <option value="">Số lượng học sinh</option>
            <option value="50">Dưới 50</option>
            <option value="100">Dưới 100</option>
            <option value="150">Dưới 150</option>
            <option value="200">Dưới 200</option>
          </select>
        </div>

        <div className="filter-group">
     
          {/* <input
            type="date"
            name="date"
            value={filter.date}
            onChange={handleFilterChange}
            className="filter-input"
          /> */}
        </div>

        <div className="filter-group-select">
          <select
            name="priceRange"
            value={filter.priceRange}
            onChange={handleFilterChange}
            className="filter-select"
          >
            <option value="">Chọn khoảng giá</option>
            <option value="under500k">Dưới 500,000 VND</option>
            <option value="500kto1m">Từ 500,000 đến 1,000,000 VND</option>
            <option value="above1m">Trên 1,000,000 VND</option>
          </select>
          <label className="free-course-label">
            <input
              type="checkbox"
              name="free"
              checked={filter.free}
              onChange={handleFilterChange}
              className="filter-checkbox"
            />
            Khóa học miễn phí
          </label>
        </div>
      </div>

      <div className="course-list">
        {filteredCourses.length > 0 ? (
          filteredCourses.map(course => (
            <div key={course.id} className="course-card" onClick={() => navigate(`/detailcourse/${course._id}`, { state: { course } })}>
              <h3 className="course-name">{course.className}</h3>
              <p className="course-category">{course.subject}</p>
              <p className="course-teacher"><strong>Giáo viên:</strong> {course.teacherInfo.fullName}</p>
              <p className="course-students"><strong>Số lượng học sinh:</strong> {course.numberStudent}</p>
              <p className="course-date"><strong>Ngày phát hành:</strong>   {new Date(course.createdAt).toLocaleDateString('vi-VN')}</p>
              <p className="course-price"><strong>Giá khóa học:</strong> {course.price === 0 ? 'Miễn phí' : `${course.price.toLocaleString()} VND`}</p>
            </div>
          ))
        ) : (
          <p className="no-results">Không có khóa học nào phù hợp.</p>
        )}
      </div>
    </div>
  );
};

export default CourseListPage;
