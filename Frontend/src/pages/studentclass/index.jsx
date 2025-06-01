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
      bsPrefix={`modal ${props.type?'modalExam':''}`}
    >
      <Modal.Header closeButton>
        <Modal.Title id="contained-modal-title-vcenter" style={{textAlign:'center'}}>
          {props.title}
        </Modal.Title>
          {/* <Button onClick={props.onHide}>Bảng Xếp Hạng</Button> */}
  {props.type?'':<div className={`checkbox-container ${!props.checkbox?'checkbox-container-cancel':''}`}>
  <label>
    <input type="checkbox"  checked={props.checkbox}  onChange={(e) => props.checkOnChange(e.target.checked)}  className="styled-checkbox"/>
   {props.checkbox?`Đang Trộn`:`Không trộn`} 
  </label>
</div>}
{props.type?'':<div className={`checkbox-container ${!props.checkboxfeedBack?'checkbox-container-cancel':''}`}>
  <label>
    <input type="checkbox"  checked={props.checkboxfeedBack}  onChange={(e) => props.checkOnChangeFeedBack(e.target.checked)}  className="styled-checkbox"/>
   {props.checkboxfeedBack?`Hiển thị kết quả`:`Không hiển thị kết quả`} 
  </label>
</div>}

        <Button onClick={()=>{
          props.onHide; 
          // navigate('/studentscore', {
          //   state: {
          //     score: response.data.score,
          //     category: category,
          //     count: currentQuestion + 1,
          //     totalScore: response.data.totalScore,
          //     categoryId:categoryId,
          //     correctanswer: response.data.correctanswer,
          //     totalQuest:response.data.totalQuest
              
          //   },
          // });
          if(props.type==1){
               navigate('/studentexam/' + props.categoryId+"/"+props.category);
          }else if(props.type==0){
        navigate('/studentquestion/' + props.categoryId+"/"+props.category+`/?shuffle=${props.checkbox}&feedback=${props.checkboxfeedBack}`);
          }else{
            navigate('/studentflashcard/' + props.categoryId);
          }
  
          
          } }>Làm bài</Button>
      </Modal.Header>
     {props.type?<Modal.Header >
       <Modal.Title id="contained-modal-title-vcenter" style={{textAlign:'center'}}>
          Thời gian: {props.durationInSeconds}
        </Modal.Title>    
      </Modal.Header>:''}  
      {/* <Modal.Footer>
    
      </Modal.Footer> */}
      <Modal.Body>
        {/* <h4>Centered Modal</h4>
        <p>
          Cras mattis consectetur purus sit amet fermentum. Cras justo odio,
          dapibus ac facilisis in, egestas eget quam. Morbi leo risus, porta ac
          consectetur ac, vestibulum at eros.
        </p> */}
               <div className="lb-category">
        <p
            className={`Biology ${props.selectedLeader=='personal'?'selected':''}`} 
            onClick={() => props.setSelectedLeader('personal')}
          >
            Cá Nhân
          </p>
          <p
            className={`Biology ${props.selectedLeader=='biology'?'selected':''}`}  
            onClick={() => props.setSelectedLeader('biology')}
          >
            Cấp Trường
          </p>
          <p
            className={`Mathematics ${props.selectedLeader=='mathematics'?'selected':''}`}
            onClick={() => props.setSelectedLeader('mathematics')}
          >
            Cấp Huyện
          </p>
          <p
            className={`Physics ${props.selectedLeader=='physics'?'selected':''}`}
            onClick={() => props.setSelectedLeader('physics')}
          >
            Cấp Tỉnh
          </p>
          {/* <p
            className='Chemistry'
            // onClick={() => lbcategoryselect('Chemistry')}
          >
            Chemistry
          </p> */}
          {/* <p
            className={ GeneralKnowledge ? 'selected' : ''}
            onClick={() => lbcategoryselect('GeneralKnowledge')}
          >
            G. K
          </p> */}
        </div>
        {props.selectedLeader=='personal'?<ParticipantPage data={props.data}/>:''}
        {props.selectedLeader=='biology'?<SchoolLeader data={props.data1}/>:''}
        {props.selectedLeader=='mathematics'?<DistrictLeader data={props.data2}/>:''}
        {props.selectedLeader=='physics'?<ProvinceLeader data={props.data3}/>:''}
      </Modal.Body>
      
    
    </Modal>
  );
}
function formatDuration(durationInSeconds) {
  const mins = Math.floor(durationInSeconds / 60);
  const secs = durationInSeconds % 60;

  const parts = [];
  if (mins > 0) parts.push(`${mins} phút`);
  if (secs > 0) parts.push(`${secs} giây`);

  return parts.join(' ');
}
const sortDistrict = (data)=>{
  const districtStats = {};

  data.forEach(school => {
      const district = school.district;
      const score = parseInt(school.score, 10); // Chuyển đổi score từ string sang số

      // Nếu huyện chưa có trong districtStats, tạo mới
      if (!districtStats[district]) {
          districtStats[district] = {
              totalSchools: 0,
              totalQuest: 0,
              score:'0',
              count:0,
              correctanswer: 0,
              province:school.province,
               // Số lượng trường trong huyện
          };
      }

      // Cộng điểm của trường vào huyện
      districtStats[district].score = String(Number(districtStats[district].score)+Number(school.score));
      districtStats[district].totalQuest += school.totalQuest;
      districtStats[district].count += school.count;
      districtStats[district].correctanswer += school.correctanswer;
      districtStats[district].totalSchools += 1;
  });

  // Bước 2: Chuyển đối districtStats thành mảng và sắp xếp theo tổng điểm
  const sortedDistricts = Object.keys(districtStats).map(district => ({
      district: district,
      count: districtStats[district].count,
      score: districtStats[district].score,
      correctanswer: districtStats[district].correctanswer,
      totalSchools: districtStats[district].totalSchools,
      totalQuest:districtStats[district].totalQuest,
      province:districtStats[district].province,
  }));

  // Sắp xếp theo tổng điểm, từ cao xuống thấp
  sortedDistricts.sort((a, b) => {
    if (Number(b.score)!== Number(a.score)) {
      return Number(b.score )- Number(a.score);
    }
    return a.count - b.count; // Nếu số câu trả lời đúng bằng nhau, sắp xếp theo tổng câu hỏi
  });

  // Trả về kết quả
 return sortedDistricts
}

