import React, { useState, useEffect } from 'react';
import axios from '../../utils/axios';
import { Link, useNavigate, useParams } from 'react-router-dom';
import './studentdashboard.css';
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';
import ParticipantPage from '../studentdashboardCate';
import SchoolLeader from '../studentdashboardCate/schoolLeader';
import DistrictLeader from '../studentdashboardCate/districtLeader';
import ProvinceLeader from '../studentdashboardCate/provinceLeader';
import { Accordion, ListGroup } from 'react-bootstrap';
import {
  FaUniversity, FaUserTie, FaChalkboardTeacher, FaUsers, FaMale, FaFemale,
  FaBookOpen, FaGraduationCap, FaAddressCard, FaBell, FaTrophy,
  FaHourglassHalf, FaClipboardList, FaCreativeCommonsZero, FaCheckCircle
} from 'react-icons/fa';
import { PiStudentBold } from "react-icons/pi";

function MyVerticallyCenteredModal(props) {
  const navigate = useNavigate();
  return (
    <Modal
      {...props}
      size="lg"
      aria-labelledby="contained-modal-title-vcenter"
      centered
      fullscreen={true}
      dialogClassName="modal-90w"
      className={props.type === 1 ? 'modalExam' : ''}
    >
      <Modal.Header closeButton>
        <Modal.Title id="contained-modal-title-vcenter">
          {props.title}
        </Modal.Title>
        {props.type === 0 && (
          <>
            <div className={`checkbox-container`}>
              <label>
                <input type="checkbox" checked={props.checkbox} onChange={(e) => props.checkOnChange(e.target.checked)} />
                {props.checkbox ? `Đang Trộn` : `Không trộn`}
              </label>
            </div>
            <div className={`checkbox-container`}>
              <label>
                <input type="checkbox" checked={props.checkboxfeedBack} onChange={(e) => props.checkOnChangeFeedBack(e.target.checked)} />
                {props.checkboxfeedBack ? `Hiển thị kết quả` : `Không hiển thị kết quả`}
              </label>
            </div>
          </>
        )}
        <Button variant="primary" onClick={() => {
          props.onHide();
          if (props.type === 1) {
            navigate('/studentexam/' + props.categoryId + "/" + props.category);
          } else if (props.type === 0) {
            navigate('/studentquestion/' + props.categoryId + "/" + props.category + `/?shuffle=${props.checkbox}&feedback=${props.checkboxfeedBack}`);
          } else { // Assuming type 2 or other is Flashcard
            navigate('/studentflashcard/' + props.categoryId);
          }
        }}>Làm bài</Button>
      </Modal.Header>
      {props.type === 1 && (
        <Modal.Header>
          <Modal.Title id="contained-modal-title-vcenter-duration" style={{ textAlign: 'center', width: '100%' }}>
            Thời gian: {props.durationInSeconds}
          </Modal.Title>
        </Modal.Header>
      )}
      <Modal.Body>
        <div className="lb-category">
          <p
            className={props.selectedLeader === 'personal' ? 'selected' : ''}
            onClick={() => props.setSelectedLeader('personal')}
          >
            Cá Nhân
          </p>
          <p
            className={props.selectedLeader === 'biology' ? 'selected' : ''}
            onClick={() => props.setSelectedLeader('biology')}
          >
            Cấp Trường
          </p>
          <p
            className={props.selectedLeader === 'mathematics' ? 'selected' : ''}
            onClick={() => props.setSelectedLeader('mathematics')}
          >
            Cấp Huyện
          </p>
          <p
            className={props.selectedLeader === 'physics' ? 'selected' : ''}
            onClick={() => props.setSelectedLeader('physics')}
          >
            Cấp Tỉnh
          </p>
        </div>
        {props.selectedLeader === 'personal' && <ParticipantPage data={props.data} />}
        {props.selectedLeader === 'biology' && <SchoolLeader data={props.data1} />}
        {props.selectedLeader === 'mathematics' && <DistrictLeader data={props.data2} />}
        {props.selectedLeader === 'physics' && <ProvinceLeader data={props.data3} />}
      </Modal.Body>
    </Modal>
  );
}

