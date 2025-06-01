import React, { useState, useEffect } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import axios from '../utils/axios';
import './EditPopup.css'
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
         const basePrice = parseFloat(price) || 0;
  const platformFee = basePrice * 0.25;
  const vat = (basePrice + platformFee) * 0.10;
  const total = basePrice + platformFee + vat;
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
    <Modal show={show} onHide={onClose} centered fullscreen={true}>
      <Modal.Header closeButton>
        <Modal.Title>Chỉnh sửa lớp học</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form  style={{display:'grid',gridTemplateColumns:'repeat(2, 1fr)',gap:'1px',width:'70%',margin:'auto'}}>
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
       <>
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

    
    </>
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
              type="text"
              placeholder="Nhập mô tả"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            
          </Form.Group>
                   <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Tải lên Ảnh bìa</Form.Label>
            <Form.Control
              type="file"
              placeholder="Nhập mô tả"
              accept="image/*"
              onChange={handleImageUpload}
            />
            
          </Form.Group>
       <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Lộ Trình</Form.Label>
            <Form.Control
              type="text"
              placeholder="Nhập lộ trình"
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
            />
          </Form.Group>
    <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Lợi ích</Form.Label>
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
