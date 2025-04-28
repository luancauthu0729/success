import React, { useState, useEffect } from 'react';
import axios from '../../../utils/axios';
import './questioncategory.css';
import { Link, useParams } from 'react-router-dom';

const BundleManagement = () => {
  const {  classId } = useParams(); // Lấy giá trị category từ URL params
  const [categories, setCategories] = useState([]);
  const [newbundle, setNewBundle] = useState('');
  const [classes, setClasses] = useState([]); // Danh sách lớp học
  const [selectedClass, setSelectedClass] = useState(''); // Lớp được chọn
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');
  useEffect(() => {
    fetchCategories();
    fetchClasses();
  }, []);
  // console.log(classId);
  useEffect(() => {
    if (classId) {
      // Tự động chọn lớp có category tương ứng từ params
      const selectedClass = classes.find(cls => cls._id === classId);
      if (selectedClass) {
        setSelectedClass(selectedClass._id); // Tự động chọn lớp
      }
    } else {
      // Nếu không có category từ URL, giữ giá trị mặc định cho selectedClass
      setSelectedClass('');
    }
  }, [classId, classes]);
 useEffect(()=>{
  fetchCategories();
 },[selectedClass])
  const fetchCategories = async () => {
    try {
      const response = await axios.get('/bundles/all', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      // Nếu có category từ URL, lọc categories tương ứng
      if (classId && !selectedClass) {
        const filteredBundles = response.data.filter(
          bundle => bundle.classId === classId
        );
        setCategories(filteredBundles);
      } else if(selectedClass ){
  
        // Nếu không có category từ URL, lấy tất cả categories
        const filteredBundles = response.data.filter(
          bundle => bundle.classId === selectedClass
        );

        setCategories(filteredBundles);
      }else{
        setCategories(response.data);
      }
    } catch (err) {
      setError('Failed to fetch categories');
    }
  };
  const handleEdit =async (bundle) => {
    try {
      if (editingId === bundle._id) {
            await axios.put(`/bundles/${bundle._id}`,{bundleName:editValue}, {
         headers: {
         Authorization: `Bearer ${localStorage.getItem('token')}`,
         },
       });
        console.log('New value:', editValue);
        setEditingId(null);
        fetchCategories() // Thoát chế độ chỉnh sửa
      } else {
        setEditingId(bundle._id); // Bật chế độ chỉnh sửa
        setEditValue(bundle.bundleName); // Khởi tạo giá trị input
      }
    } catch (error) {
      setError('Failed to delete category');
    }
  };
  const fetchClasses = async () => {
    try {
      const response = await axios.get('/class/all', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      setClasses(response.data);
    } catch (err) {
      setError('Failed to fetch classes');
    }
  };

  const handleAddCategory = async () => {
    if (!newbundle.trim()) {
      setError('Bundle name cannot be empty');
      return;
    }
    if (!selectedClass) {
      setError('Please select a class');
      return;
    }
    try {
      await axios.post(
        '/bundles/add',
        { bundleName: newbundle, classId: selectedClass },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );

      fetchCategories();
      setNewBundle('');
      // setSelectedClass('');
      setError(null);
    } catch (err) {
      setError('Failed to add category');
    }
  };

  const handleDeleteCategory = async bundle => {
    try {
      await axios.delete(`/bundles/delete/${bundle._id}`, {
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
      <h1 className="category-title">📚 Quản Lý Bộ Đề</h1>

      <div className="add-category">
        <div className="add-category-input">
          <input
            type="text"
            placeholder="Enter Bundle name"
            value={newbundle}
            onChange={e => setNewBundle(e.target.value)}
          />
          <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
            <option value="">Select Class</option>
            {classes.map(cls => (
              <option key={cls._id} value={cls._id}>
                {cls.className}
              </option>
            ))}
          </select>
        </div>

        <button onClick={handleAddCategory}>Add bundle</button>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="category-list">
        {categories.length > 0 ? (
          <ul>
            {categories.map(bundle => (
              <li key={bundle._id}>
              {editingId === bundle._id ? (
                <input
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                />
              ) : (
                <Link
                  to={`/teachercategory/${bundle._id}/`}
                  className="category-link"
                >
                  {bundle.bundleName} | {classes.find(classs => classs._id === bundle.classId)?.className || 'None'}
                </Link>
              )}
              <button onClick={() => handleEdit(bundle)}>
                ✏️ {editingId === bundle._id ? 'Confirm' : 'Edit'}
              </button>
              <button onClick={() => handleDeleteCategory(bundle)}>❌ Delete</button>
            </li>
            ))}
          </ul>
        ) : (
          <p>No categories available.</p>
        )}
      </div>
    </div>
  );
};

export default BundleManagement;
