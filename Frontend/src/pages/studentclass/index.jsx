import React, { useState, useEffect } from 'react';
import axios from '../../utils/axios';
import { Link, useNavigate, useParams } from 'react-router-dom';
import './studentdashboard.css';
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';
import ParticipantPage from '../studentdashboardCate';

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
    >
      <Modal.Header closeButton>
        <Modal.Title id="contained-modal-title-vcenter" style={{textAlign:'center'}}>
          {props.title}
        </Modal.Title>
          {/* <Button onClick={props.onHide}>Bảng Xếp Hạng</Button> */}
  <div className={`checkbox-container ${!props.checkbox?'checkbox-container-cancel':''}`}>
  <label>
    <input type="checkbox"  checked={props.checkbox}  onChange={(e) => props.checkOnChange(e.target.checked)}  className="styled-checkbox"/>
   {props.checkbox?`Đang Trộn`:`Không trộn`} 
  </label>
</div>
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
          navigate('/studentquestion/' + props.categoryId+"/"+props.category+`/?shuffle=${props.checkbox}`);} }>Làm bài</Button>
      </Modal.Header>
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
            className='Biology selected' 
            // onClick={() => lbcategoryselect('Biology')}
          >
            Cá Nhân
          </p>
          <p
            className='Biology' 
            // onClick={() => lbcategoryselect('Biology')}
          >
            Cấp Trường
          </p>
          <p
            className='Mathematics'
            // onClick={() => lbcategoryselect('Mathematics')}
          >
            Cấp Huyện
          </p>
          <p
            className='Physics'
            // onClick={() => lbcategoryselect('Physics')}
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
        <ParticipantPage data={props.data}/>
      </Modal.Body>
      
    
    </Modal>
  );
}
const StudentClass = () => {
  const { classId } = useParams();
  const [categories, setCategories] = useState([]);
  const [leaderCategories, setLeaderCategories] = useState([]);
  const [checkbox, setCheckBox] = useState(true);
  const [modalShow, setModalShow] = React.useState(false);
  const [infoClass, setInfoClass]= useState({});
  const [selectedCategory, setSelectedCategory] = useState(null);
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
  const fetchLeaderCategories = async (categoryId) => {
    try {
      const response = await axios.get(`class/category/leaderboard/${categoryId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      setLeaderCategories(response.data.data);
      // const res = await axios.get('/score');
      // setScores(res.data);
    } catch (err) {
      setError('Failed to fetch categories');
    }
  };
  const fetchInfoClass = async () => {
    try {
      const response = await axios.get(`/class//info/${classId}`, {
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
  const handleCopy = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      alert('Đã sao chép vào clipboard!'); // Thông báo khi sao chép thành công
    }).catch(err => {
      alert('Không thể sao chép: ', err); // Thông báo nếu có lỗi
    });
  };
  useEffect(() => {
    fetchCategories();
    fetchInfoClass();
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
            <span>Không có thông báo mới!!!!</span>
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
          <h2>📚  Bài Kiểm Tra Của Bạn</h2>
          {categories.length > 0 ? (
            <ul>
              {categories.map(quiz => {
                // const studentScore = scores.find(
                //   s =>
                //     s.category === quiz.category &&
                //     s.studentId === localStorage.getItem('id')
                // );
                console.log(quiz._id)
                return (
                  <>
                <MyVerticallyCenteredModal
                      show={modalShow && selectedCategory && selectedCategory._id === quiz._id} // Show modal for specific quiz
                      onHide={() => setModalShow(false)}
                      checkOnChange={(data) => { setCheckBox(data); }}
                      title={quiz.category}
                      category={quiz.category}
                      categoryId={quiz._id}
                      data={leaderCategories}
                      checkbox={checkbox}
                    />
                  <li
                    className="cannotclickbtn"
                    key={quiz._id}
                    onClick={() => {
                      setSelectedCategory(quiz);
                      fetchLeaderCategories(quiz._id);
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
        </div>
      </div>
    </div>
  );
};

export default StudentClass;
