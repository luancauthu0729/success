import React, { useState, useEffect, useMemo } from 'react';
import './CourseListPage.css';
import { useNavigate } from 'react-router-dom';
import axios from '../../utils/axios';
// import Spinner from '../../components/Spinner/Spinner'; // Nếu có

// GIẢ SỬ BẠN DÙNG FONT AWESOME (cần cài đặt: npm install @fortawesome/react-fontawesome @fortawesome/free-solid-svg-icons)
// import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
// import { faSearch, faChalkboardTeacher, faUsers, faCalendarAlt, faTag, faGift, faBook, faDollarSign, faSadTear, faSortAmountDown, faSortAmountUp, faSortAlphaDown, faClock } from '@fortawesome/free-solid-svg-icons';
// Nếu không dùng FontAwesome, bạn có thể tìm SVG icons và nhúng trực tiếp hoặc dùng thư viện khác.
// Dưới đây sẽ dùng placeholder text cho icon nếu không có FontAwesome

const CourseListPage = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    name: '',
    teacher: '',
    students: '',
    priceRange: '',
    free: false,
  });
  const [sortOption, setSortOption] = useState('dateNewest'); // Mặc định mới nhất
  const [currentPage, setCurrentPage] = useState(1);
  const coursesPerPage = 6; // Hoặc 8, 9 tùy layout

  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true);
      try {
        const response = await axios.get('/class/course', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
        setCourses(response.data || []);
      } catch (error) {
        console.error('Lỗi khi lấy dữ liệu khóa học:', error);
        setCourses([]);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  const handleFilterChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFilter(prevFilter => ({
      ...prevFilter,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setCurrentPage(1);
  };

  const handleSortChange = (e) => {
    setSortOption(e.target.value);
    setCurrentPage(1);
  };

  const processedCourses = useMemo(() => {
    let tempCourses = courses.filter(course =>
      (filter.name === '' || course.className.toLowerCase().includes(filter.name.toLowerCase())) &&
      (filter.teacher === '' || (course.teacherInfo && course.teacherInfo.fullName.toLowerCase().includes(filter.teacher.toLowerCase()))) &&
      (filter.students === '' || course.numberStudent >= parseInt(filter.students)) &&
      (filter.priceRange === '' ||
        (filter.priceRange === 'under500k' && course.price < 500000) ||
        (filter.priceRange === '500kto1m' && course.price >= 500000 && course.price <= 1000000) ||
        (filter.priceRange === 'above1m' && course.price > 1000000)
      ) &&
      (!filter.free || course.price === 0)
    );

    switch (sortOption) {
      case 'priceAsc':
        tempCourses.sort((a, b) => a.price - b.price);
        break;
      case 'priceDesc':
        tempCourses.sort((a, b) => b.price - a.price);
        break;
      case 'nameAsc':
        tempCourses.sort((a, b) => a.className.localeCompare(b.className));
        break;
      case 'dateNewest': // Mặc định
      default:
        tempCourses.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
    }
    return tempCourses;
  }, [courses, filter, sortOption]);

  const indexOfLastCourse = currentPage * coursesPerPage;
  const indexOfFirstCourse = indexOfLastCourse - coursesPerPage;
  const currentCourses = processedCourses.slice(indexOfFirstCourse, indexOfLastCourse);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  if (loading) {
    return (
      <div className="course-list-page" style={{ textAlign: 'center', fontSize: '20px', padding: '50px' }}>
        {/* <Spinner /> Hoặc: */}
        <p>Đang tải danh sách khóa học...</p> {/* Có thể thêm spinner CSS tại đây */}
      </div>
    );
  }

  return (
    <div className="course-list-page">
      <h1 className="page-title">Khám Phá Các Khóa Học</h1>
      
      <div className="filters-sort-container">
        <div className="filters">
          <div className="filter-group"> {/* Group này có thể để các input full width trên mobile và tự co giãn trên desktop */}
            <input
              type="text"
              name="name"
              value={filter.name}
              onChange={handleFilterChange}
              placeholder="Tìm theo tên khóa học..." // Thay icon placeholder
              className="filter-input"
            />
            <input
              type="text"
              name="teacher"
              value={filter.teacher}
              onChange={handleFilterChange}
              placeholder="Tìm theo tên giáo viên..." // Thay icon placeholder
              className="filter-input"
            />
          </div>

          <div className="filter-group-row"> {/* Group này sẽ cố gắng nằm trên 1 hàng ở desktop */}
            <select
              name="students"
              value={filter.students}
              onChange={handleFilterChange}
              className="filter-select"
            >
              <option value="">Số lượng học viên</option> {/* Thay icon placeholder */}
              <option value="10">10+ học viên</option>
              <option value="50">50+ học viên</option>
              <option value="100">100+ học viên</option>
              <option value="150">150+ học viên</option>
            </select>
            <select
              name="priceRange"
              value={filter.priceRange}
              onChange={handleFilterChange}
              className="filter-select"
            >
              <option value="">Chọn khoảng giá</option> {/* Thay icon placeholder */}
              <option value="under500k">Dưới 500,000 VND</option>
              <option value="500kto1m">500,000 - 1,000,000 VND</option>
              <option value="above1m">Trên 1,000,000 VND</option>
            </select>
               <div className="sort-container">
          <label htmlFor="sort-select">
            {/* <FontAwesomeIcon icon={faSortAmountDown} /> */} {/* Icon thật */}
            Sắp xếp theo:
          </label>
          <select id="sort-select" value={sortOption} onChange={handleSortChange} className="filter-select">
            <option value="dateNewest">Mới nhất</option>
            <option value="nameAsc">Tên A-Z</option>
            <option value="priceAsc">Giá tăng dần</option>
            <option value="priceDesc">Giá giảm dần</option>
          </select>
        </div>
            <label className="free-course-label">
              <input
                type="checkbox"
                name="free"
                checked={filter.free}
                onChange={handleFilterChange}
                className="filter-checkbox"
              />
              {/* <FontAwesomeIcon icon={faGift} className="icon" /> */} {/* Icon thật */}
              <span className="icon">🎁</span> Khóa học miễn phí
            </label>
          </div>
        </div>

     
      </div>

      {currentCourses.length > 0 ? (
        <>
          <div className="course-list">
            {currentCourses.map(course => (
              <div key={course._id || course.id} className="course-card" onClick={() => navigate(`/detailcourse/${course._id}`, { state: { course } })}>
                <div className="course-image-container">
                  <img 
                    src={course.image ? (import.meta.env.VITE_API_BASE_URL_IMAGE + course.image) : 'https://via.placeholder.com/350x200?text=No+Image'} 
                    alt={course.className} 
                    className="course-image" 
                    onError={(e) => { e.target.onerror = null; e.target.src='https://via.placeholder.com/350x200?text=Image+Error'; }} // Fallback nếu link ảnh lỗi
                  />
                </div>
                <div className="course-card-content">
                  <p className="course-category">
                    {/* <FontAwesomeIcon icon={faBook} className="icon" /> */} {/* Icon thật */}
                    <span className="icon">📚</span> {course.subject || 'Chưa phân loại'}
                  </p>
                  <h3 className="course-name">{course.className}</h3>
                  
                  <p className="course-info-item">
                    {/* <FontAwesomeIcon icon={faChalkboardTeacher} className="icon" /> */} {/* Icon thật */}
                    <span className="icon">👨‍🏫</span> <strong>Giáo viên:</strong> {course.teacherInfo?.fullName || 'Đang cập nhật'}
                  </p>
                  <p className="course-info-item">
                    {/* <FontAwesomeIcon icon={faUsers} className="icon" /> */} {/* Icon thật */}
                    <span className="icon">👥</span> <strong>Học viên:</strong> {course.numberStudent || 0}
                  </p>
                  <p className="course-info-item">
                    {/* <FontAwesomeIcon icon={faCalendarAlt} className="icon" /> */} {/* Icon thật */}
                    <span className="icon">📅</span> <strong>Phát hành:</strong> {course.createdAt ? new Date(course.createdAt).toLocaleDateString('vi-VN') : 'Đang cập nhật'}
                  </p>
                  <p className={`course-price ${course.price === 0 ? 'free' : ''}`}>
                    {/* <FontAwesomeIcon icon={course.price === 0 ? faGift : faDollarSign} className="icon" /> */} {/* Icon thật */}
                    <span className="icon">{course.price === 0 ? '🎁' : '💰'}</span>
                    {course.price === 0 ? 'Miễn phí' : `${(((parseFloat(course.price) || 0) * 1.25) * 1.10).toLocaleString('vi-VN')} VND`}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <Pagination
            coursesPerPage={coursesPerPage}
            totalCourses={processedCourses.length}
            paginate={paginate}
            currentPage={currentPage}
          />
        </>
      ) : (
        <div className="no-results">
          {/* <FontAwesomeIcon icon={faSadTear} className="icon" /> */} {/* Icon thật */}
          <span className="icon" style={{fontSize: '48px', display: 'block', marginBottom: '15px'}}>😕</span>
          <h2>Không tìm thấy khóa học phù hợp!</h2>
          <p>Vui lòng thử thay đổi bộ lọc hoặc tìm kiếm với từ khóa khác.</p>
        </div>
      )}
    </div>
  );
};

const Pagination = ({ coursesPerPage, totalCourses, paginate, currentPage }) => {
  const pageNumbers = [];
  for (let i = 1; i <= Math.ceil(totalCourses / coursesPerPage); i++) {
    pageNumbers.push(i);
  }

  if (pageNumbers.length <= 1) return null;

  return (
    <nav className="pagination-container">
      <ul className="pagination">
        {pageNumbers.map(number => (
          <li key={number} className={`page-item ${currentPage === number ? 'active' : ''}`}>
            <button onClick={() => paginate(number)} className="page-link">
              {number}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default CourseListPage;