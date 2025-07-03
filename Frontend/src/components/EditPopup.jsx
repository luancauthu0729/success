import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Row, Col } from 'react-bootstrap';
import axios from '../utils/axios'; // Đảm bảo đường dẫn này đúng
import './EditPopup.css'; // Đảm bảo file CSS được import

// Modal nhận các props: show, onClose, currentData, isEditMode, onSuccess
function EditClassModal({ show, onClose, currentData, isEditMode, onSuccess }) {
  // State cho các trường thông tin cơ bản
  const [classname, setClassname] = useState('');
  const [publish, setPublish] = useState(false);
  const [subject, setSubject] = useState('');
  const [numberStudent, setNumberStudent] = useState(100);
  const [description, setDescription] = useState('');
  const [timeframe, setTimeframe] = useState('');
  const [benefits, setBenefits] = useState('');
  const [title, setTitle] = useState('');

  // --- STATE CHO CÁC GÓI GIÁ ---
  const [price, setPrice] = useState(0); // Giá vĩnh viễn
  const [priceMonthly, setPriceMonthly] = useState(''); // Để trống nếu không có giá
  const [priceQuarterly, setPriceQuarterly] = useState('');
  const [priceYearly, setPriceYearly] = useState('');

  // --- HÀM TÍNH GIÁ CUỐI CÙNG CHO HỌC SINH ---
  const calculateFinalPrice = (basePriceInput) => {
    const basePrice = parseFloat(basePriceInput) || 0;
    if (basePrice <= 0) {
      return 0; // Không tính nếu giá là 0 hoặc rỗng
    }
    const platformFee = basePrice * 0.25;
    const vat = (basePrice + platformFee) * 0.1;
    const total = basePrice + platformFee + vat;
    return Math.round(total);
  };

  useEffect(() => {
    // Khi modal được mở
    if (show) {
      // Nếu là chế độ sửa và có dữ liệu, điền vào form
      if (isEditMode && currentData) {
        setClassname(currentData.className || '');
        setPublish(currentData.pushlish || false);
        setSubject(currentData.subject || '');
        setNumberStudent(currentData.numberStudent || 100);
        setDescription(currentData.description || '');
        setTimeframe(currentData.timeframe || '');
        setBenefits(currentData.benefits || '');
        setTitle(currentData.title || '');
        // Điền các mức giá
        setPrice(currentData.price || 0);
        setPriceMonthly(currentData.priceMonthly || '');
        setPriceQuarterly(currentData.priceQuarterly || '');
        setPriceYearly(currentData.priceYearly || '');
      } else {
        // Reset state khi mở modal ở chế độ thêm mới
        setClassname('');
        setPublish(false);
        setSubject('');
        setNumberStudent(100);
        setDescription('');
        setTimeframe('');
        setBenefits('');
        setTitle('');
        setPrice(50000); // Giá mặc định
        setPriceMonthly('');
        setPriceQuarterly('');
        setPriceYearly('');
      }
    }
  }, [show, currentData, isEditMode]);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !currentData?.id) {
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
      onSuccess(); // Tải lại dữ liệu để component cha hiển thị ảnh mới
    } catch (err) {
      console.error('Upload failed', err);
      alert('Tải ảnh lên thất bại.');
    }
  };

  const handleSave = async () => {
    const classData = {
      className: classname,
      pushlish: publish,
      subject: subject,
      numberStudent: Number(numberStudent),
      description: description,
      timeframe: timeframe,
      benefits: benefits,
      title: title,
      // Gửi tất cả các mức giá lên server, chuyển về null nếu input rỗng
      price: parseFloat(price) || 0,
      priceMonthly: priceMonthly ? parseFloat(priceMonthly) : null,
      priceQuarterly: priceQuarterly ? parseFloat(priceQuarterly) : null,
      priceYearly: priceYearly ? parseFloat(priceYearly) : null,
    };

    try {
      if (isEditMode) {
        // Gửi yêu cầu PUT để cập nhật
        await axios.put(`/class/${currentData.id}`, classData, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
      } else {
        // Gửi yêu cầu POST để tạo mới
        await axios.post('/class/add', classData, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
      }
      onSuccess(); // Gọi callback để component cha tải lại danh sách và đóng modal
    } catch (error) {
      console.error('Lưu thất bại', error);
      alert(isEditMode ? 'Cập nhật lớp học thất bại!' : 'Thêm lớp học thất bại!');
    }
  };

  return (
    <Modal show={show} onHide={onClose} centered fullscreen={true} dialogClassName="edit-class-modal">
      <Modal.Header closeButton>
        <Modal.Title>{isEditMode ? 'Chỉnh sửa thông tin lớp học' : 'Thêm Lớp Học Chi Tiết'}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form className="edit-form-container">
          {/* Cột 1: Thông tin cơ bản */}
          <div className="form-column">
            <h5 className="form-section-title">Thông tin cơ bản</h5>
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Tên lớp</Form.Label>
              <Form.Control type="text" placeholder="VD: Luyện thi THPT Quốc Gia môn Toán" value={classname} onChange={(e) => setClassname(e.target.value)} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Tiêu đề khóa học</Form.Label>
              <Form.Control type="text" placeholder="VD: Chinh phục điểm 9+ cùng thầy ABC" value={title} onChange={(e) => setTitle(e.target.value)} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Môn học</Form.Label>
              <Form.Control type="text" placeholder="VD: Toán học" value={subject} onChange={(e) => setSubject(e.target.value)} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Số lượng học sinh tối đa</Form.Label>
              <Form.Control type="number" value={numberStudent} onChange={(e) => setNumberStudent(e.target.value)} />
            </Form.Group>
             <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Ảnh bìa khóa học</Form.Label>
              <Form.Control type="file" accept="image/*" onChange={handleImageUpload} disabled={!isEditMode} />
              {!isEditMode && <Form.Text className="text-muted">Lưu lớp học trước khi có thể tải ảnh lên.</Form.Text>}
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Check type="checkbox" label="Xuất bản ngay" checked={publish} onChange={(e) => setPublish(e.target.checked)} />
            </Form.Group>
          </div>

          {/* Cột 2: Giá và Nội dung */}
          <div className="form-column">
             <h5 className="form-section-title">Thiết lập học phí (VNĐ)</h5>
             <p className="price-note">Để trống hoặc nhập 0 nếu không áp dụng gói đó.</p>
             <Row>
                <Col md={6}>
                    <Form.Group className="mb-3">
                        <Form.Label className="fw-bold">Giá theo Tháng</Form.Label>
                        <Form.Control type="number" placeholder="VD: 99000" value={priceMonthly} onChange={(e) => setPriceMonthly(e.target.value)} />
                        {calculateFinalPrice(priceMonthly) > 0 && (
                            <Form.Text className="price-calculation-text">
                                Học sinh trả: <strong>{calculateFinalPrice(priceMonthly).toLocaleString()}đ</strong>
                            </Form.Text>
                        )}
                    </Form.Group>
                </Col>
                 <Col md={6}>
                    <Form.Group className="mb-3">
                        <Form.Label className="fw-bold">Giá theo Quý (3 tháng)</Form.Label>
                        <Form.Control type="number" placeholder="VD: 249000" value={priceQuarterly} onChange={(e) => setPriceQuarterly(e.target.value)} />
                        {calculateFinalPrice(priceQuarterly) > 0 && (
                            <Form.Text className="price-calculation-text">
                                Học sinh trả: <strong>{calculateFinalPrice(priceQuarterly).toLocaleString()}đ</strong>
                            </Form.Text>
                        )}
                    </Form.Group>
                </Col>
             </Row>
             <Row>
                <Col md={6}>
                    <Form.Group className="mb-3">
                        <Form.Label className="fw-bold">Giá theo Năm</Form.Label>
                        <Form.Control type="number" placeholder="VD: 899000" value={priceYearly} onChange={(e) => setPriceYearly(e.target.value)} />
                        {calculateFinalPrice(priceYearly) > 0 && (
                            <Form.Text className="price-calculation-text">
                                Học sinh trả: <strong>{calculateFinalPrice(priceYearly).toLocaleString()}đ</strong>
                            </Form.Text>
                        )}
                    </Form.Group>
                </Col>
                 <Col md={6}>
                    <Form.Group className="mb-3">
                        <Form.Label className="fw-bold text-primary">Giá Mua đứt (Vĩnh viễn)</Form.Label>
                        <Form.Control type="number" placeholder="VD: 1499000" value={price} onChange={(e) => setPrice(e.target.value)} />
                        {calculateFinalPrice(price) > 0 && (
                            <Form.Text className="price-calculation-text">
                                Học sinh trả: <strong>{calculateFinalPrice(price).toLocaleString()}đ</strong>
                            </Form.Text>
                        )}
                    </Form.Group>
                </Col>
             </Row>

            <h5 className="form-section-title mt-4">Nội dung khóa học</h5>
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Mô tả chi tiết</Form.Label>
              <Form.Control as="textarea" rows={4} placeholder="Giới thiệu về khóa học, nội dung chính, mục tiêu đầu ra..." value={description} onChange={(e) => setDescription(e.target.value)} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Lộ trình học tập</Form.Label>
              <Form.Control as="textarea" rows={3} placeholder="VD: Tuần 1: Chuyên đề A. Tuần 2: Chuyên đề B..." value={timeframe} onChange={(e) => setTimeframe(e.target.value)} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Lợi ích khóa học</Form.Label>
              <Form.Control as="textarea" rows={3} placeholder="Gạch đầu dòng các lợi ích, VD: Nắm vững kiến thức nền tảng; Tự tin giải các dạng bài khó..." value={benefits} onChange={(e) => setBenefits(e.target.value)} />
            </Form.Group>
          </div>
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