import React, { useState, useEffect } from 'react';
import axios from '../../../utils/axios';
import './questiongroup.css';
import { Link } from 'react-router-dom';

const GroupManagement = () => {
  const [groups, setGroups] = useState([]);
  const [newGroup, setNewGroup] = useState('');
  const [selectedType, setSelectedType] = useState(0); // Dùng cho việc thêm mới
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');

  // --- State cho bộ lọc ---
  const [searchTerm, setSearchTerm] = useState(''); // State cho từ khóa tìm kiếm tên nhóm
  const [filterType, setFilterType] = useState(''); // State cho loại nhóm để lọc (để '' là không lọc theo loại)
  // --- Kết thúc State cho bộ lọc ---

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await axios.get('/groupquestions/all', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      setGroups(response.data);
    } catch (err) {
      setError('Failed to fetch categories');
    }
  };

  const handleEdit = async (group) => {
    try {
      if (editingId === group._id) {
        await axios.put(`/groupquestions/${group._id}`, { groupName: editValue }, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
        fetchCategories();
        setEditingId(null);
      } else {
        setEditingId(group._id);
        setEditValue(group.groupName);
      }
    } catch (error) {
      setError("error updating group");
    }
  };

  const handleAddCategory = async () => {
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
      fetchCategories();
      setNewGroup('');
      setSelectedType(0); // Reset lại selectedType sau khi thêm
      setError(null);
    } catch (err) {
      setError('Failed to add group');
    }
  };

  const handleDeleteCategory = async category => {
    try {
      await axios.delete(`/groupquestions/delete/${category._id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      fetchCategories();
    } catch (err) {
      setError('Failed to delete category');
    }
  };

  // --- Logic lọc ---
  const filteredGroups = groups.filter(group => {
    const nameMatch = group.groupName.toLowerCase().includes(searchTerm.toLowerCase());
    const typeMatch = filterType === '' || group.type === parseInt(filterType); // So sánh số nguyên
    return nameMatch && typeMatch;
  });
  // --- Kết thúc logic lọc ---

  const getTypeDisplayName = (typeValue) => {
    const typeInt = parseInt(typeValue); // Đảm bảo type là số nguyên để so sánh
    switch (typeInt) {
      case 0: return "Thường";
      case 1: return "Đọc đoạn văn và viết trả lời câu hỏi";
      case 2: return "Bài Đọc Chọn ACBD điền chỗ trống";
      case 3: return "Bài Đọc Trả lời câu hỏi bằng cách chọn ABCD";
      case 4: return "Flash Card";
      default: return "Loại bài không xác định";
    }
  };

  return (
    <div className="category-container">
      <h1 className="category-title">📚 Quản Lý Nhóm Câu Hỏi</h1>

      <div className="add-category">
        <div className="add-category-input">
          <input
            type="text"
            placeholder="Enter group name"
            value={newGroup}
            onChange={e => setNewGroup(e.target.value)}
          />
          <select value={selectedType} onChange={e => setSelectedType(parseInt(e.target.value))}>
            {/* Giữ nguyên các option như cũ, đảm bảo value là số */}
            <option value={0}>Thường</option>
            <option value={1}>Đọc đoạn văn và viết trả lời câu hỏi</option>
            <option value={2}>Bài Đọc Chọn ACBD điền chỗ trống</option>
            <option value={3}>Bài Đọc Trả lời câu hỏi bằng cách chọn ABCD</option>
            <option value={4}>Flash Card</option>
          </select>
        </div>
        <button onClick={handleAddCategory}>Thêm Nhóm</button>
      </div>

      {error && <p className="error-message">{error}</p>}

      {/* --- Khu vực bộ lọc --- */}
      <div className="filter-section" style={{ margin: '20px 0', display: 'flex', gap: '10px' }}>
        <input
          type="text"
          placeholder="Lọc theo tên nhóm..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          style={{ padding: '10px', width: '300px' }}
        />
        <select
          value={filterType}
          onChange={e => setFilterType(e.target.value)} // value ở đây là string, sẽ được parseInt khi lọc
          style={{ padding: '10px' }}
        >
          <option value="">Tất cả các loại</option>
          <option value="0">Thường</option>
          <option value="1">Đọc đoạn văn và viết trả lời câu hỏi</option>
          <option value="2">Bài Đọc Chọn ACBD điền chỗ trống</option>
          <option value="3">Bài Đọc Trả lời câu hỏi bằng cách chọn ABCD</option>
          <option value="4">Flash Card</option>
        </select>
      </div>
      {/* --- Kết thúc khu vực bộ lọc --- */}

      <div className="category-list">
        {/* Sử dụng filteredGroups thay vì groups */}
        {filteredGroups.length > 0 ? (
          <ul>
            {filteredGroups.map(group => (
              <li key={group._id}>
                {editingId === group._id ? (
                  <input
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                  />
                ) : (
                  <Link
                    to={`/teacherquestiongroup/${group._id}/${group.groupName}/${group.type}`}
                    className="category-link"
                  >
                    {group.groupName} | {getTypeDisplayName(group.type)}
                  </Link>
                )}
                <button onClick={() => handleEdit(group)}>
                  ✏️ {editingId === group._id ? 'Confirm' : 'Edit'}
                </button>
                <button onClick={() => handleDeleteCategory(group)}>❌ Delete</button>
              </li>
            ))}
          </ul>
        ) : (
          <p>No group available or matches the filter.</p>
        )}
      </div>
    </div>
  );
};

export default GroupManagement;