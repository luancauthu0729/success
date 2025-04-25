import './signup.css';
import { useEffect, useState } from 'react';
import axios from '../../utils/axios';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Signup = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const referralCodeFromURL = queryParams.get('referralCode');

  const [formData, setFormData] = useState({
    fname: '',
    lname: '',
    email: '',
    password: '',
    confirmpassword: '',
    instituteCode: '',
    isGuest: false,
    province: '',
    district: '',
    school: '',
    referralCode: referralCodeFromURL || '',
  });

  const [provinces, setProvinces] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [schools, setSchools] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    if (referralCodeFromURL) {
      setFormData(prev => ({ ...prev, referralCode: referralCodeFromURL }));
    }
  }, [referralCodeFromURL]);

  useEffect(() => {
    axios.get('/school/provinces')
      .then(res => setProvinces(res.data.provinces))
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    if (formData.province) {
      axios.get(`/school/districts/${encodeURIComponent(formData.province)}`)
        .then(res => {
          setDistricts(res.data.districts);
          setFormData(prev => ({
            ...prev,
            district: '',
            school: ''
          }));
          setSchools([]);
        })
        .catch(err => console.error(err));
    }
  }, [formData.province]);

  useEffect(() => {
    if (formData.district) {
      axios.get(`/school/by-district/${encodeURIComponent(formData.district)}`)
        .then(res => {
          setSchools(res.data.schools);
          setFormData(prev => ({
            ...prev,
            school: ''
          }));
        })
        .catch(err => console.error(err));
    }
  }, [formData.district]);

  const handleChange = e => {
    const { name, value, type, checked } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async e => {
    e.preventDefault();

    if (formData.password !== formData.confirmpassword) {
      toast.error("Passwords don't match");
      return;
    }
  
    try {
      await axios.post('/user/signup-student', formData);
      toast.success('Successfully Signed Up!');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Signup failed');
    }
  };

  return (
    <div className="login-section">
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="signup-container">
        <h2>Đăng Ký cho Học Sinh</h2>
        <form onSubmit={handleSubmit}>
          <input type="text" name="fname" placeholder="Họ" value={formData.fname} onChange={handleChange} required />
          <input type="text" name="lname" placeholder="Tên" value={formData.lname} onChange={handleChange} required />
          <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} required />
          <input
  type="tel"
  name="phonenumber"
  placeholder="Số Điện Thoại"
  value={formData.phonenumber}
  onChange={handleChange}
  required
  pattern="[0-9]{10,15}"
/>
          <input type="password" name="password" placeholder="Mật Khẩu" value={formData.password} onChange={handleChange} required />
          <input type="password" name="confirmpassword" placeholder="Nhập lại Mật Khẩu" value={formData.confirmpassword} onChange={handleChange} required />

          {/* Province Select */}
          <select name="province" value={formData.province} onChange={handleChange} required>
            <option value="">-- Chọn Tỉnh --</option>
            {provinces.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>

          {/* District Select */}
          <select name="district" value={formData.district} onChange={handleChange} disabled={!formData.province} required>
            <option value="">-- Chọn Huyện --</option>
            {districts.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>

          {/* School Select */}
          <select name="school" value={formData.school} onChange={handleChange} disabled={!formData.district} required>
            <option value="">-- Chọn Trường --</option>
            {schools.map((s, i) => (
              <option key={i} value={s}>{s}</option>
            ))}
          </select>

          <input type="text" name="referralCode" placeholder="Mã giới Thiệu (không bắt buộc)" value={formData.referralCode} onChange={handleChange} />

          <button type="submit">Đăng Ký</button>
        </form>
        <Link to="/login" className="accountnot">Bạn đã có tài khoản? Đăng nhập</Link>
      </div>
    </div>
  );
};

export default Signup;
