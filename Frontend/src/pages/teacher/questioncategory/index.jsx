import React, { useState, useEffect } from 'react';
import axios from '../../../utils/axios';
import './questioncategory.css';
import { Link, useParams } from 'react-router-dom';

const CategoryManagement = () => {
  const {  classId } = useParams(); // Lấy giá trị category từ URL params
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState('');
  const [scoreCategory, setScoreCategory] = useState('');
  const [classes, setClasses] = useState([]); // Danh sách lớp học
  const [selectedClass, setSelectedClass] = useState(''); // Lớp được chọn
  const [error, setError] = useState(null);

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
      console.log("chay roi",selectedClass)
      const response = await axios.get('/categories/all', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      // Nếu có category từ URL, lọc categories tương ứng
      if (classId && !selectedClass) {
        const filteredCategories = response.data.filter(
          category => category.classId === classId
        );
        setCategories(filteredCategories);
      } else if(selectedClass ){
        console.log("fillter",selectedClass)
        // Nếu không có category từ URL, lấy tất cả categories
        const filteredCategories = response.data.filter(
          category => category.classId === selectedClass
        );
        console.log("fillter",filteredCategories)
        setCategories(filteredCategories);
      }else{
        setCategories(response.data);
      }
    } catch (err) {
      setError('Failed to fetch categories');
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
        { category: newCategory, score: scoreCategory, classId: selectedClass },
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
      await axios.delete(`/teacherquestions/deleteall/${category.category}`, {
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
      <h1 className="category-title">📚 Manage Categories</h1>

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
          <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
            <option value="">Select Class</option>
            {classes.map(cls => (
              <option key={cls._id} value={cls._id}>
                {cls.className}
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
                <Link
                  to={`/teacherquestion/${category._id}/${category.category}`}
                  className="category-link"
                >
                  {category.category} | {classes.find(classs => classs._id === category.classId)?.className || 'None'}
                </Link>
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
