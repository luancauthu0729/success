import React, { useState, useEffect, useRef } from 'react';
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
  FaHourglassHalf, FaClipboardList, FaCreativeCommonsZero, FaCheckCircle, FaYoutube, FaFilm, FaPlayCircle, FaInfoCircle
} from 'react-icons/fa'; // Added FaInfoCircle
import { PiStudentBold } from "react-icons/pi";

// Component Modal chính giữa màn hình
function MyVerticallyCenteredModal(props) {
  const navigate = useNavigate();
  const playerRef = useRef(null); // Ref cho đối tượng player của YouTube
  const playerContainerRef = useRef(null); // Ref cho div chứa player

  // Hàm helper để lấy ID video YouTube từ nhiều định dạng URL khác nhau
  const getYouTubeVideoId = (url) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const videoId = getYouTubeVideoId(props.youtubeLink);

  useEffect(() => {
    let currentYtPlayer = null;

    const initializePlayer = (ytVideoId) => {
      if (playerContainerRef.current) {
        // Đảm bảo div trống trước khi tạo player mới
        playerContainerRef.current.innerHTML = '';
        const playerDiv = document.createElement('div');
        playerContainerRef.current.appendChild(playerDiv);

        currentYtPlayer = new window.YT.Player(playerDiv, {
          videoId: ytVideoId,
          width: '100%', // Sẽ được điều chỉnh bởi CSS của .video-responsive
          height: '100%', // Sẽ được điều chỉnh bởi CSS của .video-responsive
          playerVars: {
            autoplay: 0, // Không tự động phát
            controls: 1, // Hiển thị điều khiển mặc định
            modestbranding: 1, // Giảm thiểu logo YouTube
            rel: 0, // Chỉ hiển thị video liên quan từ cùng kênh
            showinfo: 0, // (Đã lỗi thời) cố gắng ẩn thông tin video
            iv_load_policy: 3, // Ẩn video annotations
            // fs: 0, // Tùy chọn: fs=0 để ẩn nút toàn màn hình (nếu muốn kiểm soát chặt hơn)
          },
          events: {
            // 'onReady': (event) => { console.log("YouTube Player Ready", event); },
            // 'onStateChange': (event) => { console.log("YouTube Player State Change", event); }
          }
        });
        playerRef.current = currentYtPlayer;
      }
    };

    if (videoId && props.show) {
      if (window.YT && window.YT.Player) {
        // Nếu API đã tải, khởi tạo player
        initializePlayer(videoId);
      } else {
        // Nếu API chưa tải, tải script
        if (!document.getElementById('youtube-iframe-api')) {
          const tag = document.createElement('script');
          tag.id = 'youtube-iframe-api';
          tag.src = "https://www.youtube.com/iframe_api";
          const firstScriptTag = document.getElementsByTagName('script')[0];
          firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
        }
        // Gán callback cho window.onYouTubeIframeAPIReady
        // Cần cẩn thận nếu nhiều component cùng làm điều này
        const existingOnReady = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
          if (existingOnReady) existingOnReady(); // Gọi callback cũ nếu có
          console.log("YouTube API Ready");
          // Kiểm tra lại props.show và videoId vì đây là callback bất đồng bộ
          if (getYouTubeVideoId(props.youtubeLink) && props.show) {
            initializePlayer(getYouTubeVideoId(props.youtubeLink));
          }
        };
      }
    }

    // Cleanup function
    return () => {
      if (playerRef.current && typeof playerRef.current.destroy === 'function') {
        // console.log("Destroying YouTube player");
        playerRef.current.destroy();
        playerRef.current = null;
      }
    };
  }, [props.youtubeLink, props.show]); // videoId được tính toán từ props.youtubeLink, props.show để khởi tạo khi modal hiện

  return (
    <Modal
      {...props}
      size="xl"
      aria-labelledby="contained-modal-title-vcenter"
      centered
      fullscreen={true}
      dialogClassName={`modal-90w ${props.type === 1 ? 'modalExam' : ''} ${videoId ? 'modal-with-video' : ''}`}
      className={props.type === 1 ? 'modalExam' : ''}
    >
      <Modal.Header closeButton className="custom-modal-header">
        <Modal.Title id="contained-modal-title-vcenter" className="custom-modal-title">
          <FaFilm style={{ marginRight: '10px', verticalAlign: 'middle' }} /> {props.title}
        </Modal.Title>
        <div className="modal-actions">
          {props.type === 0 && (
            <>
              <div className={`checkbox-container modern-checkbox`}>
                <label>
                  <input type="checkbox" checked={props.checkbox} onChange={(e) => props.checkOnChange(e.target.checked)} />
                  <span>{props.checkbox ? `Đang Trộn` : `Không trộn`}</span>
                </label>
              </div>
              <div className={`checkbox-container modern-checkbox`}>
                <label>
                  <input type="checkbox" checked={props.checkboxfeedBack} onChange={(e) => props.checkOnChangeFeedBack(e.target.checked)} />
                  <span>{props.checkboxfeedBack ? `Hiển thị KQ` : `Ẩn KQ`}</span>
                </label>
              </div>
            </>
          )}
          <Button variant="primary" className="modal-action-button" onClick={() => {
            props.onHide();
            if (props.type === 1) {
              navigate('/studentexam/' + props.categoryId + "/" + props.category);
            } else if (props.type === 0) {
              navigate('/studentquestion/' + props.categoryId + "/" + props.category + `/?shuffle=${props.checkbox}&feedback=${props.checkboxfeedBack}`);
            } else {
              navigate('/studentflashcard/' + props.categoryId);
            }
          }}>
            <FaPlayCircle style={{ marginRight: '8px' }} />
            {videoId ? "Bắt đầu làm bài" : "Làm bài"}
          </Button>
        </div>
      </Modal.Header>
      {props.type === 1 && (
        <Modal.Header className="modal-subheader-exam">
          <Modal.Title id="contained-modal-title-vcenter-duration">
            <FaHourglassHalf style={{marginRight: '8px'}}/> Thời gian: {props.durationInSeconds}
          </Modal.Title>
        </Modal.Header>
      )}
      <Modal.Body className="custom-modal-body">
        {videoId && (
          <div className="youtube-video-container mb-4 shadow-sm">
            <h4><FaYoutube style={{ marginRight: '10px', color: '#FF0000' }} /> Video Hướng Dẫn/Bài Giảng</h4>
            <div className="video-responsive" ref={playerContainerRef}>
              {/* Player sẽ được tạo và chèn vào đây bởi YouTube API */}
              {/* CSS của .video-responsive sẽ đảm bảo kích thước và tỷ lệ */}
            </div>
            <p className="video-note">
              <FaInfoCircle style={{ marginRight: '5px' }} />
              Vui lòng xem kỹ video này trước khi bắt đầu làm bài để đạt kết quả tốt nhất.
            </p>
          </div>
        )}
        <div className="lb-category">
          <p className={props.selectedLeader === 'personal' ? 'selected' : ''} onClick={() => props.setSelectedLeader('personal')}>Cá Nhân</p>
          <p className={props.selectedLeader === 'biology' ? 'selected' : ''} onClick={() => props.setSelectedLeader('biology')}>Cấp Trường</p>
          <p className={props.selectedLeader === 'mathematics' ? 'selected' : ''} onClick={() => props.setSelectedLeader('mathematics')}>Cấp Huyện</p>
          <p className={props.selectedLeader === 'physics' ? 'selected' : ''} onClick={() => props.setSelectedLeader('physics')}>Cấp Tỉnh</p>
        </div>
        {props.selectedLeader === 'personal' && <ParticipantPage data={props.data} />}
        {props.selectedLeader === 'biology' && <SchoolLeader data={props.data1} />}
        {props.selectedLeader === 'mathematics' && <DistrictLeader data={props.data2} />}
        {props.selectedLeader === 'physics' && <ProvinceLeader data={props.data3} />}
      </Modal.Body>
    </Modal>
  );
}

