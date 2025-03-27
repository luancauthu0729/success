import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './leaderboard.css';

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const navigate = useNavigate();

  const lbcategoryselect = async (cat) => {
    setLoading(true);
    setSelectedCategory(cat);
    try {
      const response = await axios.get(
        `http://localhost:8000/leaderboard/${cat.toUpperCase()}`
      );
      setLeaderboard(response.data);
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lb-body">
      <div className="leaderboard-container">
        {/* <h2>Leaderboard</h2> */}
        <div className="lb-category">
          <p
            className={selectedCategory == 'Biology' ? 'selected' : ''}
            onClick={() => lbcategoryselect('Biology')}
          >
            Biology
          </p>
          <p
            className={selectedCategory == 'Mathematics' ? 'selected' : ''}
            onClick={() => lbcategoryselect('Mathematics')}
          >
            Mathematics
          </p>
          <p
            className={selectedCategory == 'Physics' ? 'selected' : ''}
            onClick={() => lbcategoryselect('Physics')}
          >
            Physics
          </p>
          <p
            className={selectedCategory == 'Chemistry' ? 'selected' : ''}
            onClick={() => lbcategoryselect('Chemistry')}
          >
            Chemistry
          </p>
          <p
            className={selectedCategory == 'GeneralKnowledge' ? 'selected' : ''}
            onClick={() => lbcategoryselect('GeneralKnowledge')}
          >
            G. K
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
            <thead>
              <tr>
                <th>
                  <i className="fas fa-trophy"></i> Hạng
                </th>
                <th>
                  <i className="fas fa-user"></i> Tên
                </th>
                <th>
                  <i className="fas fa-star"></i> Điểm
                </th>
                <th>
                  <i className="fas fa-list"></i> Loai
                </th>
              </tr>
            </thead>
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

                  return (
                    <tr key={entry._id || index} className={rankClass}>
                      <td>{icon} {index + 1}</td>
                      <td>{entry.username}</td>
                      <td>{entry.score}</td>
                      <td>{entry.category}</td>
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
