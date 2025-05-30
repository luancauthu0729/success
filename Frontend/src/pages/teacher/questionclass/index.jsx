import React, { useState, useEffect } from 'react';
import axios from '../../../utils/axios';
import './questioncategory.css';
import { Link } from 'react-router-dom';
import EditClassModal from '../../../components/EditPopup';
const ClassManagement = () => {
  const [Classs, setClasss] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newClassname, setNewClassname] = useState('');
  const [newClassprice, setNewClassprice] = useState(50000);
  const [newClasspushlish, setNewClasspushlish] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');
    const [editPrice, setEditPrice] = useState('');
      const [editPushlish, setEditPushlish] = useState('');

        const [editSubject, setEditSubject] = useState('');
        const [editNumberStudent, setEditNumberStudent] = useState(100);
        const [editDescription, setEditDescription] = useState('');
        const [editTimeframe, setEditTimeframe] = useState('');
         const [editBenefits, setEditBenefits] = useState('');
           const [editTitle, setEditTitle] = useState('');
  // const [scoreCategory, setScoreCategory] = useState('');
  const [error, setError] = useState(null);

  const fetchClasses = async () => {
    try {
      const response = await axios.get('/class/all', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      setClasss(response.data);
    } catch (err) {
      setError('Failed to fetch categories');
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  const handleAddClass = async () => {
    if (!newClassname.trim()) {
      setError('Category name cannot be empty');
      return;
    }
    // if (!scoreCategory.trim()) {
    //   setError('Score cannot be empty');
    //   return;
    // }
    try {
      const response = await axios.post(
        '/class/add',
        { className: newClassname,price:newClassprice,pushlish:newClasspushlish },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );

      fetchClasses();
      setNewClassname('');
      setNewClassprice(50000);
      setNewClasspushlish(false);
      setError(null);
    } catch (err) {
      setError('Failed to add category');
    }
  };

  const handleDeleteCategory = async category => {
    try {
      await axios.delete(`/class/delete/${category._id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      fetchClasses();
    } catch (err) {
      setError('Failed to delete category');
    }
  };
  // const handleEdit = async category => {
  //   try {
  //     // await axios.delete(`/class/delete/${category._id}`, {
  //     //   headers: {
  //     //     Authorization: `Bearer ${localStorage.getItem('token')}`,
  //     //   },
  //     // });
  //        if(edit){
  //       console.log('data')
  //        }else{
  //         setEdit(true);
  //        }
  //     fetchClasses();
  //   } catch (err) {
  //     setError('Failed to delete category');
  //   }
  // };
  return (
    <div className="category-container">
      <h1 className="category-title">📚  Quản Lý Lớp Học</h1>

      <div className="add-category">
        <div className='add-category-input'>
        <input
          type="text"
          placeholder="Enter Class name"
          value={newClassname}
          onChange={e => setNewClassname(e.target.value)}
        />
          <input
          type="number"
          placeholder="Enter Class price"
          value={newClassprice}
          onChange={e => setNewClassprice(e.target.value)}
        />
        <div>
             <label>Xuất Bản Ngay</label>
         <input
          type="checkbox"
          checked={newClasspushlish}
          onChange={e => setNewClasspushlish(e.target.checked)}
        />
        </div>
      
          {/* <input
          type="number"
          placeholder="Enter total score"
          value={scoreCategory}
          onChange={e => setScoreCategory(e.target.value)}
        /> */}
        </div>
      
        <button onClick={handleAddClass}>Add Class</button>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="category-list">
        {Classs.length > 0 ? (
  <ul>
  {Classs.map(classs => (
    <li key={classs._id}>
      {/* {editingId === classs._id ? (
        <div>
          <input
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
        />
          <input
          type='number'
          value={editPrice}
          onChange={(e) => setEditPrice(e.target.value)}
        />
        <div>
          <label>Xuất bản ngay</label>
           <input
           type='checkbox'
           checked={editPushlish}
          onChange={(e) => setEditPushlish(e.target.checked)}
        />
        </div>
      
        </div>
      
      ) : ( */}
        <Link to={`/teacherbundle/${classs._id}`} className="category-link">
          {classs.className}
        </Link>
      {/* )} */}

      <button onClick={() =>{ 
        
           //     setEditingId(classs._id); // Bật chế độ chỉnh sửa
        setEditValue(classs.className); // Khởi tạo giá trị input
        setEditPrice(classs.price);
        setEditPushlish(classs.pushlish);
        setEditingId(classs._id); 
        setEditSubject(classs.subject)
        setEditNumberStudent(classs.numberStudent)
        setEditDescription(classs.description)
        setEditTimeframe(classs.timeframe)
        setEditBenefits(classs.benefits)
        setEditTitle(classs.title)
        setShowModal(true);}}>
        edit
        {/* ✏️ {editingId === classs._id ? 'Confirm' : 'Edit'} */}
      </button>
       <EditClassModal
        show={showModal}
        onClose={() => setShowModal(false)}
        currentData={{
          id:editingId,
          classname: editValue,
          price: editPrice,
          publish: editPushlish,
          subject:editSubject,
          numberStudent:editNumberStudent,
          description:editDescription,
          timeframe:editTimeframe,
          benefits:editBenefits,
          title:editTitle
        }}
      />

      <button onClick={() => handleDeleteCategory(classs)}>
        ❌ Delete
      </button>
    </li>
  ))}
</ul>
        ) : (
          <p>No Class available.</p>
        )}
      </div>
    </div>
  );
};

export default ClassManagement;
