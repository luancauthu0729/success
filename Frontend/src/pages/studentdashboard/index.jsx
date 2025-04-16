import React, { useState, useEffect } from 'react';
import axios from '../../utils/axios';
import { Link, useNavigate } from 'react-router-dom';
import './studentdashboard.css';

const StudentDashboard = () => {
  const [classes, setClasses] = useState([]);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const [studentID, setStudentID] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState(0);
  // Hàm để lưu thông tin đã chỉnh sửa vào localStorage
  const handleSave = async() => {
    try {
       const response = await axios.put('/user',{ gender: gender, fname: name.split(' ')[0],lname:name.split(" ").slice(1).join(" ")}, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
     });    
     alert('Cập nhật Thành Công');
     fetchStudent();
    } catch (error) {
      alert('TĐã có Lỗi xảy ra!');
      setError('Failed to fetch categories');
    }
  };
  // const fetchCategories = async () => {
  //   try {
  //     const response = await axios.get('/categories/all', {
  //       headers: {
  //         Authorization: `Bearer ${localStorage.getItem('token')}`,
  //       },
  //     });
  //     setCategories(response.data);
  //     const res = await axios.get('/score');
  //     setScores(res.data);
  //   } catch (err) {
  //     setError('Failed to fetch categories');
  //   }
  // };
  const fetchClass = async () => {
    try {
      const response = await axios.get('/class/student', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      setClasses(response.data);
    } catch (err) {
      setError('Failed to fetch categories');
    }
  };
  const fetchStudent = async () => {
    try {
      const response = await axios.get('/user', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      // setStudent();
      setEmail(response.data.email)
      setGender(response.data.gender)
      setStudentID(response.data._id)
      setName(`${response.data.fname} ${response.data.lname}`)
    } catch (err) {
      setError('Failed to fetch categories');
    }
  };
  const handleCopy = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      alert('Đã sao chép vào clipboard!'); // Thông báo khi sao chép thành công
    }).catch(err => {
      alert('Không thể sao chép: ', err); // Thông báo nếu có lỗi
    });
  };
  useEffect(() => {
    // fetchCategories();
    fetchClass();
    fetchStudent();
  }, []);

  return (
    <div className="dashboard-container">
      <div className="dashboard-main">
        <h1 className="dashboard-title">📌 Student Dashboard</h1>
         
        <div className="dashboard-header">
          <h2>Chào Mừng, {localStorage.getItem('username')}</h2>
          {/* <h3>{localStorage.getItem('institute')}</h3> */}
          <p>Kiểm tra tiến độ, làm bài và bứt phá bảng xếp hạng!</p>
        </div>
        {/* <div className="my-quizzes my-quizzes-moblie">
          <h2>📚 Lớp Của Tôi</h2>
          {classes.length > 0 ? (
            <ul>
              {classes.map(classs => {
                return (
                  <li key={classs._id} className="canclickbtn"   onClick={() => {
                    navigate('/studentclass/' + classs._id);
                  }}>
                   {classs.className}
                    
                  </li>
                )
              })}
            </ul>
          ) : (
            <p>No quizzes available from your institute.</p>
          )}
        </div> */}
        <div className="dashboard-flex">
          {/* <section className="dashboard-card quizzes">
            <h2>🔥Bài Kiểm Tra Miễn Phí</h2>
            <ul>
              <li>🔬 Science Quiz</li>
              <li>➗ Math Quiz</li>
              <li>🧠 General Knowledge</li>s
              <Link to="/category" className="view-more">
                View all
              </Link>
            </ul>
          </section> */}

          {/* <section className="dashboard-card leaderboard">
            <h2>🏆 Leaderboard</h2>
            <p>See the top 10 from each quiz category</p>
            <Link to="/leaderboard" className="view-more">
              View Full Leaderboard
            </Link>
          </section> */}
 <section className="profile-container">
      <div className="profile-card">
        <h2>🎓 Thông Tin Sinh Viên</h2>
        <div className='profile-card-container'>
        <div className="profile-item">
          <label htmlFor="student-id">Mã Sinh Viên</label>
          <input 
            type="text" 
            id="student-id" 
            value={studentID} 
            disabled
            onChange={(e) => setStudentID(e.target.value)} 
            placeholder="Nhập Mã Sinh Viên"
          />
        </div>

        <div className="profile-item">
          <label htmlFor="name">Họ và Tên</label>
          <input 
            type="text" 
            id="name" 
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            placeholder="Nhập Họ và Tên"
          />
        </div>
        <div className="profile-item">
  <label htmlFor="gender">Giới Tính</label>
  <select
    id="gender"
    value={gender}  // Assuming student.gender is 0 for male, 1 for female, or any other representation
    onChange={(e) => setGender(e.target.value)} // Set gender with the value selected
  >
    <option value="0">Nam</option>
    <option value="1">Nữ</option>
    <option value="2">Khác</option>  {/* You can add other options if needed */}
  </select>
</div>
        <div className="profile-item">
          <label htmlFor="email">Email</label>
          <input 
            type="email" 
            id="email" 
            disabled
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            placeholder="Nhập Email"
          />
        </div>

        </div>
      

        <button className="save-btn" onClick={handleSave}>
          Lưu Thông Tin
        </button>
      </div>
    </section>
          <section className="dashboard-card leaderboard">
            <h2>🎁 Mã Giới Thiệu</h2>
            <h4>{ localStorage.getItem('myReferralCode')}</h4>
            <p>Dùng mã này để giới thiệu bạn bè</p>
            <button className="view-more" onClick={()=>{handleCopy(localStorage.getItem('myReferralCode'))}}>
      Nhấn để Copy
    </button>
    <button 
  className="view-more" 
  onClick={() => {
    const referralCode = localStorage.getItem('myReferralCode');
    const currentDomain = window.location.origin;
    const fullLink = `${currentDomain}/signup?referralCode=${referralCode}`;
    handleCopy(fullLink);  // Giả sử handleCopy là hàm sao chép vào clipboard
  }}
>
  Nhấn để Copy Link
</button>
   <h2>🎁 Mã Học Sinh</h2>
   <h4>{ localStorage.getItem('id')}</h4>
    <p>Dùng Mã này gửi cho giáo viên để được thêm vào lớp</p>
            <button className="view-more" onClick={()=>{handleCopy(localStorage.getItem('id'))}}>
      Nhấn để Copy
    </button> 
          </section>
        </div>

        <div className="my-quizzes">
          <h2>📚Lớp Của Tôi</h2>
          {classes.length > 0 ? (
            <ul>
              {classes.map(classs => {
                // const studentScore = scores.find(
                //   s =>
                //     s.category === quiz.category &&
                //     s.studentId === localStorage.getItem('id')
                // );

                return  (
                  <li
                    className="cannotclickbtn"
                    key={classs._id}
                    onClick={() => {
                      navigate('/studentclass/' + classs._id);
                    }}
                  >
                    {classs.className}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p>No quizzes available from your institute.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