// Các hàm formatDuration, sortDistrict, sortProvince giữ nguyên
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
    if (!districtStats[district]) { districtStats[district] = { totalSchools: 0, totalQuest: 0, score: '0', count: 0, correctanswer: 0, province: school.province, }; }
    districtStats[district].score = String(Number(districtStats[district].score) + Number(school.score));
    districtStats[district].totalQuest += school.totalQuest; districtStats[district].count += school.count;
    districtStats[district].correctanswer += school.correctanswer; districtStats[district].totalSchools += 1;
  });
  const sortedDistricts = Object.keys(districtStats).map(district => ({ district: district, count: districtStats[district].count, score: districtStats[district].score, correctanswer: districtStats[district].correctanswer, totalSchools: districtStats[district].totalSchools, totalQuest: districtStats[district].totalQuest, province: districtStats[district].province, }));
  sortedDistricts.sort((a, b) => { if (Number(b.score) !== Number(a.score)) { return Number(b.score) - Number(a.score); } return a.count - b.count; });
  return sortedDistricts;
}
const sortProvince = (data) => {
  const provinceStats = {};
  data.forEach(school => {
    const province = school.province;
    if (!provinceStats[province]) { provinceStats[province] = { totalSchools: 0, totalQuest: 0, score: '0', count: 0, correctanswer: 0, province: school.province, }; }
    provinceStats[province].score = String(Number(provinceStats[province].score) + Number(school.score));
    provinceStats[province].totalQuest += school.totalQuest; provinceStats[province].count += school.count;
    provinceStats[province].correctanswer += school.correctanswer; provinceStats[province].totalSchools += school.totalSchools;
  });
  const sortedProvinces = Object.keys(provinceStats).map(province => ({ district: province, province: provinceStats[province].province, count: provinceStats[province].count, score: provinceStats[province].score, correctanswer: provinceStats[province].correctanswer, totalSchools: provinceStats[province].totalSchools, totalQuest: provinceStats[province].totalQuest, }));
  sortedProvinces.sort((a, b) => { if (Number(b.score) !== Number(a.score)) { return Number(b.score) - Number(a.score); } return a.count - b.count; });
  return sortedProvinces;
}

