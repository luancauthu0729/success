import { useEffect, useState } from 'react';
import axios from '../../utils/axios'; // Giả định đường dẫn này đúng
import './leaderboard.css';

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [data, setData] = useState([]); // Dữ liệu gốc từ API cho individual
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('individual');

  // Hàm fetch dữ liệu cá nhân ban đầu và khi chọn category 'individual'
  const fetchIndividualLeaderboard = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/leaderboard/INDIVIDUAL'); // Luôn fetch INDIVIDUAL làm base
      setData(response.data); // Lưu dữ liệu gốc
      setLeaderboard(response.data); // Hiển thị dữ liệu cá nhân ban đầu
      setSelectedCategory('individual'); // Đảm bảo category được set đúng
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
      setLeaderboard([]); // Xóa dữ liệu cũ nếu lỗi
    } finally {
      setLoading(false);
    }
  };

  // useEffect để fetch dữ liệu cá nhân khi component mount lần đầu
  useEffect(() => {
    fetchIndividualLeaderboard();
  }, []);

  const handleCategorySelect = (cat) => {
    setSelectedCategory(cat); // Cập nhật category được chọn ngay

    if (cat === 'individual') {
      // Nếu dữ liệu gốc `data` đã có, sử dụng nó, không cần fetch lại trừ khi muốn refresh
      if(data.length > 0) {
        setLeaderboard(data);
      } else {
        fetchIndividualLeaderboard(); // Fetch nếu data rỗng
      }
      return;
    }

    setLoading(true); // Set loading cho các filter khác
    let processedData = [];

    if (cat === 'school') {
      let schoolStats = {};
      data.forEach(s => {
        if (!schoolStats[s.school]) {
          schoolStats[s.school] = {
            school: s.school,
            province: s.province || 'N/A',
            district: s.district || 'N/A',
            totalScore: 0,
            studentCount: 0,
          };
        }
        schoolStats[s.school].totalScore += s.score;
        schoolStats[s.school].studentCount += 1;
      });
      processedData = Object.values(schoolStats)
        .map(school => ({
          ...school,
          averageScore: school.studentCount > 0 ? school.totalScore / school.studentCount : 0,
        }))
        .sort((a, b) => b.totalScore - a.totalScore); // Sắp xếp theo tổng điểm
    } else if (cat === 'districs') { // Sửa 'districs' thành 'district' nếu tên category là 'district'
      let districtStats = {};
      data.forEach(s => {
        if (!districtStats[s.district]) {
          districtStats[s.district] = {
            district: s.district || 'N/A',
            province: s.province || 'N/A',
            totalScore: 0,
            studentCount: 0,
          };
        }
        districtStats[s.district].totalScore += s.score;
        districtStats[s.district].studentCount += 1;
      });
      processedData = Object.values(districtStats)
        .map(district => ({
          ...district,
          averageScore: district.studentCount > 0 ? district.totalScore / district.studentCount : 0,
        }))
        .sort((a, b) => b.totalScore - a.totalScore);
    } else if (cat === 'provinces') { // Sửa 'provinces' thành 'province' nếu tên category là 'province'
      let provinceStats = {};
      data.forEach(s => {
        if (!provinceStats[s.province]) {
          provinceStats[s.province] = {
            province: s.province || 'N/A',
            totalScore: 0,
            studentCount: 0,
          };
        }
        provinceStats[s.province].totalScore += s.score;
        provinceStats[s.province].studentCount += 1;
      });
      processedData = Object.values(provinceStats)
        .map(province => ({
          ...province,
          averageScore: province.studentCount > 0 ? province.totalScore / province.studentCount : 0,
        }))
        .sort((a, b) => b.totalScore - a.totalScore);
    }

    setLeaderboard(processedData.map((item, index) => ({ ...item, rank: index + 1 })));
    setLoading(false);
  };


  const renderTableHeaders = () => {
    if (selectedCategory === 'individual') {
      return (
        <thead>
          <tr>
            <th><i className="fas fa-trophy"></i> Hạng</th>
            <th><i className="fas fa-user"></i> Tên</th>
            <th><i className="fas fa-star"></i> Điểm</th>
            <th><i className="fas fa-school"></i> Trường</th>
            <th><i className="fas fa-map-marker-alt"></i> Huyện</th>
            <th><i className="fas fa-city"></i> Tỉnh</th>
          </tr>
        </thead>
      );
    }
    if (selectedCategory === 'school') {
      return (
        <thead>
          <tr>
            <th><i className="fas fa-trophy"></i> Hạng</th>
            <th><i className="fas fa-school"></i> Trường</th>
            <th><i className="fas fa-star"></i> Tổng Điểm</th>
            <th><i className="fas fa-users"></i> Số HS</th>
            <th><i className="fas fa-percentage"></i> Điểm TB</th>
            <th><i className="fas fa-map-marker-alt"></i> Huyện</th>
            <th><i className="fas fa-city"></i> Tỉnh</th>
          </tr>
        </thead>
      );
    }
    if (selectedCategory === 'districs') { // hoặc 'district'
      return (
        <thead>
          <tr>
            <th><i className="fas fa-trophy"></i> Hạng</th>
            <th><i className="fas fa-map-marker-alt"></i> Huyện</th>
            <th><i className="fas fa-star"></i> Tổng Điểm</th>
            <th><i className="fas fa-users"></i> Số HS</th>
            <th><i className="fas fa-percentage"></i> Điểm TB</th>
            <th><i className="fas fa-city"></i> Tỉnh</th>
          </tr>
        </thead>
      );
    }
    if (selectedCategory === 'provinces') { // hoặc 'province'
      return (
        <thead>
          <tr>
            <th><i className="fas fa-trophy"></i> Hạng</th>
            <th><i className="fas fa-city"></i> Tỉnh</th>
            <th><i className="fas fa-star"></i> Tổng Điểm</th>
            <th><i className="fas fa-users"></i> Số HS</th>
            <th><i className="fas fa-percentage"></i> Điểm TB</th>
          </tr>
        </thead>
      );
    }
    return null;
  };

  const renderTableRows = () => {
    if (leaderboard.length === 0 && !loading) {
      return (
        <tr className="no-data">
          <td colSpan={selectedCategory === 'individual' ? 6 : (selectedCategory === 'provinces' ? 5 : (selectedCategory === 'school' ? 7 : 6) )}>
            Không có dữ liệu cho mục này
          </td>
        </tr>
      );
    }

    return leaderboard.map((entry, index) => {
      let rankClass = '';
      let icon = null;
      const rank = entry.rank || index + 1; // Sử dụng rank từ entry nếu có, nếu không thì +1

      if (rank === 1) {
        rankClass = 'top-user';
        icon = <i className="fas fa-crown"></i>;
      } else if (rank === 2) {
        rankClass = 'second-user';
        icon = <i className="fas fa-medal"></i>;
      } else if (rank === 3) {
        rankClass = 'third-user';
        icon = <i className="fas fa-medal"></i>;
      } else {
        rankClass = 'other-user';
      }

      if (selectedCategory === 'individual') {
        return (
          <tr key={entry._id || `individual-${index}`} className={rankClass}>
            <td data-label="Hạng">{icon} {rank}</td>
            <td data-label="Tên">{entry.name}</td>
            <td data-label="Điểm">{entry.score?.toFixed(0) || 0}</td>
            <td data-label="Trường">{entry.school || 'N/A'}</td>
            <td data-label="Huyện">{entry.district || 'N/A'}</td>
            <td data-label="Tỉnh">{entry.province || 'N/A'}</td>
          </tr>
        );
      }
      if (selectedCategory === 'school') {
        return (
          <tr key={entry.school || `school-${index}`} className={rankClass}>
            <td data-label="Hạng">{icon} {rank}</td>
            <td data-label="Trường">{entry.school}</td>
            <td data-label="Tổng Điểm">{entry.totalScore?.toFixed(0) || 0}</td>
            <td data-label="Số HS">{entry.studentCount}</td>
            <td data-label="Điểm TB">{entry.averageScore?.toFixed(2) || 0}</td>
            <td data-label="Huyện">{entry.district || 'N/A'}</td>
            <td data-label="Tỉnh">{entry.province || 'N/A'}</td>
          </tr>
        );
      }
      if (selectedCategory === 'districs') { // hoặc 'district'
        return (
          <tr key={entry.district || `district-${index}`} className={rankClass}>
            <td data-label="Hạng">{icon} {rank}</td>
            <td data-label="Huyện">{entry.district}</td>
            <td data-label="Tổng Điểm">{entry.totalScore?.toFixed(0) || 0}</td>
            <td data-label="Số HS">{entry.studentCount}</td>
            <td data-label="Điểm TB">{entry.averageScore?.toFixed(2) || 0}</td>
            <td data-label="Tỉnh">{entry.province || 'N/A'}</td>
          </tr>
        );
      }
      if (selectedCategory === 'provinces') { // hoặc 'province'
        return (
          <tr key={entry.province || `province-${index}`} className={rankClass}>
            <td data-label="Hạng">{icon} {rank}</td>
            <td data-label="Tỉnh">{entry.province}</td>
            <td data-label="Tổng Điểm">{entry.totalScore?.toFixed(0) || 0}</td>
            <td data-label="Số HS">{entry.studentCount}</td>
            <td data-label="Điểm TB">{entry.averageScore?.toFixed(2) || 0}</td>
          </tr>
        );
      }
      return null;
    });
  };

  return (
    <div className="lb-body">
      <div className="leaderboard-container">
        <div className="lb-category">
          <p
            className={selectedCategory === 'individual' ? 'selected' : ''}
            onClick={() => handleCategorySelect('individual')}
          >
            Cá Nhân
          </p>
          <p
            className={selectedCategory === 'school' ? 'selected' : ''}
            onClick={() => handleCategorySelect('school')}
          >
            Trường
          </p>
          <p
            className={selectedCategory === 'districs' ? 'selected' : ''} // hoặc 'district'
            onClick={() => handleCategorySelect('districs')} // hoặc 'district'
          >
            Huyện
          </p>
          <p
            className={selectedCategory === 'provinces' ? 'selected' : ''} // hoặc 'province'
            onClick={() => handleCategorySelect('provinces')} // hoặc 'province'
          >
            Tỉnh
          </p>
        </div>

        {loading && <p className="loading-text">Đang tải...</p>}

        {!loading && (
          <div className="table-responsive"> {/* Bọc bảng để cuộn nếu cần trên màn hình nhỏ */}
            <table className="leaderboard-table">
              {renderTableHeaders()}
              <tbody>
                {renderTableRows()}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Leaderboard;