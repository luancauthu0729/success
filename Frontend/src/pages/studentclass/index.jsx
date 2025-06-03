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
// Giả sử bạn có các icon, ví dụ từ react-icons
// import { FaInfoCircle, FaUsers, FaUserTie, FaChalkboardTeacher, FaMale, FaFemale } from 'react-icons/fa';


function MyVerticallyCenteredModal(props) {
  const navigate = useNavigate();
  return (
    <Modal
      {...props}
      size="lg"
      aria-labelledby="contained-modal-title-vcenter"
      centered
      fullscreen={true}
      dialogClassName="modal-90w" // Giữ lại nếu có custom styling cho kích thước này
      className={props.type === 1 ? 'modalExam' : ''} // Sử dụng className thay vì bsPrefix cho modalExam
    >
      <Modal.Header closeButton>
        <Modal.Title id="contained-modal-title-vcenter">
          {props.title}
        </Modal.Title>
        {props.type === 0 && ( // Chỉ hiển thị checkbox khi không phải là exam type 1 (Thi Thật)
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
          props.onHide(); // Nên gọi onHide ở đây để đóng modal trước khi điều hướng
          if (props.type === 1) {
            navigate('/studentexam/' + props.categoryId + "/" + props.category);
          } else if (props.type === 0) {
            navigate('/studentquestion/' + props.categoryId + "/" + props.category + `/?shuffle=${props.checkbox}&feedback=${props.checkboxfeedBack}`);
          } else {
            navigate('/studentflashcard/' + props.categoryId);
          }
        }}>Làm bài</Button>
      </Modal.Header>
      {props.type === 1 && ( // Chỉ hiển thị thời gian cho exam type 1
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
            className={props.selectedLeader === 'biology' ? 'selected' : ''} // Giữ nguyên key 'biology' nếu backend/logic dùng nó
            onClick={() => props.setSelectedLeader('biology')}
          >
            Cấp Trường
          </p>
          <p
            className={props.selectedLeader === 'mathematics' ? 'selected' : ''} // Giữ nguyên key 'mathematics'
            onClick={() => props.setSelectedLeader('mathematics')}
          >
            Cấp Huyện
          </p>
          <p
            className={props.selectedLeader === 'physics' ? 'selected' : ''} // Giữ nguyên key 'physics'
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
  if (parts.length === 0 && durationInSeconds > 0) parts.push("Dưới 1 giây"); // Edge case

  return parts.join(' ');
}
const sortDistrict = (data) => {
  const districtStats = {};

  data.forEach(school => {
    const district = school.district;
    // const score = parseInt(school.score, 10); // Chuyển đổi score từ string sang số (đã có trong code gốc)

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

  data.forEach(school => { // school ở đây thực chất là district sau khi đã sort
    const province = school.province;
    // const score = parseInt(school.score, 10);

    if (!provinceStats[province]) {
      provinceStats[province] = {
        totalSchools: 0, // Đây sẽ là tổng số huyện thực ra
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
    provinceStats[province].totalSchools += school.totalSchools; // Cộng dồn số trường từ các huyện
  });

  const sortedProvinces = Object.keys(provinceStats).map(province => ({
    district: province, // Giữ key 'district' để phù hợp với component ProvinceLeader nếu nó dùng chung cấu trúc
    province: provinceStats[province].province,
    count: provinceStats[province].count,
    score: provinceStats[province].score,
    correctanswer: provinceStats[province].correctanswer,
    totalSchools: provinceStats[province].totalSchools, // Tổng số trường của tỉnh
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

  const handleCloseEvaModal = () => setShowEvaModal(false);
  const handleShowEvaModal = (data) => {
    setModalData(data);
    setShowEvaModal(true);
  };

  const [error, setError] = useState(null);
  // const navigate = useNavigate(); // Đã có trong MyVerticallyCenteredModal

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`/categories/${classId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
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
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      setBundles(response.data);
      fetchCategories(); // Fetch categories after bundles are fetched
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
      const sortedProvinces = sortProvince(sortedDistricts); // Sắp xếp tỉnh dựa trên huyện đã sắp xếp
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
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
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
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      setEvaData(response.data);
    } catch (err) {
      setError('Failed to fetch evaluations');
      console.error(err);
    }
  };

  // const handleCopy = (text) => { // Không được sử dụng trong code hiện tại
  //   navigator.clipboard.writeText(text).then(() => {
  //     alert('Đã sao chép vào clipboard!');
  //   }).catch(err => {
  //     alert('Không thể sao chép: ', err);
  //   });
  // };

  useEffect(() => {
    fetchBundles();
    fetchInfoClass();
    fetchInfoEva();
  }, [classId]); // Thêm classId vào dependency array

  if (error) { // Hiển thị lỗi nếu có
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="dashboard-class-container">
      <div className="dashboard-main">
        <h1 className="dashboard-title">📌 Lớp Học</h1>

        <div className="dashboard-flex">
          <section className="dashboard-card notifications-card"> {/* Thêm class riêng */}
            <h2>🔥 Thông Báo </h2>
            {evaData.length > 0 ? (
              <ListGroup style={{ maxHeight: '200px', overflowY: 'auto' }}>
                {evaData.map((item, i) => (
                  <ListGroup.Item 
                    key={i} 
                    variant="success" // Hoặc các variant khác tùy theo loại thông báo
                    action // Thêm action để có hiệu ứng hover
                    onClick={() => handleShowEvaModal(item._doc.evaluation)}
                  >
                    Đã có đánh giá của Giáo Viên | {item.time} trước
                  </ListGroup.Item>
                ))}
              </ListGroup>
            ) : (
              <p>Không có thông báo mới.</p>
            )}
          </section>

          <section className="dashboard-card leaderboard-link-card"> {/* Thêm class riêng */}
            <h2>🏆 Bảng Xếp Hạng Lớp</h2>
            <p>Theo dõi thành tích của học sinh trong lớp và các cấp độ khác.</p>
            <Link to="/leaderboard" className="view-more">
              Xem Toàn Bộ BXH
            </Link>
          </section>

          <section className="dashboard-card class-info-card"> {/* Thêm class riêng */}
            <h2>🎓 Thông Tin Lớp Học</h2>
            {/* Sử dụng icon nếu có */}
            <h5> {`Giáo Viên: ${infoClass.teacherName || 'Đang tải...'}`}</h5>
            <h5> {`Tên Lớp: ${infoClass.className || 'Đang tải...'}`}</h5>
            <h5> {`Sĩ Số: ${(infoClass.maleCount || 0) + (infoClass.femaleCount || 0)}`}</h5>
            <h5> {`Nam: ${infoClass.maleCount || 0}`}</h5>
            <h5> {`Nữ: ${infoClass.femaleCount || 0}`}</h5>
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
                            {/* Modal được gọi một lần bên ngoài map hoặc chỉ show khi selectedCategory khớp */}
                            <li
                              className={`cannotclickbtn ${quiz.type === 1 ? 'cannotclickbtn-exam' : ''}`}
                              onClick={() => {
                                setSelectedCategory(quiz);
                                fetchLeaderCategories(quiz._id);
                              }}
                            >
                              <span className="quiz-name">{quiz.category}</span>
                              <span className="quiz-meta">
                                <span className="quiz-type">{quiz.type === 1 ? 'Thi Thật' : (quiz.type === 0 ? 'Ôn Luyện' : 'Flashcard')}</span>
                                {quiz.type === 1 && quiz.durationInSeconds > 0 && <span className="quiz-duration">{formatDuration(quiz.durationInSeconds)}</span>}
                              </span>
                            </li>
                          </React.Fragment>
                        ))}
                      </ul>
                    ) : (
                      <p>Chưa có đề nào trong bộ đề này.</p>
                    )}
                  </Accordion.Body>
                </Accordion.Item>
              ))}
            </Accordion>
          ) : (
            <p>Lớp học chưa có bộ đề nào.</p>
          )}
        </div>
        
        {selectedCategory && ( // Chỉ render Modal khi selectedCategory có giá trị
             <MyVerticallyCenteredModal
                show={modalShow && selectedCategory !== null}
                onHide={() => {
                    setModalShow(false);
                    setSelectedCategory(null); // Reset selectedCategory khi đóng modal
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
                <p>Không có nội dung đánh giá.</p>
              )}
            </div>
          </Modal.Body>
        </Modal>
      </div>
    </div>
  );
};

export default StudentClass;