// Component chính của trang Lớp Học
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

  // const processCategories = (data) => {
  //   return data.map((category, index) => {
  //     if (index === 0 && !category.youtubeLink) {
  //       return { ...category, youtubeLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" };
  //     }
  //     if (index === 1 && !category.youtubeLink) {
  //       return { ...category, youtubeLink: "https://www.youtube.com/watch?v=3JZ_D3ELwOQ" };
  //     }
  //     if (index === 2 && !category.youtubeLink) {
  //       return { ...category, youtubeLink: "https://www.youtube.com/embed/rokGy0huYEA" };
  //     }
  //     return category;
  //   });
  // };

  const handleCloseEvaModal = () => setShowEvaModal(false);
  const handleShowEvaModal = (data) => {
    setModalData(data);
    setShowEvaModal(true);
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`/categories/${classId}`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
      setCategories(response.data);
    } catch (err) { setError('Không thể tải danh sách bài tập.'); console.error(err); }
  };

  const fetchBundles = async () => {
    try {
      const response = await axios.get(`/bundles/${classId}`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
      setBundles(response.data);
      fetchCategories();
    } catch (err) { setError('Không thể tải danh sách bộ đề.'); console.error(err); }
  };

  const fetchLeaderCategories = async (categoryId) => {
    try {
      const [leaderResponse, schoolsResponse] = await Promise.all([
        axios.get(`class/category/leaderboard/${categoryId}`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }),
        axios.get(`class/category/leaderboardschools/${categoryId}`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
      ]);
      setLeaderCategories(leaderResponse.data.data);
      setLeaderSchoolCategories(schoolsResponse.data);
      const sortedDistricts = sortDistrict(schoolsResponse.data);
      setLeaderDistrictCategories(sortedDistricts);
      const sortedProvinces = sortProvince(sortedDistricts);
      setLeaderProvinceCategories(sortedProvinces);
      setModalShow(true);
    } catch (err) { setError('Không thể tải dữ liệu bảng xếp hạng.'); console.error(err); }
  };

  const fetchInfoClass = async () => {
    try {
      const response = await axios.get(`/class/info/${classId}`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
      setInfoClass(response.data);
    } catch (err) { setError('Không thể tải thông tin lớp học.'); console.error(err); }
  };

  const fetchInfoEva = async () => {
    try {
      const response = await axios.get(`/class/eva/${classId}`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
      setEvaData(response.data);
    } catch (err) { setError('Không thể tải thông tin đánh giá.'); console.error(err); }
  };

  useEffect(() => {
    fetchBundles();
    fetchInfoClass();
    fetchInfoEva();
  }, [classId]);

  if (error) { return <div className="error-message">{error}</div>; }

  return (
    <div className="dashboard-class-container">
      <div className="dashboard-main">
        <h1 className="dashboard-title">
          <PiStudentBold style={{ marginRight: '12px', verticalAlign: 'bottom' }} /> Lớp Học Của Bạn
        </h1>
        <div className="dashboard-grid">
          <section className="dashboard-card notifications-card animated-card">
            <h2><FaBell style={{ marginRight: '10px', color: 'var(--warning-color)' }} /> Thông Báo Mới</h2>
            {evaData.length > 0 ? (
              <ListGroup className="custom-list-group">
                {evaData.map((item, i) => (
                  <ListGroup.Item key={i} action onClick={() => handleShowEvaModal(item._doc.evaluation)} className="custom-list-group-item d-flex align-items-center">
                    <FaCheckCircle style={{ marginRight: '12px', color: 'var(--accent-color)', fontSize: '1.4em', flexShrink: 0 }} />
                    <div><strong>Đã có đánh giá của Giáo Viên</strong><small className="d-block text-muted">{item.time} trước</small></div>
                  </ListGroup.Item>
                ))}
              </ListGroup>
            ) : (<div className="empty-state-message"><FaCreativeCommonsZero /><p>Không có thông báo mới.</p></div>)}
          </section>
          <section className="dashboard-card class-info-card animated-card">
            <h2><FaUniversity style={{ marginRight: '10px' }} /> Thông Tin Lớp Học</h2>
            <h5><FaUserTie /> {`Giáo Viên: ${infoClass.teacherName || 'Đang tải...'}`}</h5>
            <h5><FaChalkboardTeacher /> {`Tên Lớp: ${infoClass.className || 'Đang tải...'}`}</h5>
            <h5><FaUsers /> {`Sĩ Số: ${(infoClass.maleCount || 0) + (infoClass.femaleCount || 0)}`}</h5>
            <div className="gender-counts">
                <h5><FaMale /> {`Nam: ${infoClass.maleCount || 0}`}</h5>
                <h5><FaFemale /> {`Nữ: ${infoClass.femaleCount || 0}`}</h5>
            </div>
          </section>
          <section className="dashboard-card leaderboard-link-card animated-card">
            <h2><FaTrophy style={{ marginRight: '10px', color: 'var(--accent-color)' }} /> Bảng Xếp Hạng Chung</h2>
            <p>Theo dõi thành tích học tập và thi đua trong các hoạt động của lớp.</p>
            <Link to="/leaderboard" className="view-more-button">Xem Toàn Bộ BXH <FaTrophy style={{ marginLeft: '8px' }} /></Link>
          </section>
        </div>
        <div className="my-quizzes-section">
          <h2><FaClipboardList style={{marginRight: '10px'}} /> Danh Sách Bài Tập & Kiểm Tra</h2>
          {bundles.length > 0 ? (
            <Accordion defaultActiveKey="0" className="custom-accordion">
              {bundles.map((bundle, index) => (
                <Accordion.Item key={bundle._id} eventKey={String(index)} className="custom-accordion-item">
                  <Accordion.Header className="custom-accordion-header">{bundle.bundleName}</Accordion.Header>
                  <Accordion.Body className="custom-accordion-body">
                    {categories.filter(i => i.bundleId === bundle._id).length > 0 ? (
                      <ul className="quiz-list">
                        {categories.filter(i => i.bundleId === bundle._id).map(quiz => (
                          <React.Fragment key={quiz._id}>
                            <li className={`quiz-list-item ${quiz.type === 1 ? 'quiz-list-item-exam' : (quiz.type === 2 ? 'quiz-list-item-flashcard' : 'quiz-list-item-practice')}`}
                              onClick={() => { setSelectedCategory(quiz); fetchLeaderCategories(quiz._id); }}>
                              <div className="quiz-info">
                                <span className="quiz-name">
                                  {quiz.youtubeLink && <FaYoutube className="youtube-icon" title="Có video bài giảng"/>} {quiz.category}
                                </span>
                                <span className="quiz-meta">
                                  <span className={`quiz-type-badge type-${quiz.type}`}>
                                    {quiz.type === 1 ? <FaGraduationCap /> : (quiz.type === 0 ? <FaBookOpen /> : <FaAddressCard />)}
                                    <span style={{ marginLeft: '5px' }}>{quiz.type === 1 ? 'Thi Thật' : (quiz.type === 0 ? 'Ôn Luyện' : 'Flashcard')}</span>
                                  </span>
                                  {quiz.type === 1 && quiz.durationInSeconds > 0 && (<span className="quiz-duration"><FaHourglassHalf style={{marginRight: '4px'}}/> {formatDuration(quiz.durationInSeconds)}</span>)}
                                </span>
                              </div>
                              <FaPlayCircle className="quiz-play-icon" />
                            </li>
                          </React.Fragment>
                        ))}
                      </ul>
                    ) : (<div className="empty-state-message"><FaClipboardList /><p>Chưa có đề nào trong bộ đề này.</p></div>)}
                  </Accordion.Body>
                </Accordion.Item>
              ))}
            </Accordion>
          ) : (<div className="empty-state-message full-width-empty"><FaCreativeCommonsZero /><p>Lớp học chưa có bộ đề nào.</p></div>)}
        </div>
        
        {selectedCategory && (
             <MyVerticallyCenteredModal
                show={modalShow && selectedCategory !== null}
                onHide={() => { setModalShow(false); setSelectedCategory(null); }}
                checkOnChange={(data) => setCheckBox(data)}
                checkOnChangeFeedBack={(data) => setCheckBoxFeedBack(data)}
                title={selectedCategory.category}
                category={selectedCategory.category}
                categoryId={selectedCategory._id}
                type={selectedCategory.type}
                youtubeLink={selectedCategory.youtubeLink}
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
        <Modal show={showEvaModal} onHide={handleCloseEvaModal} centered fullscreen={true} dialogClassName="evaQuiz custom-modal-fullscreen">
          <Modal.Header closeButton className="custom-modal-header"><Modal.Title className="custom-modal-title">Đánh Giá của Giáo Viên</Modal.Title></Modal.Header>
          <Modal.Body className="custom-modal-body">
            <div className="evaluation-content-wrapper">
              {evaModalData ? (<div dangerouslySetInnerHTML={{ __html: evaModalData }} />) : 
              (<div className="empty-state-message"><FaCreativeCommonsZero /><p>Không có nội dung đánh giá.</p></div>)}
            </div>
          </Modal.Body>
        </Modal>
      </div>
    </div>
  );
};

export default StudentClass;
