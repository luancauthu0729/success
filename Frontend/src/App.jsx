import React, { useEffect, useState } from 'react';
import './App.css';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import '@fortawesome/fontawesome-free/css/all.min.css';
import NavDropdown from 'react-bootstrap/NavDropdown';
import Home from './pages/Home';
import Quiz from './pages/Quiz';
import Category from './pages/Category';
import Result from './pages/Result';
import Leaderboard from './pages/Leaderboard';
import Signup from './pages/signup';
import Login from './pages/login';
import { checkToken } from './utils/check-token';
import PrivateRoute from './components/PrivateRoute';
import StudentDashboard from './pages/studentdashboard';
import TeacherLogin from './pages/teacherlogin';
import TeacherDashboard from './pages/teacherDashboard';
import StudentList from './pages/teacher/studentlist';
import CategoryManagement from './pages/teacher/questioncategory';
import QuestionManagement from './pages/teacher/teacherquestion';
import TeacherSignup from './pages/teachersignup';
import StudentQuestion from './pages/student/studentquestion';
import StudentScore from './pages/student/studentscore';
import StudentAnswer from './pages/student/studentanswer';
import { MathJaxContext } from 'better-react-mathjax';
import ClassManagement from './pages/teacher/questionclass';
import CourseListPage from './pages/ListCourse/CourseListPage';
import 'bootstrap/dist/css/bootstrap.min.css';
import CourseDetail from './pages/DetailCourse/CourseDetail';
import ParticipantPage from './pages/studentdashboardCate';
import StudentClass from './pages/studentclass';
import WaitingRoomPage from './pages/WaitingRoom/WaitingRoomPage';
import QuestionGroup from './pages/teacher/teacherquestiongroup';
import GroupManagement from './pages/teacher/questiongroup';
import BundleManagement from './pages/teacher/questionbundle';
import StudentExam from './pages/student/studentquestionexam';
import useTrackOnlineTime from './components/useTrackOnlineTime';
import StudentFlashCard from './pages/studentflashcard/studentflashcard';
import ForgotPasswordPage from './pages/ForgotPassword/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPassword/ResetPasswordPage';
import TalkEnglish from './pages/TalkEnglish';
import AIGenerator from './pages/teacher/TeacherAi/TeacherAi';