const sortProvince = (data)=>{
  const provinceStats = {};

  data.forEach(school => {
      const province = school.province;
      const score = parseInt(school.score, 10); // Chuyển đổi score từ string sang số

      // Nếu huyện chưa có trong districtStats, tạo mới
      if (!provinceStats[province]) {
        provinceStats[province] = {
              totalSchools: 0,
              totalQuest: 0,
              score:'0',
              count:0,
              correctanswer: 0,
              province:school.province,
               // Số lượng trường trong huyện
          };
      }

      // Cộng điểm của trường vào huyện
      provinceStats[province].score = String(Number(provinceStats[province].score)+Number(school.score));
      provinceStats[province].totalQuest += school.totalQuest;
      provinceStats[province].count += school.count;
      provinceStats[province].correctanswer += school.correctanswer;
      provinceStats[province].totalSchools += 1;
  });

  // Bước 2: Chuyển đối districtStats thành mảng và sắp xếp theo tổng điểm
  const sortedDistricts = Object.keys(provinceStats).map(province => ({
      district: province,
      count: provinceStats[province].count,
      score: provinceStats[province].score,
      correctanswer: provinceStats[province].correctanswer,
      totalSchools: provinceStats[province].totalSchools,
      totalQuest:provinceStats[province].totalQuest,
      province:provinceStats[province].province,
  }));

  // Sắp xếp theo tổng điểm, từ cao xuống thấp
  sortedDistricts.sort((a, b) => {
    if (Number(b.score)!== Number(a.score)) {
      return Number(b.score )- Number(a.score);
    }
    return a.count - b.count; // Nếu số câu trả lời đúng bằng nhau, sắp xếp theo tổng câu hỏi
  });

  // Trả về kết quả
 return sortedDistricts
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
  const [infoClass, setInfoClass]= useState({});
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedLeader, setSelectedLeader] = useState('personal');
  const [evaData, setEvaData] = useState([]);
    const [evaModalData, setModalData] = useState('');
    const [show, setShow] = useState(false);

  const handleClose = () => setShow(false);
  const handleShow = (data) => {
    setModalData(data)
    
    setShow(true)
  };


  // const [scores, setScores] = useState([]);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`/categories/${classId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      setCategories(response.data);
      // const res = await axios.get('/score');
      // setScores(res.data);
    } catch (err) {
      setError('Failed to fetch categories');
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
      // const res = await axios.get('/score');
      // setScores(res.data);
      fetchCategories()
    } catch (err) {
      setError('Failed to fetch categories');
    }
  };
  const fetchLeaderCategories = async (categoryId) => {
    try {
      const response = await axios.get(`class/category/leaderboard/${categoryId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      const responseSchools = await axios.get(`class/category/leaderboardschools/${categoryId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      setLeaderCategories(response.data.data);
      setLeaderSchoolCategories(responseSchools.data);
      const data1 = sortDistrict(responseSchools.data)
      setLeaderDistrictCategories(data1);
      const data2= sortProvince(data1);
      setLeaderProvinceCategories(data2)
      // console.log(sortDistrict(responseSchools.data));
      // const res = await axios.get('/score');
      // setScores(res.data);
      setModalShow(true)
    } catch (err) {
      setError('Failed to fetch categories');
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
      // const res = await axios.get('/score');
      // setScores(res.data);
    } catch (err) {
      setError('Failed to fetch categories');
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
      // const res = await axios.get('/score');
      // setScores(res.data);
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
    fetchBundles();
    fetchInfoClass();
    fetchInfoEva();
  }, []);

  return (
    <div className="dashboard-class-container">
      
      <div className="dashboard-main">
        <h1 className="dashboard-title">📌 Lớp Học</h1>

        {/* <div className="dashboard-header">
          <h2>Welcome, {localStorage.getItem('username')}</h2>
          <h3>{localStorage.getItem('institute')}</h3>
          <p>Track your progress, take quizzes, and climb the leaderboard!</p>
        </div> */}
        {/* <div className="my-quizzes my-quizzes-moblie">
          <h2>📚 Bài Kiểm Tra Của Bạn</h2>
          {categories.length > 0 ? (
            <ul>
              {categories.map(quiz => {
                return (
                  <>
                    <MyVerticallyCenteredModal
                  show={modalShow}
                  onHide={() => setModalShow(false)}
                  title={quiz.category}
                  category={quiz.category}
                />
                     <li
                    className="cannotclickbtn"
                    key={quiz._id}
                    onClick={() => {
                      setModalShow(true)
                      // navigate('/studentquestion/' + quiz.category);
                    }}
                  >
                    {quiz.category}
                  </li>
                  </>
               
                );
              })}
            </ul>
          ) : (
            <p>No quizzes available from your institute.</p>
          )}
        </div> */}
        <div className="dashboard-flex">
          <section className="dashboard-card quizzes">
            <h2>🔥 Thông Báo </h2>
              <ListGroup style={{height:'200px',overflowY:'scroll'}}>
                {evaData.map((item,i)=>(<ListGroup.Item key={i} variant="success" onClick={()=>handleShow(item._doc.evaluation)}>Đã có đánh giá của Giáo Viên | {item.time} trước</ListGroup.Item>))}

{/* 
      <ListGroup.Item variant="danger">Danger</ListGroup.Item>
      <ListGroup.Item variant="warning">Warning</ListGroup.Item> */}
      
    </ListGroup>
            {/* <span>Không có thông báo mới!!!!</span> */}
          </section>

          <section className="dashboard-card leaderboard">
            <h2>🏆 Bảng Xếp Hạng Lớp</h2>
            <p>Bảng xếp hạng các học sinh trong lớp</p>
            <Link to="/leaderboard" className="view-more">
              Xem Toàn Bộ
            </Link>
          </section>
          <section className="dashboard-card">
            <h2>🎓  Thông Tin Lớp Học</h2>
            <h5> {`🧑‍🏫Giáo Viên : ${infoClass.teacherName}`}</h5>
            <h5> {`📖Tên Lớp : ${infoClass.className}`}</h5>
            <h5> {`🔢Sỉ Số : ${infoClass.maleCount+infoClass.femaleCount}`}</h5>
            <h5> {`👦 Nam :${infoClass.maleCount}`}</h5>
            <h5> {`👧 Nữ :${infoClass.femaleCount}`}</h5>
            {/* <p>Dùng Mã này gửi cho giáo viên để được thêm vào lớp</p>
            <button className="view-more" onClick={()=>{handleCopy(localStorage.getItem('id'))}}>
      Nhấn để Copy
    </button> */}
          </section>
          {/* <section className="dashboard-card leaderboard">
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
          </section> */}
        </div>

        <div className="my-quizzes">
          <h2>📚  Bộ Đề Của lớp</h2>
          {bundles.length > 0 ? (
                <Accordion>
                  {bundles.map((bundle,index)=>(<Accordion.Item key={bundle._id} eventKey={index}>
                  <Accordion.Header>{bundle.bundleName}</Accordion.Header>
                  <Accordion.Body>
                  {categories.filter(i=>i.bundleId===bundle._id).length >0?<ul>
              {categories.filter(i=>i.bundleId===bundle._id).map(quiz => {
                return (
                  <>
                <MyVerticallyCenteredModal
                      show={modalShow && selectedCategory && selectedCategory._id === quiz._id} // Show modal for specific quiz
                      onHide={() => setModalShow(false)}
                      checkOnChange={(data) => { setCheckBox(data); }}
                      checkOnChangeFeedBack={(data)=>setCheckBoxFeedBack(data)}
                      checkOn
                      title={quiz.category}
                      category={quiz.category}
                      categoryId={quiz._id}
                      type={quiz.type}
                      data={leaderCategories}
                      checkbox={checkbox}
                      checkboxfeedBack={checkboxfeedBack}
                      selectedLeader={selectedLeader}
                      setSelectedLeader={(data)=>setSelectedLeader(data)}
                      data1={leaderSchoolCategories}
                      data2={leaderDistrictCategories}
                      data3={leaderProvinceCategories}
                      durationInSeconds={formatDuration(quiz.durationInSeconds)}
                    />
            <li
                    className={`cannotclickbtn ${quiz.type?'cannotclickbtn-exam':''}` }
                    key={quiz._id}
                    onClick={() => {
                      setSelectedCategory(quiz);
                      fetchLeaderCategories(quiz._id);
                      
                      // navigate('/studentquestion/' + quiz.category);
                    }}
                  >
                    {quiz.category} | {quiz.type?'Thi Thật':'Ôn Luyện'} | {quiz.type?formatDuration(quiz.durationInSeconds):''}
                  </li>
                  </>
                );
              })}
            </ul>:(<p>Chưa có đề</p>)}
                  </Accordion.Body>
                </Accordion.Item>))}
          
              </Accordion>

          ) : (
            <p>No quizzes available from your institute.</p>
          )}
        </div>
        <div className='evaQuiz'>
   <Modal show={show} onHide={handleClose} centered  fullscreen={true}>
        <Modal.Header closeButton style={{ textAlign:'center'}}>
          <Modal.Title >Đánh Giá của Giáo Viên</Modal.Title>
        </Modal.Header>
        <Modal.Body>
        <div style={{ whiteSpace: 'pre-line',margin:'auto',width:'80%' }}>
          <div  dangerouslySetInnerHTML={{ __html:evaModalData  }} />
      </div>
       </Modal.Body>
        {/* <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Close
          </Button>
          <Button variant="primary" onClick={handleClose}>
            Save Changes
          </Button>
        </Modal.Footer> */}
      </Modal>
        </div>
      
      </div>
    </div>
  );
};

export default StudentClass;