function formatDuration(durationInSeconds) {
  if (durationInSeconds === undefined || durationInSeconds === null || durationInSeconds === 0) return "Không giới hạn";
  const mins = Math.floor(durationInSeconds / 60);
  const secs = durationInSeconds % 60;

  const parts = [];
  if (mins > 0) parts.push(`${mins} phút`);
  if (secs > 0) parts.push(`${secs} giây`);
  if (parts.length === 0 && durationInSeconds > 0) parts.push("Dưới 1 giây");

  return parts.join(' ');
}
const sortDistrict = (data) => {
  const districtStats = {};

  data.forEach(school => {
    const district = school.district;
    if (!districtStats[district]) {
      districtStats[district] = {
        totalSchools: 0,
        totalQuest: 0,
        score: '0',
        count: 0,
        correctanswer: 0,
        province: school.province,
      };
    }
    districtStats[district].score = String(Number(districtStats[district].score) + Number(school.score));
    districtStats[district].totalQuest += school.totalQuest;
    districtStats[district].count += school.count;
    districtStats[district].correctanswer += school.correctanswer;
    districtStats[district].totalSchools += 1;
  });

  const sortedDistricts = Object.keys(districtStats).map(district => ({
    district: district,
    count: districtStats[district].count,
    score: districtStats[district].score,
    correctanswer: districtStats[district].correctanswer,
    totalSchools: districtStats[district].totalSchools,
    totalQuest: districtStats[district].totalQuest,
    province: districtStats[district].province,
  }));

  sortedDistricts.sort((a, b) => {
    if (Number(b.score) !== Number(a.score)) {
      return Number(b.score) - Number(a.score);
    }
    return a.count - b.count;
  });

  return sortedDistricts;
}

const sortProvince = (data) => {
  const provinceStats = {};
  data.forEach(school => {
    const province = school.province;
    if (!provinceStats[province]) {
      provinceStats[province] = {
        totalSchools: 0,
        totalQuest: 0,
        score: '0',
        count: 0,
        correctanswer: 0,
        province: school.province,
      };
    }
    provinceStats[province].score = String(Number(provinceStats[province].score) + Number(school.score));
    provinceStats[province].totalQuest += school.totalQuest;
    provinceStats[province].count += school.count;
    provinceStats[province].correctanswer += school.correctanswer;
    provinceStats[province].totalSchools += school.totalSchools;
  });

  const sortedProvinces = Object.keys(provinceStats).map(province => ({
    district: province,
    province: provinceStats[province].province,
    count: provinceStats[province].count,
    score: provinceStats[province].score,
    correctanswer: provinceStats[province].correctanswer,
    totalSchools: provinceStats[province].totalSchools,
    totalQuest: provinceStats[province].totalQuest,
  }));

  sortedProvinces.sort((a, b) => {
    if (Number(b.score) !== Number(a.score)) {
      return Number(b.score) - Number(a.score);
    }
    return a.count - b.count;
  });
  return sortedProvinces;
}

