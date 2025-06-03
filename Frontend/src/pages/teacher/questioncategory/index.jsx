import React, { useState, useEffect } from 'react';
import axios from '../../../utils/axios'; // Assuming this is your configured axios instance
import styles from './questioncategory.module.css'; // Import CSS Module
import { Link, useParams } from 'react-router-dom';

// Simple Spinner component (can be a separate file or enhanced)
const Spinner = () => <div className={styles.spinner}></div>;

const CategoryManagement = () => {
  const { classId } = useParams();
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState('');
  const [scoreCategory, setScoreCategory] = useState('');
  const [duraCategory, setDuraCategory] = useState('');
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedType, setSelectedType] = useState(''); // 0: Ôn Luyện, 1: Thi Thật, 2: Flash Card
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingClasses, setIsFetchingClasses] = useState(false);

  const fetchCategories = async (currentClassId) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await axios.get('/categories/all', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      let filteredCategories = response.data;
      const targetClassId = currentClassId || selectedClass || classId;

      if (targetClassId) {
        filteredCategories = response.data.filter(
          category => category.bundleId === targetClassId
        );
      }
      setCategories(filteredCategories);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
      setError('⚠️ Failed to fetch categories. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchClasses = async () => {
    setIsFetchingClasses(true);
    setError(null);
    try {
      const response = await axios.get('/bundles/all', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      setClasses(response.data);
      // If classId is in URL params, try to set it as selectedClass
      if (classId && response.data.some(cls => cls._id === classId)) {
        setSelectedClass(classId);
      }
    } catch (err) {
      console.error('Failed to fetch classes:', err);
      setError('⚠️ Failed to fetch classes. Please try again.');
    } finally {
      setIsFetchingClasses(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []); // Fetch classes once on mount

  useEffect(() => {
    // If classId from URL exists and classes are loaded, select it
    if (classId && classes.length > 0) {
      const classExists = classes.find(cls => cls._id === classId);
      if (classExists) {
        setSelectedClass(classId);
        // Fetch categories for this classId if it wasn't selected before
        if (selectedClass !== classId) {
            fetchCategories(classId);
        }
      } else {
        setSelectedClass(''); // classId from URL is not valid
        fetchCategories(); // Fetch all or based on current selectedClass (which might be empty)
      }
    } else if (!classId) {
      // If no classId in URL, fetch based on currently selectedClass (could be all if empty)
      fetchCategories(selectedClass);
    }
  }, [classId, classes]); // Re-run if classId or classes list changes

  useEffect(() => {
    // Fetch categories when selectedClass changes, but not if classId is present (handled above)
    if (!classId && (selectedClass || selectedClass === '')) {
        fetchCategories(selectedClass);
    }
  }, [selectedClass]); // Only listen to selectedClass changes


  const handleAddCategory = async (e) => {
    e.preventDefault(); // Prevent default form submission
    if (!newCategory.trim()) {
      setError('Category name cannot be empty.');
      return;
    }
    if (!scoreCategory.trim()) {
      setError('Score cannot be empty.');
      return;
    }
    if (!selectedClass) {
      setError('Please select a bundle.');
      return;
    }
    if (selectedType === '') { // Ensure a type is selected
        setError('Please select a type.');
        return;
    }
    if (selectedType === '1' && !duraCategory.trim()){ // Duration required for "Thi Thật"
        setError('Duration cannot be empty for "Thi Thật".');
        return;
    }

    setIsLoading(true);
    setError(null);
    try {
      await axios.post(
        '/categories/add',
        {
          category: newCategory,
          score: scoreCategory,
          bundleId: selectedClass,
          durationInSeconds: selectedType === '1' ? duraCategory : null, // Only send duration for "Thi Thật"
          type: selectedType,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );
      await fetchCategories(selectedClass); // Refetch categories for the current class
      setNewCategory('');
      setScoreCategory('');
      setDuraCategory('');
      // Don't reset selectedClass or selectedType, user might want to add multiple to same class/type
      setError(null); // Clear previous errors
    } catch (err) {
      console.error('Failed to add category:', err);
      setError(err.response?.data?.message || '⚠️ Failed to add category. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = async (category) => {
    if (editingId === category._id) {
      if (!editValue.trim()) {
        setError("Category name cannot be empty for editing.");
        return;
      }
      setIsLoading(true);
      setError(null);
      try {
        await axios.put(`/categories/${category._id}`, { category: editValue }, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
        setEditingId(null);
        setEditValue('');
        await fetchCategories(selectedClass); // Refetch
      } catch (error) {
        console.error('Failed to update category:', error);
        setError('⚠️ Failed to update category.');
      } finally {
        setIsLoading(false);
      }
    } else {
      setEditingId(category._id);
      setEditValue(category.category);
      setError(null); // Clear error when starting edit
    }
  };

  const handleDeleteCategory = async (category) => {
    if (window.confirm(`Are you sure you want to delete "${category.category}"?`)) {
      setIsLoading(true);
      setError(null);
      try {
        await axios.delete(`/categories/delete/${category._id}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
        await fetchCategories(selectedClass); // Refetch
      } catch (err) {
        console.error('Failed to delete category:', err);
        setError('⚠️ Failed to delete category. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const getCategoryTypeName = (type) => {
    if (type === 0 || type === "0") return "Ôn Luyện"; // Practice
    if (type === 1 || type === "1") return "Thi Thật"; // Real Test
    if (type === 2 || type === "2") return "Flash Card";
    return "Unknown Type";
  };


  return (
    <div className={styles.pageContainer}>
      <div className={styles.contentWrapper}>
        <h1 className={styles.title}>📚 Quản Lý Đề Thi</h1>

        <form onSubmit={handleAddCategory} className={styles.addCategorySection}>
          <h2 className={styles.subTitle}>Thêm Đề Thi</h2>
          <div className={styles.formGrid}>
            <input
              type="text"
              placeholder="Tên đề mục (e.g., Chapter 1 Review)"
              value={newCategory}
              onChange={e => setNewCategory(e.target.value)}
              className={styles.formInput}
              aria-label="Category Name"
            />
            <input
              type="number"
              placeholder="Tổng điểm (e.g., 100)"
              value={scoreCategory}
              onChange={e => setScoreCategory(e.target.value)}
              className={styles.formInput}
              aria-label="Total Score"
            />
             <select
              value={selectedType}
              onChange={e => setSelectedType(e.target.value)}
              className={styles.formSelect}
              aria-label="Select Type"
            >
              <option value="" disabled>-- Chọn loại --</option>
              <option value="0">Ôn Luyện</option>
              <option value="1">Thi Thật</option>
              <option value="2">Flash Card</option>
            </select>

            {selectedType === '1' && ( // Only show duration for "Thi Thật"
              <input
                type="number"
                placeholder="Thời gian (giây, e.g., 3600)"
                value={duraCategory}
                onChange={e => setDuraCategory(e.target.value)}
                className={styles.formInput}
                aria-label="Duration in Seconds"
              />
            )}
            <select
              value={selectedClass}
              onChange={e => setSelectedClass(e.target.value)}
              className={styles.formSelect}
              aria-label="Select Bundle"
              disabled={isFetchingClasses}
            >
              <option value="" disabled>{isFetchingClasses ? "Loading bundles..." : "-- Chọn Bộ Đề --"}</option>
              {classes.map(cls => (
                <option key={cls._id} value={cls._id}>
                  {cls.bundleName}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className={styles.addButton} disabled={isLoading}>
            {isLoading && !editingId ? <Spinner/> : '➕ Thêm Đề Mục'}
          </button>
        </form>

        {error && <p className={styles.errorMessage}>{error}</p>}

        <div className={styles.categoryListContainer}>
          <h2 className={styles.subTitle}>Danh Sách Đề Mục</h2>
          {isLoading && categories.length === 0 && <div className={styles.loadingContainer}><Spinner /><p>Loading categories...</p></div>}
          {!isLoading && categories.length === 0 && !error && (
            <p className={styles.noCategoriesMessage}>Không có đề mục nào. Hãy thêm một đề mục mới!</p>
          )}

          {categories.length > 0 && (
            <ul className={styles.list}>
              {categories.map(category => (
                <li key={category._id} className={`${styles.listItem} ${editingId === category._id ? styles.editingItem : ''}`}>
                  {editingId === category._id ? (
                    <input
                      type="text"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className={styles.editInput}
                      autoFocus
                    />
                  ) : (
                    <Link
                      to={`/teacherquestion/${category._id}/${encodeURIComponent(category.category)}`}
                      className={styles.categoryLink}
                    >
                      <span className={styles.categoryName}>{category.category}</span>
                      <span className={styles.categoryMeta}>
                        Gói: {classes.find(cls => cls._id === category.bundleId)?.bundleName || 'N/A'}
                      </span>
                       <span className={styles.categoryMeta}>
                        Loại: {getCategoryTypeName(category.type)}
                      </span>
                      {category.type === 1 && category.durationInSeconds && (
                        <span className={styles.categoryMeta}>
                          Thời gian: {category.durationInSeconds} giây
                        </span>
                      )}
                    </Link>
                  )}
                  <div className={styles.actions}>
                    <button
                      onClick={() => handleEdit(category)}
                      className={`${styles.actionButton} ${editingId === category._id ? styles.confirmButton : styles.editButton}`}
                      disabled={isLoading && editingId === category._id}
                    >
                      {isLoading && editingId === category._id ? <Spinner/> : (editingId === category._id ? '💾 Lưu' : '✏️ Sửa')}
                    </button>
                    <button
                      onClick={() => handleDeleteCategory(category)}
                      className={`${styles.actionButton} ${styles.deleteButton}`}
                      disabled={isLoading}
                    >
                     🗑️ Xóa
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default CategoryManagement;