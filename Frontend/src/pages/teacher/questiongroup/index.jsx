import React, { useState, useEffect } from 'react';
import axios from '../../../utils/axios';
import './questiongroup.css';
import { Link } from 'react-router-dom';

const GroupManagement = () => {
  const [groups, setGroups] = useState([]);
  const [newGroup, setNewGroup] = useState(''); // Danh sách lớp học // Lớp được chọn
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');
  useEffect(() => {
    fetchCategories();
  }, []);
  // console.log(classId);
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

  // const fetchClasses = async () => {
  //   try {
  //     const response = await axios.get('/class/all', {
  //       headers: {
  //         Authorization: `Bearer ${localStorage.getItem('token')}`,
  //       },
  //     });
  //     setClasses(response.data);
  //   } catch (err) {
  //     setError('Failed to fetch classes');
  //   }
  // };
  const handleEdit =  async (group) => {
    try {
      if (editingId === group._id) {
        await axios.put(`/groupquestions/${group._id}`,{groupName:editValue}, {
          headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
        fetchCategories()
        setEditingId(null);
      } else {
        setEditingId(group._id);
        setEditValue(group.groupName);
      }
    } catch (error) {
      setError("error")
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
        { groupName: newGroup},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );

      fetchCategories();
      setNewGroup('');
      // setSelectedClass('');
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
          {/* <input
            type="number"
            placeholder="Enter total score"
            value={scoreCategory}
            onChange={e => setScoreCategory(e.target.value)}
          /> */}
          {/* <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
            <option value="">Select Class</option>
            {classes.map(cls => (
              <option key={cls._id} value={cls._id}>
                {cls.className}
              </option>
            ))}
          </select> */}
        </div>

        <button onClick={handleAddCategory}>Thêm Nhóm</button>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="category-list">
      {groups.length > 0 ? (
        <ul>
          {groups.map(group => (
            <li key={group._id}>
              {editingId === group._id ? (
                <input
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                />
              ) : (
                <Link
                  to={`/teacherquestiongroup/${group._id}/${group.groupName}`}
                  className="category-link"
                >
                  {group.groupName}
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
        <p>No group available.</p>
      )}
    </div>
    </div>
  );
};

export default GroupManagement;