const StudentClass = () => {
  const { classId } = useParams();
  const [categories, setCategories] = useState([]);
  const [bundles, setBundles] = useState([]);
  const [leaderCategories, setLeaderCategories] = useState([]);
  const [leaderSchoolCategories, setLeaderSchoolCategories] = useState([]);
  const [leaderDistrictCategories, setLeaderDistrictCategories] = useState([]);
  const [leaderProvinceCategories, setLeaderProvinceCategories] = useState([]);
  const [checkbox, setCheckBox] = useState(false);
  const [checkboxfeedBack, setCheckBoxFeedBack] = useState(true);
  const [modalShow, setModalShow] = React.useState(false);
  const [infoClass, setInfoClass] = useState({});
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedLeader, setSelectedLeader] = useState('personal');
  const [evaData, setEvaData] = useState([]);
  const [evaModalData, setModalData] = useState('');
  const [showEvaModal, setShowEvaModal] = useState(false);
  const [error, setError] = useState(null);

  // const studentName = localStorage.getItem('studentName') || "Học sinh"; // Optional: if you have student's name

  const handleCloseEvaModal = () => setShowEvaModal(false);
  const handleShowEvaModal = (data) => {
    setModalData(data);
    setShowEvaModal(true);
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`/categories/${classId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      setCategories(response.data);
    } catch (err) {
      setError('Failed to fetch categories');
      console.error(err);
    }
  };

  const fetchBundles = async () => {
    try {
      const response = await axios.get(`/bundles/${classId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      setBundles(response.data);
      fetchCategories();
    } catch (err) {
      setError('Failed to fetch bundles');
      console.error(err);
    }
  };

  const fetchLeaderCategories = async (categoryId) => {
    try {
      const [leaderResponse, schoolsResponse] = await Promise.all([
        axios.get(`class/category/leaderboard/${categoryId}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        }),
        axios.get(`class/category/leaderboardschools/${categoryId}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        })
      ]);
      setLeaderCategories(leaderResponse.data.data);
      setLeaderSchoolCategories(schoolsResponse.data);
      const sortedDistricts = sortDistrict(schoolsResponse.data);
      setLeaderDistrictCategories(sortedDistricts);
      const sortedProvinces = sortProvince(sortedDistricts);
      setLeaderProvinceCategories(sortedProvinces);
      setModalShow(true);
    } catch (err) {
      setError('Failed to fetch leader categories');
      console.error(err);
    }
  };

  const fetchInfoClass = async () => {
    try {
      const response = await axios.get(`/class/info/${classId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      setInfoClass(response.data);
    } catch (err) {
      setError('Failed to fetch class info');
      console.error(err);
    }
  };

  const fetchInfoEva = async () => {
    try {
      const response = await axios.get(`/class/eva/${classId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      setEvaData(response.data);
    } catch (err) {
      setError('Failed to fetch evaluations');
      console.error(err);
    }
  };

  useEffect(() => {
    fetchBundles();
    fetchInfoClass();
    fetchInfoEva();
  }, [classId]);

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="dashboard-class-container">
      <div className="dashboard-main">
        <h1 className="dashboard-title">
          <PiStudentBold style={{ marginRight: '12px', verticalAlign: 'bottom' }} /> Lớp Học
        </h1>
        {/* Optional Welcome Message
        <p style={{fontSize: '1.2em', color: 'var(--text-color-light)', marginBottom: '30px', animation: 'fadeInUp 0.7s ease-out 0.2s forwards', opacity: 0}}>
           Chào mừng trở lại, {studentName}! Chúc bạn một ngày học tập hiệu quả.
        </p>
        */}

        <div className="dashboard-flex">
          <section className="dashboard-card notifications-card">
            <h2><FaBell style={{ marginRight: '10px', color: 'var(--warning-color)' }} /> Thông Báo </h2>
            {evaData.length > 0 ? (
              <ListGroup style={{ maxHeight: '280px', overflowY: 'auto' }}>
                {evaData.map((item, i) => (
                  <ListGroup.Item
                    key={i}
                    variant="success"
                    action
                    onClick={() => handleShowEvaModal(item._doc.evaluation)}
                    className="d-flex align-items-center"
                  >
                    <FaCheckCircle style={{ marginRight: '10px', color: 'var(--accent-color)', fontSize: '1.2em', flexShrink: 0 }} />
                    <span>Đã có đánh giá của Giáo Viên | {item.time} trước</span>
                  </ListGroup.Item>
                ))}
              </ListGroup>
            ) : (
              <div className="empty-state-message">
                <FaCreativeCommonsZero />
                <p>Không có thông báo mới.</p>
              </div>
            )}
          </section>

          <section className="dashboard-card leaderboard-link-card">
            <h2><FaTrophy style={{ marginRight: '10px', color: 'var(--accent-color)' }} /> Bảng Xếp Hạng Lớp</h2>
            <p>Theo dõi thành tích của học sinh trong lớp và các cấp độ khác.</p>
            <Link to="/leaderboard" className="view-more">
              Xem Toàn Bộ BXH
            </Link>
          </section>

          <section className="dashboard-card class-info-card">
            <h2><FaUniversity style={{ marginRight: '10px' }} /> Thông Tin Lớp Học</h2>
            <h5><FaUserTie /> {`Giáo Viên: ${infoClass.teacherName || 'Đang tải...'}`}</h5>
            <h5><FaChalkboardTeacher /> {`Tên Lớp: ${infoClass.className || 'Đang tải...'}`}</h5>
            <h5><FaUsers /> {`Sĩ Số: ${(infoClass.maleCount || 0) + (infoClass.femaleCount || 0)}`}</h5>
            <h5><FaMale /> {`Nam: ${infoClass.maleCount || 0}`}</h5>
            <h5><FaFemale /> {`Nữ: ${infoClass.femaleCount || 0}`}</h5>
          </section>
        </div>

        <div className="my-quizzes">
          <h2>📚 Bộ Đề Của Lớp</h2>
          {bundles.length > 0 ? (
            <Accordion defaultActiveKey="0">
              {bundles.map((bundle, index) => (
                <Accordion.Item key={bundle._id} eventKey={String(index)}>
                  <Accordion.Header>{bundle.bundleName}</Accordion.Header>
                  <Accordion.Body>
                    {categories.filter(i => i.bundleId === bundle._id).length > 0 ? (
                      <ul>
                        {categories.filter(i => i.bundleId === bundle._id).map(quiz => (
                          <React.Fragment key={quiz._id}>
                            <li
                              className={`cannotclickbtn ${
                                quiz.type === 1 ? 'cannotclickbtn-exam' : 
                                (quiz.type === 2 ? 'cannotclickbtn-flashcard' : '') // Assuming type 2 for Flashcard for specific styling
                              }`}
                              onClick={() => {
                                setSelectedCategory(quiz);
                                fetchLeaderCategories(quiz._id);
                              }}
                            >
                              <span className="quiz-name">{quiz.category}</span>
                              <span className="quiz-meta">
                                <span className={`quiz-type`}>
                                  {quiz.type === 1 ? <FaGraduationCap /> : (quiz.type === 0 ? <FaBookOpen /> : <FaAddressCard />)}
                                  <span style={{ marginLeft: '5px' }}>
                                    {quiz.type === 1 ? 'Thi Thật' : (quiz.type === 0 ? 'Ôn Luyện' : 'Flashcard')}
                                  </span>
                                </span>
                                {quiz.type === 1 && quiz.durationInSeconds > 0 && (
                                  <span className="quiz-duration">
                                    <FaHourglassHalf style={{marginRight: '4px'}}/> {formatDuration(quiz.durationInSeconds)}
                                  </span>
                                )}
                              </span>
                            </li>
                          </React.Fragment>
                        ))}
                      </ul>
                    ) : (
                      <div className="empty-state-message">
                        <FaClipboardList />
                        <p>Chưa có đề nào trong bộ đề này.</p>
                      </div>
                    )}
                  </Accordion.Body>
                </Accordion.Item>
              ))}
            </Accordion>
          ) : (
            <div className="empty-state-message" style={{ marginTop: '20px', padding: '40px'}}>
              <FaCreativeCommonsZero />
              <p>Lớp học chưa có bộ đề nào.</p>
            </div>
          )}
        </div>
        
        {selectedCategory && (
             <MyVerticallyCenteredModal
                show={modalShow && selectedCategory !== null}
                onHide={() => {
                    setModalShow(false);
                    setSelectedCategory(null);
                }}
                checkOnChange={(data) => setCheckBox(data)}
                checkOnChangeFeedBack={(data) => setCheckBoxFeedBack(data)}
                title={selectedCategory.category}
                category={selectedCategory.category}
                categoryId={selectedCategory._id}
                type={selectedCategory.type}
                data={leaderCategories}
                checkbox={checkbox}
                checkboxfeedBack={checkboxfeedBack}
                selectedLeader={selectedLeader}
                setSelectedLeader={setSelectedLeader}
                data1={leaderSchoolCategories}
                data2={leaderDistrictCategories}
                data3={leaderProvinceCategories}
                durationInSeconds={selectedCategory.type === 1 ? formatDuration(selectedCategory.durationInSeconds) : ''}
            />
        )}

        <Modal show={showEvaModal} onHide={handleCloseEvaModal} centered fullscreen={true} dialogClassName="evaQuiz">
          <Modal.Header closeButton>
            <Modal.Title>Đánh Giá của Giáo Viên</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div style={{ whiteSpace: 'pre-line', margin: 'auto', width: '80%', padding: '20px' }}>
              {evaModalData ? (
                <div dangerouslySetInnerHTML={{ __html: evaModalData }} />
              ) : (
                <div className="empty-state-message">
                    <FaCreativeCommonsZero />
                    <p>Không có nội dung đánh giá.</p>
                </div>
              )}
            </div>
          </Modal.Body>
        </Modal>
      </div>
    </div>
  );
};

export default StudentClass;