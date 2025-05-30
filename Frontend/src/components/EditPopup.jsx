import React, { useState, useEffect } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import axios from '../utils/axios';
function EditClassModal({ show, onClose, currentData, onSave }) {
  const [classname, setClassname] = useState('');
  const [price, setPrice] = useState('');
  const [publish, setPublish] = useState(false);
  const [subject, setSubject] = useState('');
  const [numberStudent, setNumberStudent] = useState(100);
  const [description, setDescription] = useState('');
  const [timeframe, setTimeframe] = useState('');
   const [benefits, setBenefits] = useState('');
       const [title, setTitle] = useState('');
  // const [price, setPrice] = useState('');
  // const [publish, setPublish] = useState(false);
  // Load dữ liệu khi mở modal
  useEffect(() => {
    if (show && currentData) {
      setClassname(currentData.classname || '');
      setPrice(currentData.price || '');
      setPublish(currentData.publish || false);
         setSubject(currentData.subject || '');
      setNumberStudent(currentData.numberStudent || 100);
      setDescription(currentData.description || '');
         setTimeframe(currentData.timeframe || '');
      setBenefits(currentData.benefits || '');
      setTitle(currentData.title||'')
    }
  }, [show, currentData]);
const handleImageUpload = async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append('image', file);

  try {
    const res = await axios.post(`/class/upload/${currentData.id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    });
   alert("up ảnh thành công")
  } catch (err) {
    console.error('Upload failed', err);
    alert('Image upload failed.');
  }
};
  const handleSave = async() => {
    try {
            await axios.put(`/class/${currentData.id}`,{className:classname,price:price,timeframe:timeframe,numberStudent:numberStudent,description:description,pushlish:publish,subject:subject,benefits:benefits,title:title}, {
         headers: {
         Authorization: `Bearer ${localStorage.getItem('token')}`,
         },
       });
    } catch (error) {
    //   setError('Failed to delete category');
    }
    onClose();
  };

  return (
    <Modal show={show} onHide={onClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Chỉnh sửa lớp học</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Form.Group className="mb-3">
            <Form.Label>Tên lớp</Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter Class name"
              value={classname}
              onChange={(e) => setClassname(e.target.value)}
            />
          </Form.Group>
 <Form.Group className="mb-3">
            <Form.Label>Tiêu Đề</Form.Label>
            <Form.Control
              type="text"
              placeholder="Nhập tiêu đề"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Giá lớp học</Form.Label>
            <Form.Control
              type="number"
              placeholder="Enter Class price"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </Form.Group>
              <Form.Group className="mb-3">
            <Form.Label>Môn</Form.Label>
            <Form.Control
              type="text"
              placeholder="Nhập Môn Học"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </Form.Group>
               <Form.Group className="mb-3">
            <Form.Label>Số Lượng Học Sinh</Form.Label>
            <Form.Control
              type="number"
              placeholder="Nhập số lượng"
              value={numberStudent}
              onChange={(e) => setNumberStudent(e.target.value)}
            />
          </Form.Group>
                 <Form.Group className="mb-3">
            <Form.Label>Mô tả khóa học</Form.Label>
            <Form.Control
              type="text"
              placeholder="Nhập mô tả"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            
          </Form.Group>
                   <Form.Group className="mb-3">
            <Form.Label>Tải lên Ảnh bìa</Form.Label>
            <Form.Control
              type="file"
              placeholder="Nhập mô tả"
              accept="image/*"
              onChange={handleImageUpload}
            />
            
          </Form.Group>
       <Form.Group className="mb-3">
            <Form.Label>Lộ Trình</Form.Label>
            <Form.Control
              type="text"
              placeholder="Nhập lộ trình"
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
            />
          </Form.Group>
    <Form.Group className="mb-3">
            <Form.Label>Lợi ích</Form.Label>
            <Form.Control
            as="textarea"
              type="text"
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
          Lưu thay đổi
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default EditClassModal;
