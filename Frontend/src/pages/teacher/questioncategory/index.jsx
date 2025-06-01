import React, { useState, useEffect } from 'react';
import axios from '../../../utils/axios';
import './questioncategory.css';
import { Link, useParams } from 'react-router-dom';

const CategoryManagement = () => {
  const {  classId } = useParams(); // Lấy giá trị category từ URL params
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState('');
  const [scoreCategory, setScoreCategory] = useState('');
  const [duraCategory, setDuraCategory] = useState('');
  const [classes, setClasses] = useState([]); // Danh sách lớp học
  const [selectedClass, setSelectedClass] = useState(''); 
    const [selectedType, setSelectedType] = useState('');// Lớp được chọn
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
      const response = await axios.get('/categories/all', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      // Nếu có category từ URL, lọc categories tương ứng
      if (classId && !selectedClass) {
        const filteredCategories = response.data.filter(
          category => category.bundleId === classId
        );
        setCategories(filteredCategories);
      } else if(selectedClass ){
  
        // Nếu không có category từ URL, lấy tất cả categories
        const filteredCategories = response.data.filter(
          category => category.bundleId === selectedClass
        );

        setCategories(filteredCategories);
      }else{
        setCategories(response.data);
      }
    } catch (err) {
      setError('Failed to fetch categories');
    }
  };
  const handleEdit =  async(category) => {
    try {
      if (editingId === category._id) {
        await axios.put(`/categories/${category._id}`,{category:editValue}, {
          headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
       
      
        setEditingId(null);
        fetchCategories();
      } else {
        setEditingId(category._id);
        setEditValue(category.category);
      }
    } catch (error) {
      setError("error")
    }

  };
  const fetchClasses = async () => {
    try {
      const response = await axios.get('/bundles/all', {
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
    if (!newCategory.trim()) {
      setError('Category name cannot be empty');
      return;
    }
    if (!scoreCategory.trim()) {
      setError('Score cannot be empty');
      return;
    }
    if (!selectedClass) {
      setError('Please select a class');
      return;
    }
    try {
      await axios.post(
        '/categories/add',
        { category: newCategory, score: scoreCategory, bundleId: selectedClass,durationInSeconds:duraCategory,type:selectedType },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );

      fetchCategories();
      setNewCategory('');
      setScoreCategory('');
      // setSelectedClass('');
      setError(null);
    } catch (err) {
      setError('Failed to add category');
    }
  };

  const handleDeleteCategory = async category => {
    try {
      await axios.delete(`/categories/delete/${category._id}`, {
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
      <h1 className="category-title">📚 Quản Lý Đề</h1>

      <div className="add-category">
        <div className="add-category-input">
          <input
            type="text"
            placeholder="Enter category name"
            value={newCategory}
            onChange={e => setNewCategory(e.target.value)}
          />
          <input
            type="number" 
            placeholder="Enter total score"
            value={scoreCategory}
            onChange={e => setScoreCategory(e.target.value)}
          />
          {selectedType?   <input
            type="number" 
            placeholder="Enter Time"
            value={duraCategory}
            onChange={e => setDuraCategory(e.target.value)}
          />:''}
     
               <select value={selectedType} onChange={e => setSelectedType(e.target.value)}>
            <option value="">Select Type</option>
            
              <option key={0} value={0}>
                {'Ôn Luyện'}
              </option>
            <option key={1} value={1}>
                {'Thi Thật'}
              </option>
               <option key={2} value={2}>
                {'Flash Card'}
              </option>
          </select>
          <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
            <option value="">Select Bundle</option>
            {classes.map(cls => (
              <option key={cls._id} value={cls._id}>
                {cls.bundleName}
              </option>
            ))}
          </select>
        </div>

        <button onClick={handleAddCategory}>Add Category</button>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="category-list">
      {categories.length > 0 ? (
        <ul>
          {categories.map(category => (
            <li key={category._id}>
              {editingId === category._id ? (
                <input
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                />
              ) : (
                <Link
                  to={`/teacherquestion/${category._id}/${category.category}`}
                  className="category-link"
                >
                  {category.category} | {classes.find(classs => classs._id === category.bundleId)?.bundleName || 'None'} | {category.type?'Thi Thật':"Luyện"}
                </Link>
              )}
              <button onClick={() => handleEdit(category)}>
                ✏️ {editingId === category._id ? 'Confirm' : 'Edit'}
              </button>
              <button onClick={() => handleDeleteCategory(category)}>❌ Delete</button>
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

export default CategoryManagement;
