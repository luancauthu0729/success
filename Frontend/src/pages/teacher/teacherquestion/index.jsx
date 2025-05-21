import './teacherquestion.css';
import React, { useState, useEffect } from 'react';
import axios from '../../../utils/axios';
import {  useParams } from 'react-router-dom';
import { Button } from 'react-bootstrap';
const QuestionManagement = () => {
  const { categoryId,category } = useParams();
  // const [questions, setQuestions] = useState([]);
  const [error, setError] = useState(null);

    const [groups, setGroups] = useState([]);
    const [groupsSelect, setGroupsSelect] = useState([]);
    const handleInputChange = (groupId, newValue) => {
      setGroupsSelect(prevGroups =>
        prevGroups.map(group =>
          group._id === groupId
            ? { ...group, value: Number(newValue) } // đảm bảo là số
            : group
        )
      );
    };
       const handleInputCheckChange = (groupId, newValue) => {
        console.log(newValue);
      setGroupsSelect(prevGroups =>
        prevGroups.map(group =>
          group._id === groupId
            ? { ...group, shuffer: newValue } // đảm bảo là số
            : group
        )
      );
        console.log(groupsSelect);
    };
  const fetchGroupSelect = async () => {
    try {
      const response = await axios.get(
        `/groupquestions/category/${categoryId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );
      setGroupsSelect(response.data);
      fetchGroup(response.data);
    } catch (err) {
      setError('Failed to fetch questions');
    }
  };
  const fetchGroup = async (data) => {
    try {
      const groupsSelectIds = data.map(item => item._id.toString()); 
      const response = await axios.get('/groupquestions/all', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
 
        setGroups(response.data.filter(group => 
          !groupsSelectIds.includes(group._id.toString())
        ));
  
    } catch (err) {
      setError('Failed to fetch categories');
    }
  };
  useEffect(() => {
    fetchGroupSelect();
  
  }, [categoryId]);



  const handleSaveQuestion = async () => {
    try {
    console.log(groups)
   
        const response = await axios.post(
          '/categories/group/add',
          {
            categoryId,
            groups:groupsSelect.map((i)=>{
              return {groupId:i._id,value:i.value,type:i.type,shuffer:i.shuffer}
                
              }
                )
          },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`,
            },
          }
        );
      setError(null);
    } catch (err) {
      setError('Failed to save question');
    }
  };
 const clickGroup =(newGroup)=>{
  console.log(newGroup)
  setGroupsSelect(prev => {
    if (prev.includes(newGroup)) return prev;
    return [...prev, newGroup];
  });
  setGroups(prev => prev.filter(g => g !== newGroup));
 }
 const clickGroupSelect =(newGroup)=>{
  console.log(newGroup)
  setGroups(prev => {
    if (prev.includes(newGroup)) return prev;
    return [...prev, newGroup];
  });
  setGroupsSelect(prev => prev.filter(g => g !== newGroup));
 }


  return (
    <div className="question-container">
      <h1 className="question-title">📝 Manage Questions </h1>
      <h2 className="question-category">{category}</h2>
      {/* <div className="upload-container">
        <input
          type="file"
          accept=".xlsx"
          onChange={handleXLSUpload}
          className="csv-upload"
        />
      </div>

      <div className="export-container">
        <button onClick={exportToXLS} className="export-button">
          Xuất Dữ Liệu
        </button>
      </div> */}

      {/*<div className="add-question">
        <textarea
          ref={questionInputRef}
          placeholder="Enter question text"
          value={newQuestion}
          onChange={e => setNewQuestion(e.target.value)}
        />
        <select value={typeQuest} onChange={(e)=>setTypeQuest(e.target.value)}>
          <option value={0}>Trắc Nghiệm</option>
          <option  value={1}>Tự Luận</option>
        </select>
       {typeQuest==0?( <div className="options-input">
          {options.map((option, index) => (
            <input
              key={index}
              type="text"
              placeholder={`Option ${index + 1}`}
              value={option}
              onChange={e => {
                const newOptions = [...options];
                newOptions[index] = e.target.value;
                setOptions(newOptions);
              }}
            />
          ))}
        </div>):''}
        <input
          type="text"
          placeholder="Enter correct option"
          value={correctOption}
          onChange={e => setCorrectOption(e.target.value)}
        />
        {/* Textarea cho lời giải thích */}
        {/* <textarea
          placeholder="Enter explanation"
          value={explanation}
          onChange={e => setExplanation(e.target.value)} // Cập nhật lời giải thích
          rows="7"
          cols="100"
          className='textareaAnswer'
        /> */}
        {/* <button onClick={handleSaveQuestion}>
          {editMode ? 'Update Question' : 'Add Question'}
        </button> */}
      {/* </div>} */}
      <div className='container-group-questions'>
       
      <div className="category-list">
      <h3>Group Hiện Có</h3>
        {groups.length > 0 ? (
          <ul>
            {groups.map(group => (
              <li key={group._id} onClick={(e)=>clickGroup(group)}>
                  {group.groupName} | Hiện Có:{group.questionCount}
                {/* <button onClick={() => handleDeleteCategory(category)}>❌ Delete</button> */}
              </li>
            ))}
          </ul>
        ) : (
          <p>No categories available.</p>
        )}
      </div>
      <div className="category-list">
  <h3>Group được chọn</h3>
  {groupsSelect.length > 0 ? (
    <ul>
      {groupsSelect.map((group,index) => (
        <li key={group._id} onClick={() => clickGroupSelect(group)}>
          {index+1}. {group.groupName}
          <input
            type="number"
            placeholder="Nhập số"
            value={group.value || ''}
            onChange={(e) =>{
              const inputValue = parseInt(e.target.value, 10);
              const safeValue = Math.min(inputValue, group.questionCount);
              handleInputChange(group._id, safeValue)}}
            onClick={(e) => e.stopPropagation()} // tránh bị dính sự kiện onClick của <li>
          />
     <input
          type="checkbox"
         checked={group.shuffer}
         onChange={(e) => handleInputCheckChange(group._id, e.target.checked)}
            onClick={(e) => e.stopPropagation()} // tránh bị dính sự kiện onClick của <li>
 />

        </li>
      ))}
    </ul>
  ) : (
    <p>No categories available.</p>
  )}
</div>
      </div>
  
      {error && <p className="error-message">{error}</p>}
      {/* <div className="question-list">
        {questions.length > 0 ? (
          <ul>
            {questions.map(question => (
              <li
                key={question._id}
                className="question-item"
                ref={el => (questionRefs.current[question._id] = el)} // Thêm ref cho mỗi câu hỏi
              >
                <p>
                  <strong>Q:</strong> {question.question}
                </p>
                <p>
                  <strong>type:</strong> {question.type==0?'Trắc Nghiệm':"Tự luận"}
                </p>
                <ul>
                  {question.options ? (
                    question.options.map((opt, i) => <li key={i}>{opt}</li>)
                  ) : (
                    <></>
                  )}
                </ul>
                <p>
                  <strong>Correct:</strong> {question.correctanswer}
                </p>
                <p>
                  <strong>Explanation:</strong> 
                  <MathJax>
                  <div dangerouslySetInnerHTML={{ __html: question.explanation.replace(/\n/g, '<br/>') }} />
                  </MathJax>
                </p>
                <button
                  className="editbutton"
                  onClick={() => handleEditQuestion(question)}
                >
                  ✏️ Edit
                </button>
                <button
                  className="deletebutton"
                  onClick={() => handleDeleteQuestion(question._id)}
                >
                  ❌ Delete
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p>No questions added yet.</p>
        )}
      </div> */}
      <Button onClick={handleSaveQuestion} className='buttonsavequestion'>Lưu Thay đổi</Button>
    </div>
  );
};

export default QuestionManagement;



