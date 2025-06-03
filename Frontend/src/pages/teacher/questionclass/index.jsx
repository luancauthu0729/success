import React, { useState, useEffect } from 'react';
import axios from '../../../utils/axios';
import styles from './ClassManagement.module.css'; // ĐỔI TÊN VÀ CÁCH IMPORT
import { Link } from 'react-router-dom';
import EditClassModal from '../../../components/EditPopup'; // Giả sử modal này có style riêng hoặc bạn sẽ style nó sau

const ClassManagement = () => {
  const [classes, setClasses] = useState([]); // Đổi tên Classs thành classes cho đúng chuẩn JS
  const [showModal, setShowModal] = useState(false);
  const [newClassname, setNewClassname] = useState('');
  const [newClassprice, setNewClassprice] = useState(50000);
  const [newClasspublish, setNewClasspublish] = useState(false); // Đổi tên newClasspushlish
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editPublish, setEditPublish] = useState(''); // Đổi tên editPushlish
  const [editSubject, setEditSubject] = useState('');
  const [editNumberStudent, setEditNumberStudent] = useState(100);
  const [editDescription, setEditDescription] = useState('');
  const [editTimeframe, setEditTimeframe] = useState('');
  const [editBenefits, setEditBenefits] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [error, setError] = useState(null);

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
        { className: newClassname, price: newClassprice, publish: newClasspublish }, // Sửa 'pushlish' thành 'publish' nếu backend cũng thay đổi
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );
      fetchClasses();
      setNewClassname('');
      setNewClassprice(50000);
      setNewClasspublish(false);
      setError(null);
    } catch (err) {
      setError('Thêm lớp học thất bại. Vui lòng thử lại.');
    }
  };

  const handleDeleteCategory = async category => {
    try {
      // Thêm một bước xác nhận trước khi xóa (khuyến nghị)
      // if (!window.confirm(`Bạn có chắc chắn muốn xóa lớp "${category.className}"?`)) {
      //   return;
      // }
      await axios.delete(`/class/delete/${category._id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      fetchClasses();
    } catch (err) {
      setError('Xóa lớp học thất bại. Vui lòng thử lại.');
    }
  };

  const openEditModal = (currentClass) => {
    setEditingId(currentClass._id);
    setEditValue(currentClass.className);
    setEditPrice(currentClass.price);
    setEditPublish(currentClass.publish); // Sửa 'pushlish' thành 'publish'
    setEditSubject(currentClass.subject);
    setEditNumberStudent(currentClass.numberStudent);
    setEditDescription(currentClass.description);
    setEditTimeframe(currentClass.timeframe);
    setEditBenefits(currentClass.benefits);
    setEditTitle(currentClass.title);
    setShowModal(true);
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>📚 Quản Lý Lớp Học</h1>

      <div className={styles.addSection}>
        <h2 className={styles.addSectionTitle}>Thêm Lớp Học Mới</h2>
        <div className={styles.addInputsContainer}>
          <input
            type="text"
            placeholder="Nhập tên lớp học"
            value={newClassname}
            onChange={e => setNewClassname(e.target.value)}
            className={styles.addInput}
          />
          <input
            type="number"
            placeholder="Nhập giá tiền"
            value={newClassprice}
            onChange={e => setNewClassprice(e.target.value)}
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
        <button onClick={handleAddClass} className={styles.addButton}>
          Thêm Lớp
        </button>
      </div>

      {error && <p className={styles.errorMessage}>{error}</p>}

      <div className={styles.listContainer}>
        {classes.length > 0 ? (
          <ul className={styles.list}>
            {classes.map(cls => ( // Đổi tên biến classs thành cls để tránh trùng từ khóa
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

      {showModal && ( // Chỉ render modal khi showModal là true
         <EditClassModal
            show={showModal}
            onClose={() => {
                setShowModal(false);
                setEditingId(null); // Reset editingId khi đóng modal
            }}
            currentData={{ // Đảm bảo truyền đúng dữ liệu hiện tại
              id: editingId,
              classname: editValue,
              price: editPrice,
              publish: editPublish,
              subject: editSubject,
              numberStudent: editNumberStudent,
              description: editDescription,
              timeframe: editTimeframe,
              benefits: editBenefits,
              title: editTitle
            }}
            // Thêm hàm callback để fetch lại dữ liệu sau khi chỉnh sửa thành công
            onSuccess={fetchClasses}
          />
      )}
    </div>
  );
};

export default ClassManagement;