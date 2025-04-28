import React, { useState, useEffect } from 'react';
import axios from '../../../utils/axios';
import './questioncategory.css';
import { Link } from 'react-router-dom';

const ClassManagement = () => {
  const [Classs, setClasss] = useState([]);
  const [newClassname, setNewClassname] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');
  // const [scoreCategory, setScoreCategory] = useState('');
  const [error, setError] = useState(null);

  const fetchClasses = async () => {
    try {
      const response = await axios.get('/class/all', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      setClasss(response.data);
    } catch (err) {
      setError('Failed to fetch categories');
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  const handleAddClass = async () => {
    if (!newClassname.trim()) {
      setError('Category name cannot be empty');
      return;
    }
    // if (!scoreCategory.trim()) {
    //   setError('Score cannot be empty');
    //   return;
    // }
    try {
      const response = await axios.post(
        '/class/add',
        { className: newClassname },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );

      fetchClasses();
      setNewClassname('');
      setError(null);
    } catch (err) {
      setError('Failed to add category');
    }
  };

  const handleDeleteCategory = async category => {
    try {
      await axios.delete(`/class/delete/${category._id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      fetchClasses();
    } catch (err) {
      setError('Failed to delete category');
    }
  };
  const handleEdit = async(classs) => {
    try {
      if (editingId === classs._id) {
            await axios.put(`/class/${classs._id}`,{className:editValue}, {
         headers: {
         Authorization: `Bearer ${localStorage.getItem('token')}`,
         },
       });
        console.log('New value:', editValue);
        setEditingId(null);
        fetchClasses() // Thoát chế độ chỉnh sửa
      } else {
        setEditingId(classs._id); // Bật chế độ chỉnh sửa
        setEditValue(classs.className); // Khởi tạo giá trị input
      }
    } catch (error) {
      setError('Failed to delete category');
    }

  };
  // const handleEdit = async category => {
  //   try {
  //     // await axios.delete(`/class/delete/${category._id}`, {
  //     //   headers: {
  //     //     Authorization: `Bearer ${localStorage.getItem('token')}`,
  //     //   },
  //     // });
  //        if(edit){
  //       console.log('data')
  //        }else{
  //         setEdit(true);
  //        }
  //     fetchClasses();
  //   } catch (err) {
  //     setError('Failed to delete category');
  //   }
  // };
  return (
    <div className="category-container">
      <h1 className="category-title">📚  Quản Lý Lớp Học</h1>

      <div className="add-category">
        <div className='add-category-input'>
        <input
          type="text"
          placeholder="Enter Class name"
          value={newClassname}
          onChange={e => setNewClassname(e.target.value)}
        />
          {/* <input
          type="number"
          placeholder="Enter total score"
          value={scoreCategory}
          onChange={e => setScoreCategory(e.target.value)}
        /> */}
        </div>
      
        <button onClick={handleAddClass}>Add Class</button>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="category-list">
        {Classs.length > 0 ? (
  <ul>
  {Classs.map(classs => (
    <li key={classs._id}>
      {editingId === classs._id ? (
        <input
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
        />
      ) : (
        <Link to={`/teacherbundle/${classs._id}`} className="category-link">
          {classs.className}
        </Link>
      )}

      <button onClick={() => handleEdit(classs)}>
        ✏️ {editingId === classs._id ? 'Confirm' : 'Edit'}
      </button>

      <button onClick={() => handleDeleteCategory(classs)}>
        ❌ Delete
      </button>
    </li>
  ))}
</ul>
        ) : (
          <p>No Class available.</p>
        )}
      </div>
    </div>
  );
};

export default ClassManagement;
