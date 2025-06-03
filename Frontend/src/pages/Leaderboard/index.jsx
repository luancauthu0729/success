import { useEffect, useMemo, useState } from 'react';
import axios from '../../utils/axios';
import './leaderboard.css';

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('individual');

  const [schoolFilter, setSchoolFilter] = useState('');
  const [districtFilter, setDistrictFilter] = useState('');
  const [provinceFilter, setProvinceFilter] = useState('');

  const [showSchoolOptions, setShowSchoolOptions] = useState(false);
  const [showDistrictOptions, setShowDistrictOptions] = useState(false);
  const [showProvinceOptions, setShowProvinceOptions] = useState(false);

  const fetchIndividualLeaderboard = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/leaderboard/INDIVIDUAL');
      setData(response.data);
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIndividualLeaderboard();
  }, []);

  const uniqueSchools = useMemo(() => {
    if (!data || data.length === 0) return [];
    const schools = new Set(data.map(item => item.school).filter(Boolean));
    return Array.from(schools).sort();
  }, [data]);

  const uniqueDistricts = useMemo(() => {
    if (!data || data.length === 0) return [];
    const districts = new Set(data.map(item => item.district).filter(Boolean));
    return Array.from(districts).sort();
  }, [data]);

  const uniqueProvinces = useMemo(() => {
    if (!data || data.length === 0) return [];
    const provinces = new Set(data.map(item => item.province).filter(Boolean));
    return Array.from(provinces).sort();
  }, [data]);

  useEffect(() => {
    // Logic xử lý dữ liệu và filter (giữ nguyên)
    setLoading(true);
    let baseDataForFiltering = [];
    const sourceDataForAggregation = [...data];

    if (selectedCategory === 'individual') {
      baseDataForFiltering = sourceDataForAggregation;
    } else {
      let processedAggregation = [];
      if (selectedCategory === 'school') {
        let schoolStats = {};
        sourceDataForAggregation.forEach(s => {
          const schoolKey = s.school || 'N/A_School';
          if (!schoolStats[schoolKey]) {
            schoolStats[schoolKey] = { school: s.school || 'N/A', province: s.province || 'N/A', district: s.district || 'N/A', totalScore: 0, studentCount: 0 };
          }
          schoolStats[schoolKey].totalScore += s.score;
          schoolStats[schoolKey].studentCount += 1;
        });
        processedAggregation = Object.values(schoolStats)
          .map(school => ({ ...school, averageScore: school.studentCount > 0 ? school.totalScore / school.studentCount : 0 }))
          .sort((a, b) => b.totalScore - a.totalScore);
      } else if (selectedCategory === 'districs') {
        let districtStats = {};
        sourceDataForAggregation.forEach(s => {
          const districtKey = s.district || 'N/A_District';
          if (!districtStats[districtKey]) {
            districtStats[districtKey] = { district: s.district || 'N/A', province: s.province || 'N/A', totalScore: 0, studentCount: 0 };
          }
          districtStats[districtKey].totalScore += s.score;
          districtStats[districtKey].studentCount += 1;
        });
        processedAggregation = Object.values(districtStats)
          .map(district => ({ ...district, averageScore: district.studentCount > 0 ? district.totalScore / district.studentCount : 0 }))
          .sort((a, b) => b.totalScore - a.totalScore);
      } else if (selectedCategory === 'provinces') {
        let provinceStats = {};
        sourceDataForAggregation.forEach(s => {
          const provinceKey = s.province || 'N/A_Province';
          if (!provinceStats[provinceKey]) {
            provinceStats[provinceKey] = { province: s.province || 'N/A', totalScore: 0, studentCount: 0 };
          }
          provinceStats[provinceKey].totalScore += s.score;
          provinceStats[provinceKey].studentCount += 1;
        });
        processedAggregation = Object.values(provinceStats)
          .map(province => ({ ...province, averageScore: province.studentCount > 0 ? province.totalScore / province.studentCount : 0 }))
          .sort((a, b) => b.totalScore - a.totalScore);
      }
      baseDataForFiltering = processedAggregation;
    }

    const sFilter = schoolFilter;
    const dFilter = districtFilter;
    const pFilter = provinceFilter;

    const filteredDisplayData = baseDataForFiltering.filter(item => {
      const schoolMatch = !sFilter || (item.school === sFilter);
      const districtMatch = !dFilter || (item.district === dFilter);
      const provinceMatch = !pFilter || (item.province === pFilter);
      return schoolMatch && districtMatch && provinceMatch;
    });

    setLeaderboard(filteredDisplayData.map((item, index) => ({ ...item, rank: index + 1 })));
    setLoading(false);
  }, [data, selectedCategory, schoolFilter, districtFilter, provinceFilter]);

  const handleCategorySelect = (cat) => {
    setSelectedCategory(cat);
    setShowSchoolOptions(false);
    setShowDistrictOptions(false);
    setShowProvinceOptions(false);
  };

  const renderCustomFilterOptions = (currentFilterValue, valueSetter, options, placeholder, closeCallback) => {
    const itemStyle = {
      padding: '10px 12px',
      cursor: 'pointer',
      borderBottom: '1px solid #f0f0f0',
    };
    const activeItemStyle = {
      ...itemStyle,
      backgroundColor: '#e9ecef',
      fontWeight: 'bold',
    };

    return (
      <>
        <div
          
          style={!currentFilterValue ? activeItemStyle : itemStyle}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8f9fa'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = !currentFilterValue ? '#e9ecef' : 'transparent'}
          onClick={() => {
            valueSetter('');
            closeCallback();
          }}
        >
          {placeholder}
        </div>
        {options.map(opt => (
          <div
            key={opt}
            style={currentFilterValue === opt ? activeItemStyle : itemStyle}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8f9fa'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = currentFilterValue === opt ? '#e9ecef' : 'transparent'}
            onClick={() => {
              valueSetter(opt);
              closeCallback();
            }}
          >
            {opt}
          </div>
        ))}
        {options.length === 0 && !currentFilterValue && (
            <div style={{...itemStyle, cursor: 'default', color: '#6c757d'}}>Không có lựa chọn</div>
        )}
      </>
    );
  };

  const renderTableHeaders = () => {
    const headerTextStyle = { cursor: 'pointer', display: 'inline-block', padding: '5px 0', userSelect: 'none' };
    const optionsContainerStyle = {
      position: 'absolute', // QUAN TRỌNG: Để nổi lên trên
      top: '100%',          // Ngay dưới phần tử cha (sau khi phần tử cha đã được tính toán chiều cao)
      left: 0,
      backgroundColor: 'white',
      border: '1px solid #ccc',
      borderRadius: '4px',
      maxHeight: '250px',
      overflowY: 'auto',
      width:'100%',
      zIndex: 1000, // Đảm bảo nổi lên trên các phần tử khác trong cùng stacking context
      // minWidth: '200px', // Điều chỉnh độ rộng nếu cần, hoặc width: '100%' để bằng th cha
      boxShadow: '0 4px 8px rgba(0,0,0,0.15)', // Tăng bóng đổ cho rõ ràng hơn
      // marginTop: '2px', // Có thể thêm một khoảng cách nhỏ nếu cần
    };

    const toggleOptions = (optionsSetter, currentVisibility) => {
        const willOpen = !currentVisibility;
        setShowSchoolOptions(optionsSetter === setShowSchoolOptions ? willOpen : false);
        setShowDistrictOptions(optionsSetter === setShowDistrictOptions ? willOpen : false);
        setShowProvinceOptions(optionsSetter === setShowProvinceOptions ? willOpen : false);
    };

    if (selectedCategory === 'individual') {
      return (
        <thead>
          <tr>
            <th style={{ position: 'relative' }}><i className="fas fa-trophy"></i> Hạng</th>
            <th style={{ position: 'relative' }}><i className="fas fa-user"></i> Tên</th>
            <th style={{ position: 'relative' }}><i className="fas fa-star"></i> Điểm</th>
            <th style={{ position: 'relative' }}> {/* QUAN TRỌNG: position: relative cho th */}
              <span style={headerTextStyle} onClick={() => toggleOptions(setShowSchoolOptions, showSchoolOptions)}>
                <i className="fas fa-school"></i> Trường 🔽
              </span>
              {showSchoolOptions && (
                <div style={optionsContainerStyle} className='filteraddcontainer' onClick={(e) => e.stopPropagation()}>
                  {renderCustomFilterOptions(schoolFilter, setSchoolFilter, uniqueSchools, "Tất cả Trường", () => setShowSchoolOptions(false))}
                </div>
              )}
            </th>
            <th style={{ position: 'relative' }}>
              <span style={headerTextStyle} onClick={() => toggleOptions(setShowDistrictOptions, showDistrictOptions)}>
                <i className="fas fa-map-marker-alt"></i> Huyện 🔽
              </span>
              {showDistrictOptions && (
                <div style={optionsContainerStyle} className='filteraddcontainer' onClick={(e) => e.stopPropagation()}>
                  {renderCustomFilterOptions(districtFilter, setDistrictFilter, uniqueDistricts, "Tất cả Huyện", () => setShowDistrictOptions(false))}
                </div>
              )}
            </th>
            <th style={{ position: 'relative' }}>
              <span style={headerTextStyle} onClick={() => toggleOptions(setShowProvinceOptions, showProvinceOptions)}>
                <i className="fas fa-city"></i> Tỉnh 🔽
              </span>
              {showProvinceOptions && (
                <div style={optionsContainerStyle} className='filteraddcontainer' onClick={(e) => e.stopPropagation()}>
                 {renderCustomFilterOptions(provinceFilter, setProvinceFilter, uniqueProvinces, "Tất cả Tỉnh", () => setShowProvinceOptions(false))}
                </div>
              )}
            </th>
          </tr>
        </thead>
      );
    }
    // Áp dụng 'position: relative' tương tự cho các <th> khác trong các category còn lại
    if (selectedCategory === 'school') {
        return (
          <thead>
            <tr>
              <th style={{ position: 'relative' }}><i className="fas fa-trophy"></i> Hạng</th>
              <th style={{ position: 'relative' }}>
                  <span style={headerTextStyle} onClick={() => toggleOptions(setShowSchoolOptions, showSchoolOptions)}>
                      <i className="fas fa-school"></i> Trường
                  </span>
                  {showSchoolOptions && (
                      <div style={optionsContainerStyle} className='filteraddcontainer' onClick={(e) => e.stopPropagation()}>
                          {renderCustomFilterOptions(schoolFilter, setSchoolFilter, uniqueSchools, "Tất cả Trường", () => setShowSchoolOptions(false))}
                      </div>
                  )}
              </th>
              <th style={{ position: 'relative' }}><i className="fas fa-star"></i> Tổng Điểm</th>
              <th style={{ position: 'relative' }}><i className="fas fa-users"></i> Số HS</th>
              <th style={{ position: 'relative' }}><i className="fas fa-percentage"></i> Điểm TB</th>
              <th style={{ position: 'relative' }}>
                  <span style={headerTextStyle} onClick={() => toggleOptions(setShowDistrictOptions, showDistrictOptions)}>
                      <i className="fas fa-map-marker-alt"></i> Huyện 🔽
                  </span>
                  {showDistrictOptions && (
                      <div style={optionsContainerStyle} className='filteraddcontainer' onClick={(e) => e.stopPropagation()}>
                          {renderCustomFilterOptions(districtFilter, setDistrictFilter, uniqueDistricts, "Tất cả Huyện", () => setShowDistrictOptions(false))}
                      </div>
                  )}
              </th>
              <th style={{ position: 'relative' }}>
                  <span style={headerTextStyle} onClick={() => toggleOptions(setShowProvinceOptions, showProvinceOptions)}>
                      <i className="fas fa-city"></i> Tỉnh 🔽
                  </span>
                  {showProvinceOptions && (
                      <div style={optionsContainerStyle} className='filteraddcontainer' onClick={(e) => e.stopPropagation()}>
                          {renderCustomFilterOptions(provinceFilter, setProvinceFilter, uniqueProvinces, "Tất cả Tỉnh", () => setShowProvinceOptions(false))}
                      </div>
                  )}
              </th>
            </tr>
          </thead>
        );
      }
      if (selectedCategory === 'districs') {
        return (
          <thead>
            <tr>
              <th style={{ position: 'relative' }}><i className="fas fa-trophy"></i> Hạng</th>
              <th style={{ position: 'relative' }}>
                  <span style={headerTextStyle} onClick={() => toggleOptions(setShowDistrictOptions, showDistrictOptions)}>
                      <i className="fas fa-map-marker-alt"></i> Huyện
                  </span>
                  {showDistrictOptions && (
                      <div style={optionsContainerStyle} className='filteraddcontainer' onClick={(e) => e.stopPropagation()}>
                          {renderCustomFilterOptions(districtFilter, setDistrictFilter, uniqueDistricts, "Tất cả Huyện", () => setShowDistrictOptions(false))}
                      </div>
                  )}
              </th>
              <th style={{ position: 'relative' }}><i className="fas fa-star"></i> Tổng Điểm</th>
              <th style={{ position: 'relative' }}><i className="fas fa-users"></i> Số HS</th>
              <th style={{ position: 'relative' }}><i className="fas fa-percentage"></i> Điểm TB</th>
              <th style={{ position: 'relative' }}>
                  <span style={headerTextStyle} onClick={() => toggleOptions(setShowProvinceOptions, showProvinceOptions)}>
                      <i className="fas fa-city"></i> Tỉnh 🔽
                  </span>
                  {showProvinceOptions && (
                      <div style={optionsContainerStyle} className='filteraddcontainer' onClick={(e) => e.stopPropagation()}>
                          {renderCustomFilterOptions(provinceFilter, setProvinceFilter, uniqueProvinces, "Tất cả Tỉnh", () => setShowProvinceOptions(false))}
                      </div>
                  )}
              </th>
            </tr>
          </thead>
        );
      }
      if (selectedCategory === 'provinces') {
        return (
          <thead>
            <tr>
              <th style={{ position: 'relative' }}><i className="fas fa-trophy"></i> Hạng</th>
              <th style={{ position: 'relative' }}>
                  <span style={headerTextStyle} onClick={() => toggleOptions(setShowProvinceOptions, showProvinceOptions)}>
                      <i className="fas fa-city"></i> Tỉnh
                  </span>
                  {showProvinceOptions && (
                      <div style={optionsContainerStyle} className='filteraddcontainer' onClick={(e) => e.stopPropagation()}>
                          {renderCustomFilterOptions(provinceFilter, setProvinceFilter, uniqueProvinces, "Tất cả Tỉnh", () => setShowProvinceOptions(false))}
                      </div>
                  )}
              </th>
              <th style={{ position: 'relative' }}><i className="fas fa-star"></i> Tổng Điểm</th>
              <th style={{ position: 'relative' }}><i className="fas fa-users"></i> Số HS</th>
              <th style={{ position: 'relative' }}><i className="fas fa-percentage"></i> Điểm TB</th>
            </tr>
          </thead>
        );
      }
    return null;
  };

  const renderTableRows = () => { // Giữ nguyên logic render rows, chỉ sửa key
    if (leaderboard.length === 0 && !loading) {
      return (
        <tr className="no-data">
          <td colSpan={selectedCategory === 'individual' ? 6 : (selectedCategory === 'provinces' ? 5 : (selectedCategory === 'school' ? 7 : 6) )}>
            Không có dữ liệu hoặc không có kết quả phù hợp với bộ lọc.
          </td>
        </tr>
      );
    }

    return leaderboard.map((entry, index) => { // index có thể dùng cho key nếu không có id
      let rankClass = '';
      let icon = null;
      const rank = entry.rank;

      if (rank === 1) { rankClass = 'top-user'; icon = <i className="fas fa-crown"></i>; }
      else if (rank === 2) { rankClass = 'second-user'; icon = <i className="fas fa-medal"></i>; }
      else if (rank === 3) { rankClass = 'third-user'; icon = <i className="fas fa-medal"></i>; }
      else { rankClass = 'other-user'; }

      // Tạo key ổn định hơn
      let rowKey = entry._id || `${selectedCategory}-${rank}-${index}`;
      if (selectedCategory === 'school') rowKey = entry.school ? `${entry.school}-${rank}`: rowKey;
      else if (selectedCategory === 'districs') rowKey = entry.district ? `${entry.district}-${rank}`: rowKey;
      else if (selectedCategory === 'provinces') rowKey = entry.province ? `${entry.province}-${rank}`: rowKey;


      if (selectedCategory === 'individual') {
        return (
          <tr key={rowKey} className={rankClass}>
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
          <tr key={rowKey} className={rankClass}>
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
      if (selectedCategory === 'districs') {
        return (
          <tr key={rowKey} className={rankClass}>
            <td data-label="Hạng">{icon} {rank}</td>
            <td data-label="Huyện">{entry.district}</td>
            <td data-label="Tổng Điểm">{entry.totalScore?.toFixed(0) || 0}</td>
            <td data-label="Số HS">{entry.studentCount}</td>
            <td data-label="Điểm TB">{entry.averageScore?.toFixed(2) || 0}</td>
            <td data-label="Tỉnh">{entry.province || 'N/A'}</td>
          </tr>
        );
      }
      if (selectedCategory === 'provinces') {
        return (
          <tr key={rowKey} className={rankClass}>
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
          <p className={selectedCategory === 'individual' ? 'selected' : ''} onClick={() => handleCategorySelect('individual')}>Cá Nhân</p>
          <p className={selectedCategory === 'school' ? 'selected' : ''} onClick={() => handleCategorySelect('school')}>Trường</p>
          <p className={selectedCategory === 'districs' ? 'selected' : ''} onClick={() => handleCategorySelect('districs')}>Huyện</p>
          <p className={selectedCategory === 'provinces' ? 'selected' : ''} onClick={() => handleCategorySelect('provinces')}>Tỉnh</p>
        </div>

        {loading && <p className="loading-text">Đang tải...</p>}

        {!loading && (
          <div className="table-responsive">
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