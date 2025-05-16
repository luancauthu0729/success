import  {  useEffect, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
import axios from '../../utils/axios';
import './leaderboard.css';

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
    const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('individual');
  // const navigate = useNavigate();

  const lbcategoryselect = async (cat) => {
    setLoading(true);
    setSelectedCategory(cat);
    try {
      const response = await axios.get(
        `/leaderboard/${cat.toUpperCase()}`
      );
      setData(response.data);
      setLeaderboard(response.data);
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };
 const lbcategoryselectfilterSchools = async (cat) => {
    setSelectedCategory(cat);

    let schoolStats = {};

    for (const s of data) {
        if (!schoolStats[s.school]) {
            schoolStats[s.school] = {
                school: s.school,
                province: s.province || null,
                district: s.district || null,
                totalScore: 0,
                studentCount: 0
            };
        }

        schoolStats[s.school].totalScore += s.score;
        schoolStats[s.school].studentCount += 1;
    }

    const result = Object.values(schoolStats)
        .map(school => ({
            ...school,
            averageScore: school.totalScore / school.studentCount
        }))
        .sort((a, b) => b.averageScore - a.averageScore)
        .map((school, index) => ({
            ...school,
            rank: index + 1
        }));

    setLeaderboard(result);
};
 const lbcategoryselectfilterdistrics = async (cat) => {
    setSelectedCategory(cat);

    let districStats = {};

    for (const s of data) {
        if (!districStats[s.district]) {
            districStats[s.district] = {
                district: s.district,
                province: s.province || null,
                totalScore: 0,
                studentCount: 0
            };
        }

        districStats[s.district].totalScore += s.score;
        districStats[s.district].studentCount += 1;
    }

    const result = Object.values(districStats)
        .map(school => ({
            ...school,
            averageScore: school.totalScore / school.studentCount
        }))
        .sort((a, b) => b.averageScore - a.averageScore)
        .map((school, index) => ({
            ...school,
            rank: index + 1
        }));

    setLeaderboard(result);
};
 const lbcategoryselectfilterprovinces = async (cat) => {
    setSelectedCategory(cat);

    let provinceStats = {};

    for (const s of data) {
        if (!provinceStats[s.province]) {
            provinceStats[s.province] = {
                province: s.province ,
                totalScore: 0,
                studentCount: 0
            };
        }

        provinceStats[s.province].totalScore += s.score;
        provinceStats[s.province].studentCount += 1;
    }

    const result = Object.values(provinceStats)
        .map(school => ({
            ...school,
            averageScore: school.totalScore / school.studentCount
        }))
        .sort((a, b) => b.averageScore - a.averageScore)
        .map((school, index) => ({
            ...school,
            rank: index + 1
        }));

    setLeaderboard(result);
};
useEffect(()=>{
  lbcategoryselect('individual');
},[])
  return (
    <div className="lb-body">
      <div className="leaderboard-container">
        {/* <h2>Leaderboard</h2> */}
        <div className="lb-category">
          <p
            className={selectedCategory == 'individual' ? 'selected' : ''}
            onClick={() => lbcategoryselect('individual')}
          >
            Cá Nhân
          </p>
          <p
            className={selectedCategory == 'school' ? 'selected' : ''}
            onClick={() => lbcategoryselectfilterSchools('school')}
          >
            Trường
          </p>
          <p
            className={selectedCategory == 'districs' ? 'selected' : ''}
            onClick={() => lbcategoryselectfilterdistrics('districs')}
          >
            Huyện
          </p>
          <p
            className={selectedCategory == 'provinces' ? 'selected' : ''}
            onClick={() => lbcategoryselectfilterprovinces('provinces')}
          >
            Tỉnh
          </p>
        </div>
 
        {!selectedCategory && (
          <p className="placeholder-text">
            Please select a category to view the leaderboard.
          </p>
        )}

        {loading && <p className="loading-text">Loading...</p>}

        {!loading && selectedCategory && (
          <table className="leaderboard-table">
              {selectedCategory=='individual'?  <thead>
              <tr>
                <th>
                  <i className="fas fa-trophy"></i> Hạng
                </th>
                <th>
                  <i className="fas fa-user"></i> <br></br>Tên
                </th>
                <th>
                  <i className="fas fa-star"></i> Điểm
                </th>
             <th>
  <i className="fas fa-school"></i><br/> Trường
</th>
<th>
  <i className="fas fa-map-marker-alt"></i><br/> Huyện 
</th>
<th>
  <i className="fas fa-city"></i><br/> Tỉnh 
</th>
              </tr>
            </thead>:''}
            {selectedCategory=='school'?  <thead>
              <tr>
                <th>
                  <i className="fas fa-trophy"></i> <br/> Hạng
                </th>
                <th>
                   <i className="fas fa-school"></i><br/> Trường
                </th>
                <th>
                  <i className="fas fa-star"></i>  <br/>Điểm
                </th>
    
<th>
  <i className="fas fa-map-marker-alt"></i><br/> Huyện 
</th>
<th>
  <i className="fas fa-city"></i><br/> Tỉnh 
</th>
              </tr>
            </thead>:''}
  {selectedCategory=='districs'?  <thead>
              <tr>
                <th>
                  <i className="fas fa-trophy"></i> <br/> Hạng
                </th>
               <th>
  <i className="fas fa-map-marker-alt"></i><br/> Huyện 
</th>
                <th>
                  <i className="fas fa-star"></i>  <br/>Điểm
                </th>
    

<th>
  <i className="fas fa-city"></i><br/> Tỉnh 
</th>
              </tr>
            </thead>:''}
             {selectedCategory=='provinces'?  <thead>
              <tr>
                <th>
                  <i className="fas fa-trophy"></i> <br/> Hạng
                </th>
            <th>
  <i className="fas fa-city"></i><br/> Tỉnh 
</th>
                <th>
                  <i className="fas fa-star"></i>  <br/>Điểm
                </th>
    


              </tr>
            </thead>:''}
            <tbody>
              {leaderboard.length > 0 ? (
                leaderboard.map((entry, index) => {
                  let rankClass = '';
                  let icon = null;

                  // Apply styles based on rank and assign appropriate icon
                  if (index === 0) {
                    rankClass = 'top-user';
                    icon = <i className="fas fa-crown"></i>; // Crown for top user
                  } else if (index === 1) {
                    rankClass = 'second-user';
                    icon = <i className="fas fa-medal"></i>; // Medal for second place
                  } else if (index === 2) {
                    rankClass = 'third-user';
                    icon = <i className="fas fa-medal"></i>; // Medal for third place
                  } else {
                    rankClass = 'other-user';
                  }
                if(selectedCategory=='school'){
    return (
                    <tr key={entry._id || index} className={rankClass}>
                      <td>{icon} {index + 1}</td>
                      <td>{entry.school}</td>
                      <td>{entry.totalScore.toFixed(0)}</td>
                          <td>{entry.district}</td>
                              <td>{entry.province}</td>
                    </tr>
                  );
                }
                  if(selectedCategory=='districs'){
    return (
                    <tr key={entry._id || index} className={rankClass}>
                      <td>{icon} {index + 1}</td>
                      <td>{entry.district}</td>
                      <td>{entry.totalScore.toFixed(0)}</td>
                          {/* <td>{entry.district}</td> */}
                              <td>{entry.province}</td>
                    </tr>
                  );
                }
                     if(selectedCategory=='provinces'){
    return (
                    <tr key={entry._id || index} className={rankClass}>
                      <td>{icon} {index + 1}</td>
                      <td>{entry.province}</td>
                      <td>{entry.totalScore.toFixed(0)}</td>
                          {/* <td>{entry.district}</td> */}
                              {/* <td>{entry.province}</td> */}
                    </tr>
                  );
                }
                  return (
                    <tr key={entry._id || index} className={rankClass}>
                      <td>{icon} {index + 1}</td>
                      <td>{entry.name}</td>
                      <td>{entry.score.toFixed(0)}</td>
                      <td>{entry.school}</td>
                          <td>{entry.district}</td>
                              <td>{entry.province}</td>
                    </tr>
                  );
                })
              ) : (
                <tr className="no-data">
                  <td colSpan="4">No data available for this category</td>
                </tr>
              )}
            </tbody>
          </table>
        )}

        {/* <button className="back-button" onClick={() => navigate('/')}>
          Back to Home
        </button> */}
      </div>
    </div>
  );
};

export default Leaderboard;
