import React, { useState, useEffect } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import axios from '../utils/axios';
import './EditPopup.css';

// Nhận thêm props: isEditMode và onSuccess
function EditClassModal({ show, onClose, currentData, isEditMode, onSuccess }) {
  const [classname, setClassname] = useState('');
  const [price, setPrice] = useState('');
  const [publish, setPublish] = useState(false);
  const [subject, setSubject] = useState('');
  const [numberStudent, setNumberStudent] = useState(100);
  const [description, setDescription] = useState('');
  const [timeframe, setTimeframe] = useState('');
  const [benefits, setBenefits] = useState('');
  const [title, setTitle] = useState('');

  const basePrice = parseFloat(price) || 0;
  const platformFee = basePrice * 0.25;
  const vat = (basePrice + platformFee) * 0.1;
  const total = basePrice + platformFee + vat;

  useEffect(() => {
    // Chỉ điền dữ liệu nếu là chế độ sửa và có dữ liệu
    if (show && currentData && isEditMode) {
      setClassname(currentData.classname || '');
      setPrice(currentData.price || '');
      setPublish(currentData.publish || false);
      setSubject(currentData.subject || '');
      setNumberStudent(currentData.numberStudent || 100);
      setDescription(currentData.description || '');
      setTimeframe(currentData.timeframe || '');
      setBenefits(currentData.benefits || '');
      setTitle(currentData.title || '');
    } else {
      // Reset state khi mở modal ở chế độ thêm mới
      setClassname('');
      setPrice(50000);
      setPublish(false);
      setSubject('');
      setNumberStudent(100);
      setDescription('');
      setTimeframe('');
      setBenefits('');
      setTitle('');
    }
  }, [show, currentData, isEditMode]); // Thêm isEditMode vào dependency array

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !currentData.id) {
        alert("Vui lòng lưu lớp học trước khi tải ảnh lên.");
        return;
    };

    const formData = new FormData();
    formData.append('image', file);

    try {
      await axios.post(`/class/upload/${currentData.id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      alert('Tải ảnh lên thành công!');
    } catch (err) {
      console.error('Upload failed', err);
      alert('Tải ảnh lên thất bại.');
    }
  };

  const handleSave = async () => {
    const classData = {
      className: classname,
      price: price,
      publish: publish, // Sửa tên trường cho nhất quán
      subject: subject,
      numberStudent: numberStudent,
      description: description,
      timeframe: timeframe,
      benefits: benefits,
      title: title,
    };

    try {
      if (isEditMode) {
        // Chế độ sửa: Dùng PUT
        await axios.put(`/class/${currentData.id}`, classData, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
      } else {
        // Chế độ thêm: Dùng POST
        await axios.post('/class/add', classData, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
      }
      onSuccess(); // Gọi callback thành công để component cha xử lý
    } catch (error) {
      console.error('Lưu thất bại', error);
      alert(isEditMode ? 'Cập nhật lớp học thất bại!' : 'Thêm lớp học thất bại!');
    }
  };

  return (
    <Modal show={show} onHide={onClose} centered fullscreen={true}>
      <Modal.Header closeButton>
        {/* Thay đổi tiêu đề dựa trên isEditMode */}
        <Modal.Title>{isEditMode ? 'Chỉnh sửa lớp học' : 'Thêm Lớp Học Chi Tiết'}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1px', width: '70%', margin: 'auto' }}>
          {/* Các Form.Group không thay đổi */}
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Tên lớp</Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter Class name"
              value={classname}
              onChange={(e) => setClassname(e.target.value)}
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Tiêu Đề</Form.Label>
            <Form.Control
              type="text"
              placeholder="Nhập tiêu đề"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Giá lớp học (Giá gốc)</Form.Label>
            <Form.Control
              type="number"
              placeholder="Nhập giá lớp học (VD: 50000)"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              min={10000}
            />
            <div className="mt-2" style={{ fontSize: '0.95rem', color: '#444' }}>
              <strong className='text-danger'>HS phải trả:</strong>{' '}
              {basePrice.toLocaleString()}đ + 25% phí nền tảng + 10% VAT
              <br />
              👉 <strong className='text-danger'>Tổng cộng: {Math.round(total).toLocaleString()}đ</strong>
            </div>
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Môn</Form.Label>
            <Form.Control
              type="text"
              placeholder="Nhập Môn Học"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Số Lượng Học Sinh</Form.Label>
            <Form.Control
              type="number"
              placeholder="Nhập số lượng"
              value={numberStudent}
              onChange={(e) => setNumberStudent(e.target.value)}
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Mô tả khóa học</Form.Label>
            <Form.Control
              as="textarea"
              placeholder="Nhập mô tả"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Tải lên Ảnh bìa</Form.Label>
            <Form.Control
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              disabled={!isEditMode} // Chỉ cho phép tải ảnh khi đang sửa (đã có ID)
            />
            {!isEditMode && <Form.Text className="text-muted">Lưu lớp học trước khi có thể tải ảnh lên.</Form.Text>}
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Lộ Trình</Form.Label>
            <Form.Control
              as="textarea"
              placeholder="Nhập lộ trình"
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Lợi ích</Form.Label>
            <Form.Control
              as="textarea"
              placeholder="Nhập lợi ích"
              value={benefits}
              onChange={(e) => setBenefits(e.target.value)}
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Check
              type="checkbox"
              label="Xuất bản ngay"
              checked={publish}
              onChange={(e) => setPublish(e.target.checked)}
            />
          </Form.Group>
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onClose}>
          Hủy
        </Button>
        <Button variant="primary" onClick={handleSave}>
          {isEditMode ? 'Lưu thay đổi' : 'Thêm Lớp Học'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default EditClassModal;