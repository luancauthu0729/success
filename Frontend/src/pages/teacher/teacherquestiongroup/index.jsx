import './teacherquestiongroup.css';
import React, { useState, useEffect, useRef } from 'react';
import axios from '../../../utils/axios';
import { useParams } from 'react-router-dom';
import Papa from 'papaparse'; 
import { MathJax } from 'better-react-mathjax';
import * as XLSX from 'xlsx';
import { Button } from 'react-bootstrap';
import { Alert } from 'bootstrap';
const QuestionGroup = () => {
  const questionInputRef = useRef(null);
  const comInputRef = useRef(null);
  const questionRefs = useRef({}); // Tạo một đối tượng ref cho mỗi câu hỏi
  const { groupId,groupName,type } = useParams();
  const [questions, setQuestions] = useState([]);
  const [newQuestion, setNewQuestion] = useState('');
  const [newComprehension, setNewComprehension] = useState('');
  const [options, setOptions] = useState(['', '', '', '']);
  const [correctOption, setCorrectOption] = useState('');
  const [typeQuest, setTypeQuest] = useState(type==4?2:0);
  const [explanation, setExplanation] = useState(''); // Thêm state cho lời giải thích
  const [error, setError] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState(null);
  const optionRefs = useRef([]);
  
  
    const [matchingPairs, setMatchingPairs] = useState([{ a: '', b: '' }]);

  const handleTextStyle = (style) => {
    // Apply text style for the question
    let textarea = questionInputRef.current;
    let selectedText = textarea.value.substring(textarea.selectionStart, textarea.selectionEnd);

    if (selectedText) {
      let newText = selectedText;
      switch (style) {
        case 'bold':
          newText = `<b>${selectedText}</b>`;
          break;
        case 'italic':
          newText = `<i>${selectedText}</i>`;
          break;
        case 'underline':
          newText = `<u>${selectedText}</u>`;
          break;
        default:
          return;
      }
      const newQuestionValue = textarea.value.slice(0, textarea.selectionStart) + newText + textarea.value.slice(textarea.selectionEnd);
      setNewQuestion(newQuestionValue);
    }
    let textareacom = comInputRef.current;
    let selectedTextcom = textareacom?textareacom.value.substring(textareacom.selectionStart, textareacom.selectionEnd):"";

    if (selectedTextcom) {
      let newText = selectedTextcom;
      switch (style) {
        case 'bold':
          newText = `<b>${selectedTextcom}</b>`;
          break;
        case 'italic':
          newText = `<i>${selectedTextcom}</i>`;
          break;
        case 'underline':
          newText = `<u>${selectedTextcom}</u>`;
          break;
        default:
          return;
      }
      const newQuestionValue = textareacom.value.slice(0, textareacom.selectionStart) + newText + textareacom.value.slice(textareacom.selectionEnd);
      setNewComprehension(newQuestionValue);
    }
    // Apply text style for all options
    options.forEach((option, index) => {
      let input = optionRefs.current[index];
      let optionText = input.value.substring(input.selectionStart, input.selectionEnd);

      if (optionText) {
        let newText = optionText;
        switch (style) {
          case 'bold':
            newText = `<b>${optionText}</b>`;
            break;
          case 'italic':
            newText = `<i>${optionText}</i>`;
            break;
          case 'underline':
            newText = `<u>${optionText}</u>`;
            break;
          default:
            return;
        }

        const newOptions = [...options];
        newOptions[index] = input.value.slice(0, input.selectionStart) + newText + input.value.slice(input.selectionEnd);
        setOptions(newOptions);
      }
    });
  };
  const fetchQuestions = async () => {
    try {
      const response = await axios.get(
        `/teacherquestions/my-questions/${groupId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );
      setQuestions(response.data);
    } catch (err) {
      setError('Failed to fetch questions');
    }
  };
  const fetchComprehension = async () => {
    try {
      const response = await axios.get(
        `/groupquestions/comprehension/${groupId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );
      setNewComprehension(response.data.comprehension);
    } catch (err) {
      setError('Failed to fetch questions');
    }
  };
  useEffect(() => {
    fetchQuestions();
    fetchComprehension();
  }, [groupId]);

  const resetForm = () => {
    setEditMode(false);
    setEditingQuestionId(null);
    setNewQuestion('');
    setOptions(['', '', '', '']);
    setCorrectOption('');
    setExplanation('');
    setTypeQuest(type == 4 ? 2 : 0);
    setMatchingPairs([{ a: '', b: '' }]);
    setError(null);
  }

 
  const handleEditQuestion = (question) => {
    setEditMode(true);
    setEditingQuestionId(question._id);
    setNewQuestion(question.question);
    setCorrectOption(question.correctanswer);
    setExplanation(question.explanation || '');
    setTypeQuest(question.type);

    if (question.type === 3) {
      const pairs = question.matchingItemsA.map((itemA, index) => ({
        a: itemA,
        b: question.matchingItemsB[index] || ''
      }));
      setMatchingPairs(pairs.length > 0 ? pairs : [{ a: '', b: '' }]);
      setOptions(['', '', '', '']);
    } else {
      setOptions(question.options && question.options.length > 0 ? [...question.options] : ['', '', '', '']);
      setMatchingPairs([{ a: '', b: '' }]);
    }
    
    questionInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  const handleMatchingPairChange = (index, column, value) => {
    const newPairs = [...matchingPairs];
    newPairs[index][column] = value;
    setMatchingPairs(newPairs);
  };

  const addMatchingPair = () => {
    setMatchingPairs([...matchingPairs, { a: '', b: '' }]);
  };

  const removeMatchingPair = (index) => {
    if (matchingPairs.length <= 1) return; // Không cho xóa nếu chỉ còn 1 cặp
    const newPairs = matchingPairs.filter((_, i) => i !== index);
    setMatchingPairs(newPairs);
  };
const handleImageUpload = async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append('image', file);

  try {
    const res = await axios.post(`/teacherquestions/upload/${editingQuestionId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    });
   alert("up ảnh thành công")
   fetchQuestions();
  } catch (err) {
    console.error('Upload failed', err);
    alert('Image upload failed.');
  }
};

  const handleSaveQuestion = async () => {
    if (!newQuestion.trim() || (typeQuest != 2 && !correctOption.trim())) {
        setError('Tiêu đề câu hỏi và đáp án đúng không được để trống.');
        return;
    }

    let payload = {
      groupId,
      groupName,
      question: newQuestion,
      correctanswer: correctOption,
      explanation,
      type: Number(typeQuest),
    };

    if (Number(typeQuest) === 3) {
      payload.matchingItemsA = matchingPairs.map(p => p.a);
      payload.matchingItemsB = matchingPairs.map(p => p.b);
      payload.options = [];
    } else {
      payload.options = options;
      payload.matchingItemsA = [];
      payload.matchingItemsB = [];
    }

    try {
      if (editMode) {
        await axios.patch(`/teacherquestions/update/${editingQuestionId}`, payload, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
      } else {
        await axios.post('/teacherquestions/add/' + groupId, payload, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
      }
      
      await fetchQuestions();
      resetForm();

    } catch (err) {
      setError('Lưu câu hỏi thất bại. Vui lòng thử lại.');
      console.error(err);
    }
  };
  const handleSaveComprehension = async () => {
    // if (
    //   !newQuestion.trim() ||
    //   (typeQuest==0?options.some(opt => opt.trim() === ''):false) ||
    //   !correctOption.trim() ||
    //   !explanation.trim() // Kiểm tra lời giải thích
    // ) {
    //   setError('All fields are required.');
    //   return;
    // }

    try {
   
        const response = await axios.post(
          '/groupquestions/add/comprehension',
          {
            groupId,
            comprehension:newComprehension
          },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`,
            },
          }
        );
        fetchQuestions();
      setError(null);
    } catch (err) {
      setError('Failed to save question');
    }
  };

  const handleDeleteQuestion = async questionId => {
    try {
      await axios.delete(`/teacherquestions/delete/${questionId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      setQuestions(questions.filter(q => q._id !== questionId));
    } catch (err) {
      setError('Failed to delete question');
    }
  };

  const handleXLSUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Đọc file Excel
    const reader = new FileReader();
    reader.onload = (event) => {
      const binaryStr = event.target.result;
      const workbook = XLSX.read(binaryStr, { type: 'binary' ,codepage: 65001 });

      // Lấy sheet đầu tiên trong workbook
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];

      // Chuyển sheet thành dữ liệu JSON
      const data = XLSX.utils.sheet_to_json(sheet, { header: 1 }); // header: 1 nghĩa là không có dòng tiêu đề

      // Lọc và xử lý dữ liệu
      const formattedData = data.slice(1).map((row) => {
        const formattedRow = {
          question: row[0],  // Cột Question
          options: [
            row[1],  // Option 1
            row[2],  // Option 2
            row[3],  // Option 3
            row[4],  // Option 4
          ],
          type:row[5],
          correctanswer: row[6], // Correct Answer
          explanation: row[7]  // Explanation
        };

        // Xóa khoảng trắng trong tên trường và chuyển sang chữ thường
        const cleanRow = {};
        Object.keys(formattedRow).forEach(key => {
          const cleanKey = key.toLowerCase().replace(/\s+/g, ''); // Xóa khoảng trắng và chuyển thành chữ thường
          cleanRow[cleanKey] = formattedRow[key];
        });

        return cleanRow;
      });

 (async () => {
  for (const question of formattedData) {
    try {
      await axios.post(
        '/teacherquestions/add/' + groupId,
        {
          groupId,
          groupName,
          question: question.question,
          options: question.options,
          correctanswer: question.correctanswer,
          explanation: question.explanation,
          type: question.type
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );
    } catch (err) {
      console.error('Failed to save question from Excel', err);
    }
  }
  fetchQuestions(); // Gọi sau khi tất cả đã upload xong
})();
    };

    // Đọc file dưới dạng nhị phân
    reader.readAsBinaryString(file);
  };

  const exportToXLS = () => {
    // Dữ liệu câu hỏi
    const data = questions.map(question => ({
      Question: question.question,
      "Option 1": question.options[0],
      "Option 2": question.options[1],
      "Option 3": question.options[2],
      "Option 4": question.options[3],
      "Type":question.type,
      "Correct Answer": question.correctanswer,
      Explanation: question.explanation || "", // Đảm bảo có giải thích
    }));

    // Tạo worksheet từ dữ liệu
    const ws = XLSX.utils.json_to_sheet(data);

    // Tạo workbook từ worksheet
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Questions');

    // Xuất workbook thành file Excel (.xlsx)
    XLSX.writeFile(wb, `questions_${category}.xlsx`);
  };

  return (
    <div className="question-container">
      <h1 className="question-title">📝Quản Lý Nhóm Câu Hỏi </h1>
      <h2 className="question-category">{groupName}</h2>
      <div className="upload-container">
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
      </div>
      <div className="text-style-buttons">
          <Button onClick={() => handleTextStyle('bold')}>B</Button>
          <Button onClick={() => handleTextStyle('italic')}>I</Button>
          <Button onClick={() => handleTextStyle('underline')}>U</Button>
        </div>
       {type==1||type==2||type==3?( <div className="add-question">
        <textarea
          placeholder="Enter Comprehension text"
          value={newComprehension}
          onChange={e => setNewComprehension(e.target.value)}
          ref={comInputRef}
        />

  
        <button onClick={handleSaveComprehension}>
           Add Comprehension
        </button>
      </div>):''}
      <div className="add-question">
        <textarea
          ref={questionInputRef}
          placeholder="Enter question text"
          value={newQuestion}
          onChange={e => setNewQuestion(e.target.value)}
        />
       
 {editMode? <div style={{ marginTop: '10px' }}><input
    type="file"
    accept="image/*"
    onChange={handleImageUpload}
  />
</div>:''} 
          <select id="question-type-select" value={typeQuest} onChange={(e) => setTypeQuest(e.target.value)}>
          <option value={0}>Trắc Nghiệm</option>
          <option value={1}>Tự Luận</option>
          <option value={2}>Flash Card</option>
          <option value={3}>Nối Từ (Matching)</option>
        </select>
 {Number(typeQuest) === 0 && (
          <div className="options-input">
            {options.map((option, index) => (
              <input
                key={index}
                ref={(el) => optionRefs.current[index] = el}
                type="text"
                placeholder={`Lựa chọn ${index + 1}`}
                value={option}
                onChange={e => {
                  const newOptions = [...options];
                  newOptions[index] = e.target.value;
                  setOptions(newOptions);
                }}
              />
            ))}
          </div>
        )}

        {Number(typeQuest) === 3 && (
          <div className="matching-input-container">
            <h4>Nhập các cặp Nối từ:</h4>
            {matchingPairs.map((pair, index) => (
              <div key={index} className="matching-pair">
                <span>{index + 1}.</span>
                <input
                  type="text"
                  placeholder={`Cột A - Mục ${index + 1}`}
                  value={pair.a}
                  onChange={e => handleMatchingPairChange(index, 'a', e.target.value)}
                />
                <span>{String.fromCharCode(97 + index)}.</span>
                <input
                  type="text"
                  placeholder={`Cột B - Mục ${index + 1}`}
                  value={pair.b}
                  onChange={e => handleMatchingPairChange(index, 'b', e.target.value)}
                />
                <button type="button" onClick={() => removeMatchingPair(index)} className="remove-pair-btn" disabled={matchingPairs.length <= 1}>X</button>
              </div>
            ))}
            <button type="button" onClick={addMatchingPair} className="add-pair-btn">Thêm cặp</button>
          </div>
        )}

        {Number(typeQuest) !== 2 && (
          <input
            type="text"
            placeholder={Number(typeQuest) === 3 ? "Đáp án đúng (vd: 1-b,2-a)" : "Đáp án đúng"}
            value={correctOption}
            onChange={e => setCorrectOption(e.target.value)}
          />
        )}
        {/* Textarea cho lời giải thích */}
        <textarea
          placeholder="Enter explanation"
          value={explanation}
          onChange={e => setExplanation(e.target.value)} // Cập nhật lời giải thích
          rows="7"
          cols="100"
          className='textareaAnswer'
        />
        <button onClick={handleSaveQuestion}>
          {editMode ? 'Update Question' : 'Add Question'}
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

       <div className="question-list">
        {questions.length > 0 ? (
          <ul>
            {questions.map(question => (
              <li key={question._id} className="question-item" ref={el => (questionRefs.current[question._id] = el)}>
                <p><strong>Q:</strong> <div dangerouslySetInnerHTML={{ __html: question.question }}/></p>
                {question.image && <img src={`${import.meta.env.VITE_API_BASE_URL}${question.image}`} style={{width:"30%", borderRadius: '8px'}} alt="question illustration" />}
                <p><strong>Loại:</strong> { 
                    question.type === 0 ? 'Trắc Nghiệm' : 
                    question.type === 1 ? "Tự luận" : 
                    question.type === 3 ? "Nối từ" : 'Flash Card' 
                }</p>

                {question.type === 3 && question.matchingItemsA?.length > 0 && (
                  <div className="matching-display">
                    <ul className="matching-column">
                      <strong>Cột A</strong>
                      {question.matchingItemsA.map((item, i) => <li key={`a-${i}`}>{`${i + 1}. `}<div dangerouslySetInnerHTML={{ __html: item }} /></li>)}
                    </ul>
                    <ul className="matching-column">
                      <strong>Cột B</strong>
                      {question.matchingItemsB.map((item, i) => <li key={`b-${i}`}>{`${String.fromCharCode(97 + i)}. `}<div dangerouslySetInnerHTML={{ __html: item }} /></li>)}
                    </ul>
                  </div>
                )}

                {question.type === 0 && question.options?.length > 0 && (
                  <ul>{question.options.map((opt, i) => <li key={i}><div dangerouslySetInnerHTML={{ __html: opt }}/></li>)}</ul>
                )}
                
                <p><strong>Đáp án:</strong> <div dangerouslySetInnerHTML={{ __html: question.correctanswer }}/></p>
                <p><strong>Lời giải:</strong><MathJax><div dangerouslySetInnerHTML={{ __html: question.explanation?.replace(/\n/g, '<br/>') }} /></MathJax></p>
                <div className="action-buttons">
                    <button className="editbutton" onClick={() => handleEditQuestion(question)}>✏️ Edit</button>
                    <button className="deletebutton" onClick={() => handleDeleteQuestion(question._id)}>❌ Delete</button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p>Chưa có câu hỏi nào trong nhóm này.</p>
        )}
      </div>
    </div>
  );
};

export default QuestionGroup;



