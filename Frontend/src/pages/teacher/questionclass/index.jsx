import React, { useState, useEffect } from 'react';
import axios from '../../../utils/axios';
import styles from './ClassManagement.module.css';
import { Link } from 'react-router-dom';
import EditClassModal from '../../../components/EditPopup';

const ClassManagement = () => {
  const [classes, setClasses] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState(null);

  // --- State cho form thêm lớp nhanh (Logic từ file của bạn) ---
  const [newClassname, setNewClassname] = useState('');
  const [newClassprice, setNewClassprice] = useState(50000);
  const [newClasspublish, setNewClasspublish] = useState(false);
  
  // --- State quản lý modal (Cấu trúc lại cho gọn gàng) ---
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentClassData, setCurrentClassData] = useState(null); // Chỉ cần 1 state cho dữ liệu modal

  const fetchClasses = async () => {
    try {
      const response = await axios.get('/class/all', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      setClasses(response.data);
    } catch (err) {
      setError('Không thể tải danh sách lớp học. Vui lòng thử lại.');
      console.error(err);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  const handleAddClass = async () => {
    if (!newClassname.trim()) {
      setError('Tên lớp học không được để trống');
      return;
    }
    try {
      await axios.post(
        '/class/add',
        { className: newClassname, price: newClassprice, publish: newClasspublish },
        {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        }
      );
      fetchClasses();
      setNewClassname('');
      setNewClassprice(50000);
      setNewClasspublish(false);
      setError(null);
    } catch (err) {
      setError('Thêm lớp học thất bại. Vui lòng thử lại.');
      console.error(err);
    }
  };

  const handleDeleteCategory = async (category) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa lớp "${category.className}"?`)) {
      return;
    }
    try {
      await axios.delete(`/class/delete/${category._id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      fetchClasses();
    } catch (err) {
      setError('Xóa lớp học thất bại. Vui lòng thử lại.');
      console.error(err);
    }
  };

  const openEditModal = (currentClass) => {
    setIsEditMode(true);
    setCurrentClassData(currentClass); // Truyền toàn bộ object vào state
    setShowModal(true);
  };

  const openAddDetailModal = () => {
    setIsEditMode(false);
    setCurrentClassData(null); // Đặt là null khi thêm mới
    setShowModal(true);
  };

  const handleModalSuccess = () => {
    fetchClasses();
    setShowModal(false);
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>📚 Quản Lý Lớp Học</h1>

      <div className={styles.addSection}>
        <h2 className={styles.addSectionTitle}>Thêm Lớp Học Mới</h2>
        <div className={styles.addInputsContainer}>
          <input
            type="text"
            placeholder="Nhập tên lớp học (cơ bản)"
            value={newClassname}
            onChange={e => setNewClassname(e.target.value)}
            className={styles.addInput}
          />
          <input
            type="number"
            placeholder="Nhập giá tiền"
            value={newClassprice}
            onChange={e => setNewClassprice(Number(e.target.value))}
            className={styles.addInput}
          />
          <div className={styles.publishContainer}>
            <input
              type="checkbox"
              id="newClassPublishCheckbox"
              checked={newClasspublish}
              onChange={e => setNewClasspublish(e.target.checked)}
              className={styles.checkboxInput}
            />
            <label htmlFor="newClassPublishCheckbox">Xuất bản ngay</label>
          </div>
        </div>
        
        <div className={styles.buttonContainer}>
          <button onClick={handleAddClass} className={styles.addButton}>
            Thêm Lớp
          </button>
          <button onClick={openAddDetailModal} className={`${styles.addButton} ${styles.addDetailButton}`}>
            Thêm Lớp Chi Tiết
          </button>
        </div>
      </div>

      {error && <p className={styles.errorMessage}>{error}</p>}

      <div className={styles.listContainer}>
        {classes.length > 0 ? (
          <ul className={styles.list}>
            {classes.map(cls => (
              <li key={cls._id} className={styles.listItem}>
                <Link to={`/teacherbundle/${cls._id}`} className={styles.itemLink}>
                  {cls.className}
                </Link>
                <div className={styles.itemActions}>
                  <button
                    onClick={() => openEditModal(cls)}
                    className={`${styles.actionButton} ${styles.editButton}`}
                  >
                    ✏️ Sửa
                  </button>
                  <button
                    onClick={() => handleDeleteCategory(cls)}
                    className={`${styles.actionButton} ${styles.deleteButton}`}
                  >
                    ❌ Xóa
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.noClasses}>Hiện chưa có lớp học nào.</p>
        )}
      </div>

      {showModal && (
         <EditClassModal
            show={showModal}
            isEditMode={isEditMode}
            onClose={() => setShowModal(false)}
            // Truyền dữ liệu của lớp đang sửa, hoặc null nếu thêm mới
            currentData={isEditMode ? { ...currentClassData, id: currentClassData._id } : null}
            onSuccess={handleModalSuccess}
          />
      )}
    </div>
  );
};

export default ClassManagement;