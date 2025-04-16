import './signup.css';
import { useEffect, useState } from 'react';
import axios from '../../utils/axios';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Signup = () => {
  const location = useLocation(); // Lấy thông tin location từ React Router
  const queryParams = new URLSearchParams(location.search); // Lấy query params từ URL
  const referralCodeFromURL = queryParams.get('referralCode'); // Lấy giá trị referralCode từ URL

  const [formData, setFormData] = useState({
    fname: '',
    lname: '',
    email: '',
    password: '',
    confirmpassword: '',
    instituteCode: '',
    isGuest: false,
    school: '',
    referralCode: referralCodeFromURL || '', // Set giá trị referralCode từ query param (nếu có)
  });

  const navigate = useNavigate();

  useEffect(() => {
    if (referralCodeFromURL) {
      setFormData(prevState => ({
        ...prevState,
        referralCode: referralCodeFromURL,
      }));
    }
  }, [referralCodeFromURL]);

  const handleChange = e => {
    const { name, value, type, checked } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async e => {
    e.preventDefault();

    // if (!formData.isGuest && !formData.instituteCode) {
    //   toast.error('Institute Code is required for student signup.');
    //   return;
    // }

    if (formData.password !== formData.confirmpassword) {
      toast.error("Passwords don't match");
      return;
    }

    try {
      await axios.post('/user/signup-student', formData);
      toast.success('Successfully Signed Up!');

      setTimeout(() => {
        navigate('/login');
      }, 2000);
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
          <input
            type="text"
            name="fname"
            placeholder="Họ"
            value={formData.fname}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="lname"
            placeholder="Tên"
            value={formData.lname}
            onChange={handleChange}
            required
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Mật Khẩu"
            value={formData.password}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="confirmpassword"
            placeholder="Nhập lại Mật Khẩu"
            value={formData.confirmpassword}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="school"
            placeholder="THCS Hồi Đó"
            value={formData.school}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="referralCode"
            placeholder="Mã giới Thiệu (không bắt buộc)"
            value={formData.referralCode}
            onChange={handleChange}
            // required
          />
          {/* {!formData.isGuest && (
            <input
              type="text"
              name="instituteCode"
              placeholder="Institute Code"
              value={formData.instituteCode}
              onChange={handleChange}
              required
            />
          )} */}
          {/* <label className="checkbox-label">
            <input
              type="checkbox"
              name="isGuest"
              checked={formData.isGuest}
              onChange={handleChange}
            />
            Sign up as a Guest
          </label> */}
          <button type="submit">Đăng Ký</button>
        </form>
        <Link to="/login" className="accountnot">
          Bạn đã có tài khoản? Đăng nhập
        </Link>
      </div>
    </div>
  );
};

export default Signup;
