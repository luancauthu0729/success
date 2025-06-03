import React, { useState, useEffect } from 'react';
import axios from '../../../utils/axios'; // Giả sử đường dẫn này đúng
import './questiongroup.css'; // Giả sử file CSS này tồn tại và đúng
import { Link } from 'react-router-dom';

const GroupManagement = () => {
  const [groups, setGroups] = useState([]);
  const [newGroup, setNewGroup] = useState('');
  const [selectedType, setSelectedType] = useState(0);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');

  // --- State cho bộ lọc ---
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterBundleName, setFilterBundleName] = useState('');
  const [allBundleNames, setAllBundleNames] = useState([]);
  const [filterClassName, setFilterClassName] = useState('');
  const [allClassNames, setAllClassNames] = useState([]);

  const fetchGroupsAndCategories = async () => {
    try {
      const response = await axios.get('/groupquestions/all', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      setGroups(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch groups. Please check your connection or login status.');
      console.error("Fetch groups error:", err);
    }
  };

  useEffect(() => {
    fetchGroupsAndCategories();
  }, []);

  useEffect(() => {
    if (groups && groups.length > 0) {
      const uniqueBundleNames = new Set();
      const uniqueClassNames = new Set();

      groups.forEach(group => {
        if (Array.isArray(group.categories) && group.categories.length > 0) {
          group.categories.forEach(cat => {
            if (cat.bundle && cat.bundle.name) {
              uniqueBundleNames.add(cat.bundle.name);
            }
            if (cat.class && cat.class.name) {
              uniqueClassNames.add(cat.class.name);
            }
          });
        }
      });

      const sortedBundleNames = Array.from(uniqueBundleNames).sort((a, b) => a.localeCompare(b));
      setAllBundleNames(['', ...sortedBundleNames]);

      const sortedClassNames = Array.from(uniqueClassNames).sort((a, b) => a.localeCompare(b));
      setAllClassNames(['', ...sortedClassNames]);

    } else {
      setAllBundleNames(['']);
      setAllClassNames(['']);
    }
  }, [groups]);

  const handleEdit = async (group) => {
    try {
      if (editingId === group._id) {
        if (!editValue.trim()) {
          setError("Group name cannot be empty for update.");
          return;
        }
        await axios.put(`/groupquestions/${group._id}`, { groupName: editValue }, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
        fetchGroupsAndCategories();
        setEditingId(null);
        setEditValue('');
        setError(null);
      } else {
        setEditingId(group._id);
        setEditValue(group.groupName);
      }
    } catch (err) { // Đổi 'error' thành 'err' cho nhất quán
      setError("Error updating group");
      console.error("Update group error:", err);
    }
  };

  // Đổi tên: handleAddCategory -> handleAddGroup
  const handleAddGroup = async () => {
    if (!newGroup.trim()) {
      setError('Group name cannot be empty');
      return;
    }
    try {
      await axios.post(
        '/groupquestions/add',
        { groupName: newGroup, type: selectedType },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );
      fetchGroupsAndCategories();
      setNewGroup('');
      setSelectedType(0);
      setError(null);
    } catch (err) {
      setError('Failed to add group');
      console.error("Add group error:", err);
    }
  };

  // Đổi tên: handleDeleteCategory -> handleDeleteGroup
  const handleDeleteGroup = async (groupToDelete) => {
    if (window.confirm(`Are you sure you want to delete group "${groupToDelete.groupName}"?`)) {
      try {
        await axios.delete(`/groupquestions/delete/${groupToDelete._id}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
        fetchGroupsAndCategories();
        setError(null);
      } catch (err) {
        setError('Failed to delete group');
        console.error("Delete group error:", err);
      }
    }
  };

  // --- Hàm reset bộ lọc ---
  const handleResetFilters = () => {
    setSearchTerm('');
    setFilterType('');
    setFilterBundleName('');
    setFilterClassName('');
  };

  const filteredGroups = groups.filter(group => {
    const nameMatch = group.groupName && group.groupName.toLowerCase().includes(searchTerm.toLowerCase());
    const typeMatch = filterType === '' || group.type === parseInt(filterType);
    const bundleNameMatch = filterBundleName === '' ||
      (Array.isArray(group.categories) && group.categories.some(cat => cat.bundle && cat.bundle.name === filterBundleName));
    const classNameMatch = filterClassName === '' ||
      (Array.isArray(group.categories) && group.categories.some(cat => cat.class && cat.class.name === filterClassName));
    return nameMatch && typeMatch && bundleNameMatch && classNameMatch;
  });

  const getTypeDisplayName = (typeValue) => {
    const typeInt = parseInt(typeValue);
    switch (typeInt) {
      case 0: return "Thường";
      case 1: return "Đọc đoạn văn và viết trả lời câu hỏi";
      case 2: return "Bài Đọc Chọn ACBD điền chỗ trống";
      case 3: return "Bài Đọc Trả lời câu hỏi bằng cách chọn ABCD";
      case 4: return "Flash Card";
      default: return "Không xác định";
    }
  };

  return (
    <div className="category-container"> {/* Giữ nguyên category-container cho layout tổng */}
      <h1 className="category-title">📚 Quản Lý Nhóm Câu Hỏi</h1>

      <div className="add-category"> {/* Section thêm nhóm */}
        <div className="add-category-input">
          <input
            type="text"
            placeholder="Enter group name"
            value={newGroup}
            onChange={e => setNewGroup(e.target.value)}
          />
          <select value={selectedType} onChange={e => setSelectedType(parseInt(e.target.value))}>
            <option value={0}>Thường</option>
            <option value={1}>Đọc đoạn văn và viết trả lời câu hỏi</option>
            <option value={2}>Bài Đọc Chọn ACBD điền chỗ trống</option>
            <option value={3}>Bài Đọc Trả lời câu hỏi bằng cách chọn ABCD</option>
            <option value={4}>Flash Card</option>
          </select>
        </div>
        <button onClick={handleAddGroup}>Thêm Nhóm</button>
      </div>

      {error && <p className="error-message">{error}</p>} {/* style color đã có trong CSS */}

      {/* --- Khu vực bộ lọc đã được làm đẹp --- */}
      <div className="filter-controls">
        <div className="filter-item">
          <label htmlFor="searchTerm" className="filter-label">Tên nhóm:</label>
          <input
            id="searchTerm"
            type="text"
            placeholder="Lọc theo tên nhóm..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="filter-input"
          />
        </div>

        <div className="filter-item">
          <label htmlFor="filterType" className="filter-label">Loại nhóm:</label>
          <select
            id="filterType"
            value={filterType}
            onChange={e => setFilterType(e.target.value)}
            className="filter-select"
          >
            <option value="">Tất cả các loại</option>
            <option value="0">Thường</option>
            <option value="1">Đọc đoạn văn và viết trả lời câu hỏi</option>
            <option value="2">Bài Đọc Chọn ACBD điền chỗ trống</option>
            <option value="3">Bài Đọc Trả lời câu hỏi bằng cách chọn ABCD</option>
            <option value="4">Flash Card</option>
          </select>
        </div>

        <div className="filter-item">
          <label htmlFor="filterBundleName" className="filter-label">Bundle Name:</label>
          <select
            id="filterBundleName"
            value={filterBundleName}
            onChange={e => setFilterBundleName(e.target.value)}
            className="filter-select"
          >
            {allBundleNames.map((bundleName, index) => (
              <option key={`bundle-${bundleName}-${index}`} value={bundleName}> {/* Key tốt hơn */}
                {bundleName === '' ? 'Tất cả Bundle' : bundleName}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-item">
          <label htmlFor="filterClassName" className="filter-label">Class Name:</label>
          <select
            id="filterClassName"
            value={filterClassName}
            onChange={e => setFilterClassName(e.target.value)}
            className="filter-select"
          >
            {allClassNames.map((className, index) => (
              <option key={`class-${className}-${index}`} value={className}> {/* Key tốt hơn */}
                {className === '' ? 'Tất cả Class' : className}
              </option>
            ))}
          </select>
        </div>
        <div className="filter-item filter-item-action"> {/* Để button căn chỉnh phù hợp */}
            <button onClick={handleResetFilters} className="filter-reset-button">
              Xóa bộ lọc
            </button>
        </div>
      </div>

      <div className="category-list">
        {filteredGroups.length > 0 ? (
          <ul>
            {filteredGroups.map(group => (
              <li key={group._id}>
                {editingId === group._id ? (
                  <input
                    type="text"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="edit-group-input" // Thêm class để style nếu cần
                  />
                ) : (
                  <div className="group-info"> {/* Bọc thông tin nhóm */}
                    <Link
                      to={`/teacherquestiongroup/${group._id}/${encodeURIComponent(group.groupName)}/${group.type}`}
                      className="category-link"
                    >
                      <strong>{group.groupName}</strong> | {getTypeDisplayName(group.type)} (Count: {group.questionCount || 0})
                    </Link>
                    {Array.isArray(group.categories) && group.categories.length > 0 && (
                      <div className="group-categories-details">
                        {group.categories.map((cat, idx) => (
                          <div key={idx} className="category-detail-item">
                            - Cat: {cat.name || 'N/A'} (Bundle: {cat.bundle?.name || 'N/A'}, Class: {cat.class?.name || 'N/A'})
                          </div>
                        ))}
                      </div>
                    )}
                    {Array.isArray(group.categories) && group.categories.length === 0 && (
                       <div className="group-categories-details">
                          <div className="category-detail-item">- No categories assigned</div>
                       </div>
                    )}
                  </div>
                )}
                <div className="group-actions"> {/* Bọc các nút action */}
                  <button className="edit-button" onClick={() => handleEdit(group)}>
                    {editingId === group._id ? '✅ Lưu' : '✏️ Sửa'}
                  </button>
                  <button className="delete-button" onClick={() => handleDeleteGroup(group)}>❌ Xóa</button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p>Không có nhóm câu hỏi nào phù hợp với bộ lọc hoặc chưa có nhóm nào được tạo.</p>
        )}
      </div>
    </div>
  );
};

export default GroupManagement;