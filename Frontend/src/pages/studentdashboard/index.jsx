import React, { useState, useEffect } from 'react';
import axios from '../../utils/axios'; // Assuming this path is correct
import { Link, useNavigate } from 'react-router-dom';
import './studentdashboard.css';
import JoinClassWithCode from "../../components/JoinClassWithCode/JoinClassWithCode";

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

  const handleSave = async () => {
    try {
      if (!(provinces.length && school && districts.length && province && district)) { // Added province and district check
        alert('Thiếu Dữ Liệu, vui lòng điền đầy đủ thông tin Tỉnh/Huyện/Trường.');
        return;
      }
      const response = await axios.put('/user', {
        province,
        school,
        district,
        gender: gender, // Ensure gender is sent as a number if your backend expects it
        fname: name.split(' ')[0],
        lname: name.split(" ").slice(1).join(" ")
      }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      alert('Cập nhật Thành Công');
      // fetchStudent(); // Consider updating state directly instead of reload if possible
      window.location.reload();
    } catch (error) {
      alert('Đã có Lỗi xảy ra!');
      setError('Failed to update student information');
      console.error("Error updating student info:", error);
    }
  };

  useEffect(() => {
    axios.get('/school/provinces')
      .then(res => setProvinces(res.data.provinces))
      .catch(err => {
        console.error("Failed to fetch provinces:", err);
        setError('Failed to fetch provinces');
      });
  }, []);

  useEffect(() => {
    if (province) {
      axios.get(`/school/districts/${encodeURIComponent(province)}`)
        .then(res => {
          setDistricts(res.data.districts);
          if (!isFirstLoad) {
            setSchool('');
            setDistrict('');
            setSchools([]);
          }
        })
        .catch(err => {
            console.error("Failed to fetch districts:", err);
            setError('Failed to fetch districts');
        });
    } else {
      // Reset districts and schools if province is cleared
      setDistricts([]);
      setSchools([]);
      setDistrict('');
      setSchool('');
    }
  }, [province, isFirstLoad]); // Added isFirstLoad to dependency array

  useEffect(() => {
    if (district) {
      axios.get(`/school/by-district/${encodeURIComponent(district)}`)
        .then(res => {
          setSchools(res.data.schools);
          if (!isFirstLoad) {
            setSchool('');
          }
          setIsFirstLoad(false);
        })
        .catch(err => {
            console.error("Failed to fetch schools:", err);
            setError('Failed to fetch schools');
        });
    } else {
        // Reset schools if district is cleared
        setSchools([]);
        setSchool('');
    }
  }, [district, isFirstLoad]); // Added isFirstLoad to dependency array

  const fetchClass = async () => {
    try {
      const response = await axios.get('/class/student', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      setClasses(response.data);
    } catch (err) {
      setError('Failed to fetch classes');
      console.error("Failed to fetch classes:", err);
    }
  };

  const fetchStudent = async () => {
    try {
      const response = await axios.get('/user', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      setEmail(response.data.email);
      setGender(String(response.data.gender)); // Ensure gender is a string for select value
      setStudentID(response.data._id);
      setName(`${response.data.fname} ${response.data.lname}`);
      setProvince(response.data.province || ''); // Set to empty string if null/undefined
      setDistrict(response.data.district || ''); // Set to empty string if null/undefined
      setSchool(response.data.school || '');   // Set to empty string if null/undefined
      setIsFirstLoad(true); // Set to true initially, will be set to false after first school load
    } catch (err) {
      setError('Failed to fetch student data');
      console.error("Failed to fetch student data:", err);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      alert('Đã sao chép vào clipboard!');
    }).catch(err => {
      alert('Không thể sao chép: ' + err);
    });
  };

  // Function to handle successful class join and refresh the class list
  const handleClassJoined = (newClass) => {
    alert(`Chúc mừng! Bạn đã tham gia lớp "${newClass.className}".`);
    fetchClass(); // Refresh the class list without reloading the page
  };


  useEffect(() => {
    fetchStudent();
    fetchClass();
  }, []);
  
  // Effect to ensure setIsFirstLoad is reset correctly after initial data load and subsequent updates
  useEffect(() => {
    if (province && district && school && isFirstLoad) {
        // This implies initial data has been loaded and set.
        // Any interaction changing province/district should have isFirstLoad as false.
        // To allow school to be pre-filled AND districts/schools to reload on change,
        // we might need a more nuanced state for "initial population" vs "user interaction".
        // For now, setting it to false once initial dependent data (schools) might be loaded.
        if (schools.length > 0 || (districts.length > 0 && !school)) { // Heuristic: if schools are loaded or districts are loaded (and school might be pending)
             setIsFirstLoad(false);
        }
    }
  }, [province, district, school, schools, districts, isFirstLoad]);


  return (
    // Changed class name for better scoping
    <div className="student-dashboard-container">
      <div className="student-dashboard-main">
        <h1 className="student-dashboard-title">📌 Student Dashboard</h1>
        
        <div className="student-dashboard-header">
          <h2>Chào Mừng, {name}</h2>
          <p>Kiểm tra tiến độ, làm bài và bứt phá bảng xếp hạng!</p>
        </div>

        {error && <p className="error-message">Error: {error}</p>}

        <div className="student-dashboard-flex">
          <section className="student-profile-container">
            <div className="student-profile-card">
              <h2>🎓 Thông Tin Sinh Viên</h2>
              <div className='student-profile-card-grid'> {/* Renamed for clarity */}
                <div className="student-profile-item">
                  <label htmlFor="student-id">Mã Sinh Viên</label>
                  <input 
                    type="text" 
                    id="student-id" 
                    value={studentID} 
                    disabled
                    readOnly // Prefer readOnly for disabled inputs that are not meant to be submitted
                    placeholder="Mã Sinh Viên"
                  />
                </div>

                <div className="student-profile-item">
                  <label htmlFor="name">Họ và Tên</label>
                  <input 
                    type="text" 
                    id="name" 
                    value={name} 
                    onChange={(e) => setName(e.target.value)} 
                    placeholder="Nhập Họ và Tên"
                  />
                </div>

                <div className="student-profile-item">
                  <label htmlFor="gender">Giới Tính</label>
                  <select
                    id="gender"
                    value={gender} 
                    onChange={(e) => setGender(e.target.value)}
                  >
                    <option value="0">Nam</option>
                    <option value="1">Nữ</option>
                    <option value="2">Khác</option>
                  </select>
                </div>

                <div className="student-profile-item">
                  <label htmlFor="email">Email</label>
                  <input 
                    type="email" 
                    id="email" 
                    disabled
                    readOnly
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    placeholder="Nhập Email"
                  />
                </div>
                
                <div className="student-profile-item">
                  <label htmlFor="province">Tỉnh</label>
                  <select id="province" name="province" value={province} onChange={(e) => { setProvince(e.target.value); setIsFirstLoad(false); }} required>
                    <option value="">-- Chọn Tỉnh --</option>
                    {provinces.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                <div className="student-profile-item">
                  <label htmlFor="district">Huyện</label>
                  <select id="district" name="district" value={district} onChange={(e) => { setDistrict(e.target.value); setIsFirstLoad(false); }} disabled={!province} required>
                    <option value="">-- Chọn Huyện --</option>
                    {districts.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                
                <div className="student-profile-item student-profile-item-full-width"> {/* Spans full width */}
                  <label htmlFor="school">Trường</label>
                  <select id="school" name="school" value={school} onChange={(e) => setSchool(e.target.value)} disabled={!district} required>
                    <option value="">-- Chọn Trường --</option>
                    {schools.map((s, i) => (
                      <option key={i} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
              <button className="student-profile-save-btn" onClick={handleSave}>
                Lưu Thông Tin
              </button>
            </div>
          </section>

     <section className="student-dashboard-card student-referral-card">
    <h2>🎁 Mã Học Sinh</h2>
    <h4 className="referral-code">{localStorage.getItem('id')}</h4>
     <button className="student-dashboard-view-more-btn" onClick={()=>{handleCopy(localStorage.getItem('id'))}}>
      Nhấn để Copy Mã
    </button>
    {/* <p>Để được thêm vào lớp, sao chép Mã này gửi qua ZALO OA của chúng tôi:</p> */}
    <ul className="teacher-contacts">
      <li>🌟 **Tham gia Zalo OA Để Nhận nhiều 🎁!** 🌟</li>
      <li><a href="https://zalo.me/4446547837954722247" target="_blank" rel="noopener noreferrer">👉 Nhấn vào đây để liên hệ Zalo OA ngay! 👈</a></li>
      <li>
        <p>Hoặc quét mã QR Zalo OA:</p>
        {/* Thêm ảnh mã QR Zalo OA tại đây. Bạn cần tạo mã QR Zalo OA của mình và tải lên. */}
        <img src="qr_zalo.png" alt="Mã QR Zalo OA" style={{ maxWidth: '150px', height: 'auto', display: 'block', margin: '10px auto' }} />
      </li>
    </ul>
   
</section>
        </div>

        {/* --- SECTION FOR MY CLASSES & JOIN CLASS --- */}
        <div className="student-my-classes">
          <h2>📚 Lớp Của Tôi</h2>
          
          {/* Join class component is placed here, before the list of classes */}
          <JoinClassWithCode onClassJoined={handleClassJoined} />

          {classes.length > 0 ? (
            <ul>
              {classes.map(classs => (
                <li
                  className="class-list-item" // Renamed from cannotclickbtn
                  key={classs._id}
                  onClick={() => {
                    navigate('/studentclass/' + classs._id);
                  }}
                  tabIndex={0} // Make it focusable
                  onKeyPress={(e) => { if(e.key === 'Enter') navigate('/studentclass/' + classs._id);}} // Accessibility
                >
                  {classs.className}
                </li>
              ))}
            </ul>
          ) : (
            <p>Bạn chưa tham gia lớp học nào.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