const App = () => {
  const [count, setcount] = useState(0);
  const location = useLocation();  // Lấy thông tin location của route hiện tại

  const onclick = () => {
    localStorage.removeItem('token');
    localStorage.clear();
    setcount(count + 1);
  };

  const loginhandle = () => {
    setcount(count + 1);
  };

  // Kiểm tra nếu route hiện tại là `/studentanswer`
  const hideNav = location.pathname.includes('/studentanswer')||location.pathname.includes('/studentquestion')||location.pathname.includes('/studentexam')||location.pathname.includes('/studentscore')||location.pathname.includes('/studentflashcard')
   useTrackOnlineTime(localStorage.getItem('id'));
     const truehome = location.pathname=='/'
  return (
    <MathJaxContext>
      {!hideNav && (
        <nav className={`${truehome?'truehome':''}`}>
          <div className="nav-box">
            <img src="/logo.png" alt="Quizly Logo" className='nav-logo' />
            <div className="nav-items">
              <Link className="nav-link" to={'/'}>
                Giới Thiệu
              </Link>
              <Link className="nav-link" to={'/leaderboard'}>
                Bảng Vàng
              </Link>
           
              {checkToken() ? (
                localStorage.getItem('role') === 'teacher' ? (
                  <Link className="nav-link" to={'/teacherdashboard'}>
                    Tường Nhà
                  </Link>
                ) : (
                  <Link className="nav-link" to={'/studentdashboard'}>
                    Tường Nhà
                  </Link>
                )
              ) : null}
                 {checkToken() && (
                <Link className="nav-link nav-link-course" to={'/listcourse'}>
                  Ghi danh
                </Link>
              )}
              {checkToken() ? (
                <Link className="nav-link-btn" onClick={onclick} to={'/'}>
                  Đăng xuất
                </Link>
              ) : (
                <Link className="nav-link-btn" to={'/login'}>
                  Đăng Nhập
                </Link>
              )}
            </div>
            <NavDropdown   title={
    <span>
      <img src="nav-menu.png" alt="icon" style={{ width: '70px' }} />
     
    </span>
  }  id="nav-dropdown"className='nav-mobile'>
    <NavDropdown.Header>
      Menu
    </NavDropdown.Header>
        <NavDropdown.Item eventKey="4.1">  <Link className="nav-link" to={'/'}>
              Giới Thiệu
            </Link></NavDropdown.Item>
        <NavDropdown.Item eventKey="4.2"> <Link className="nav-link" to={'/leaderboard'}>
              Bảng Vàng
            </Link></NavDropdown.Item>
            {checkToken() ? (
                <NavDropdown.Item eventKey="4.3">  <Link className="nav-link"  to={'/listcourse'}>
                Ghi danh
              </Link></NavDropdown.Item>
            
            ) : ( 
          
            <></>)}
            {checkToken() ? (
              localStorage.getItem('role') == 'teacher' ? (
                <NavDropdown.Item eventKey="4.4"> 
                <Link className="nav-link" to={'/teacherdashboard'}>
                Tường Nhà
              </Link>
              </NavDropdown.Item>
               
              ) : (
                <NavDropdown.Item eventKey="4.5"> 
                  <Link className="nav-link" to={'/studentdashboard'}>
                  Tường Nhà
                </Link>
              </NavDropdown.Item>
             
              )
            ) : (
              <></>
            )}
      
        {/* <NavDropdown.Divider /> */}
        {checkToken() ? (
           <NavDropdown.Item eventKey="4.4">
              <Link className="nav-link-btn" onClick={onclick} to={'/'}>
                Đăng xuất
              </Link>
           </NavDropdown.Item>
            
            ) : (
              <NavDropdown.Item eventKey="4.4">
               <Link className="nav-link-btn" to={'/login'}>
                Đăng Nhập
              </Link>
           </NavDropdown.Item>
           
            )}
       
      </NavDropdown>
              <div className='nav-avatar'>
                <img src='./image 1.png'></img>
              </div>
        </div>
          
          
        </nav>
      )}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login logged={loginhandle} />} />
        <Route path="/teacher-signup" element={<TeacherSignup />} />
        <Route path="/teacherlogin" element={<TeacherLogin logged={loginhandle} />} />
       <Route path="/forgot-password" element={<ForgotPasswordPage />} />
           <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
        <Route path="/" element={<PrivateRoute />}>
          <Route path="/category" element={<Category />} />
          <Route path="/quiz/:id" element={<Quiz />} />
          <Route path="/results" element={<Result />} />
          <Route path="/studentdashboard" element={<StudentDashboard />} />
          <Route path="/studentclass/:classId" element={< StudentClass/>} />
        <Route path="/talkenglish" element={< TalkEnglish/>} />
           <Route path="/studentflashcard/:categoryId" element={<StudentFlashCard />} />
          <Route path="/teacherdashboard" element={<TeacherDashboard />} />
          <Route path="/teacherparticipant" element={<ParticipantPage />} />
          <Route path="/studentlist" element={<StudentList />} />
          <Route path="/waiting" element={<WaitingRoomPage />} />
          <Route path="/teachercategory/:classId" element={<CategoryManagement />} />
          <Route path="/teachercategory" element={<CategoryManagement />} />\
          <Route path="/teacherbundle/:classId" element={<BundleManagement />} />
          <Route path="/teacherbundle" element={<BundleManagement />} />
          <Route path="/teachergroup" element={<GroupManagement />} />
          <Route path="/teacherclass" element={<ClassManagement />} />
        <Route path="/teacherai" element={<AIGenerator />} />
          <Route path="/listcourse" element={<CourseListPage />} />
          <Route path="/detailcourse/:classId" element={<CourseDetail />} />
          <Route path="/studentquestion/:categoryId/:category" element={<StudentQuestion />} />
            <Route path="/studentexam/:categoryId/:category" element={<StudentExam />} />
          <Route path="/studentscore" element={<StudentScore />} />
          <Route path="/studentanswer/:categoryId" element={<StudentAnswer />} />
          <Route path="/teacherquestion/:categoryId/:category" element={<QuestionManagement />} />
          <Route path="/teacherquestiongroup/:groupId/:groupName/:type" element={<QuestionGroup />} />
        </Route>

        <Route path="/leaderboard" element={<Leaderboard />} />
      </Routes>
    </MathJaxContext>
  );
};

export default App;
