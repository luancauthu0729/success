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
  const [school, setSchool] = useState('');
  const [province, setProvince] = useState('');
  const [district, setDistrict] = useState('');
  const [provinces, setProvinces] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [schools, setSchools] = useState([]);
  const [isFirstLoad, setIsFirstLoad] = useState(true);
  // Hàm để lưu thông tin đã chỉnh sửa vào localStorage
  const handleSave = async() => {
    try {
   
      if(!(provinces.length && school&& districts.length)){
        alert('Thiếu Dữ Liệu, vui lòng kiểm tra lại');
        return
      }
       const response = await axios.put('/user',{ province,school,district,gender: gender, fname: name.split(' ')[0],lname:name.split(" ").slice(1).join(" ")}, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
     });    
     alert('Cập nhật Thành Công');
    //  fetchStudent();
    window.location.reload();
    } catch (error) {
      alert('Đã có Lỗi xảy ra!');
      setError('Failed to fetch categories');
    }
  };
  useEffect(() => {
    axios.get('/school/provinces')
      .then(res => setProvinces(res.data.provinces))
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    if (province) {
      axios.get(`/school/districts/${encodeURIComponent(province)}`)
        .then(res => {
          setDistricts(res.data.districts);
          if (!isFirstLoad) {
            setSchool('');
            setDistrict(``)
            setSchools([]); // reset chỉ khi không phải lần đầu
          }
       
          // setDistrict(``)
       
        })
        .catch(err => console.error(err));
    }
  }, [province]);
  useEffect(() => {
    if (district) {
      axios.get(`/school/by-district/${encodeURIComponent(district)}`)
        .then(res => {
          if (!isFirstLoad) {
            setSchool(''); // reset chỉ khi không phải lần đầu
          }
          setIsFirstLoad(false);
          setSchools(res.data.schools);
        })
        .catch(err => console.error(err));
    }
  }, [district]);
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
      setSchool(`${response.data.school}`)
      setDistrict(`${response.data.district}`)
      setProvince(`${response.data.province}`)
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
          <h2>Chào Mừng, {name}</h2>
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
        <div className="profile-item">
          <label >Trường</label>
          <select name="school" value={school}onChange={(e) => setSchool(e.target.value)} disabled={!district} required>
            <option value="">-- Chọn Trường --</option>
            {schools.map((s, i) => (
              <option key={i} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="profile-item">
          <label >Huyện</label>
          <select name="district" value={district} onChange={(e) => setDistrict(e.target.value)}  disabled={!province} required>
            <option value="">-- Chọn Huyện --</option>
            {districts.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
        <div className="profile-item">
          <label >Tỉnh</label>
          <select name="province" value={province}   onChange={(e) => setProvince(e.target.value)}  required>
            <option value="">-- Chọn Tỉnh --</option>
            {provinces.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
   
        </div>
      

        <button className="save-btn" onClick={handleSave}>
          Lưu Thông Tin
        </button>
      </div>
    </section>
          <section className="dashboard-card leaderboard">
            {/* <h2>🎁 Mã Giới Thiệu</h2>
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
</button> */}
   <h2>🎁 Mã Học Sinh</h2>
   <h4>{ localStorage.getItem('id')}</h4>
    <p>Để được thêm vào lớp, sao chép Mã này gửi qua ZALO cho thầy cô:</p>
    <ul style={{ paddingLeft: '1.2rem' }}>
  <li>👨‍🏫 <strong>Thầy Thành Công:</strong> <span style={{ color: '#007bff' }}>0961.882.886</span></li>
  <li>👨‍🏫 <strong>Thầy Phan Hải:</strong> <span style={{ color: '#007bff' }}>0334.673.134</span></li>
  <li>👩‍🏫 <strong>Cô Hà Hương:</strong> <span style={{ color: '#007bff' }}>0865.069.119</span></li>
</ul>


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
