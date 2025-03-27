import './teacherquestion.css';
import React, { useState, useEffect, useRef } from 'react';
import axios from '../../../utils/axios';
import { useParams } from 'react-router-dom';
import Papa from 'papaparse'; 
import { MathJax } from 'better-react-mathjax';
const QuestionManagement = () => {
  const questionInputRef = useRef(null);
  const { category } = useParams();
  const [questions, setQuestions] = useState([]);
  const [newQuestion, setNewQuestion] = useState('');
  const [options, setOptions] = useState(['', '', '', '']);
  const [correctOption, setCorrectOption] = useState('');
  const [explanation, setExplanation] = useState(''); // Thêm state cho lời giải thích
  const [error, setError] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState(null);

  const fetchQuestions = async () => {
    try {
      const response = await axios.get(
        `/teacherquestions/my-questions/${category}`,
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

  useEffect(() => {
    fetchQuestions();
  }, [category]);

  const handleEditQuestion = question => {
    setEditMode(true);
    setEditingQuestionId(question._id);
    setNewQuestion(question.question);
    setOptions([...question.options]);
    setCorrectOption(question.correctanswer);
    setExplanation(question.explanation || ''); // Lấy lời giải thích từ câu hỏi nếu có
    {
      setTimeout(() => {
        questionInputRef.current?.focus();
      }, 100);
    }
  };

  const handleSaveQuestion = async () => {
    if (
      !newQuestion.trim() ||
      options.some(opt => opt.trim() === '') ||
      !correctOption.trim() ||
      !explanation.trim() // Kiểm tra lời giải thích
    ) {
      setError('All fields are required.');
      return;
    }

    try {
      if (editMode) {
        await axios.patch(
          `/teacherquestions/update/${editingQuestionId}`,
          { question: newQuestion, options, correctanswer: correctOption, explanation },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`,
            },
          }
        );

        setQuestions(
          questions.map(q =>
            q._id === editingQuestionId
              ? {
                  ...q,
                  question: newQuestion,
                  options,
                  correctanswer: correctOption,
                  explanation, // Lưu lời giải thích
                }
              : q
          )
        );

        setEditMode(false);
        setEditingQuestionId(null);
      } else {
        const response = await axios.post(
          '/teacherquestions/add/' + category,
          {
            category,
            question: newQuestion,
            options,
            correctanswer: correctOption,
            explanation, // Gửi lời giải thích
          },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`,
            },
          }
        );
        fetchQuestions();
      }

      setNewQuestion('');
      setOptions(['', '', '', '']);
      setCorrectOption('');
      setExplanation(''); // Reset lời giải thích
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
  const handleCSVUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
  
    Papa.parse(file, {
      complete: (result) => {
        const csvData = result.data;
        // console.log(csvData)
        // Kiểm tra nếu dữ liệu CSV trống
        const rowsWithoutHeader = csvData.slice(1);
        if (csvData.length === 0) {
          setError("The CSV file is empty.");
          return;
        }
  
        // Kiểm tra xem mỗi hàng có đầy đủ dữ liệu hay không
        // const invalidRows = csvData.filter(row => 
        //   !row[0] || !row[1] || !row[2] || !row[3] || !row[4] || !row[5] || !row[6]
        // );
  
        // if (invalidRows.length > 0) {
        //   setError("Some rows in the CSV file are missing required fields.");
        //   return;
        // }
  
        // Nếu không có lỗi, tiến hành xử lý dữ liệu
        const questionsFromCSV = rowsWithoutHeader.map((row) => {
          return {
            question: row[0], // Câu hỏi trong cột 1
            options: [row[1], row[2], row[3], row[4]], // Các lựa chọn trong cột 2-5
            correctanswer: row[5], // Câu trả lời đúng trong cột 6
            explanation: row[6] // Lời giải thích trong cột 7
          };
        }).filter(item => item.question && item.question.trim() !== "");;
       console.log(questionsFromCSV);
        // Gửi các câu hỏi vào backend hoặc thêm chúng vào state frontend
        questionsFromCSV.forEach(async (question) => {
          try {
            await axios.post(
              '/teacherquestions/add/' + category,
              {
                category,
                question: question.question,
                options: question.options,
                correctanswer: question.correctanswer,
                explanation: question.explanation,
              },
              {
                headers: {
                  Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
              }
            );
            fetchQuestions(); // Refresh the list after adding the question
          } catch (err) {
            console.error('Failed to save question from CSV', err);
          }
        });
      },
      header: false,
      encoding: 'UTF-8' // Assumes no headers in CSV, set to `true` if you have headers
    });
  };
  
  return (
    <div className="question-container">
      <h1 className="question-title">📝 Manage Questions </h1>
      <h2 className="question-category">{category}</h2>
      <div>
        <input
          type="file"
          accept=".csv"
          onChange={handleCSVUpload}
          className="csv-upload"
        />
      </div>
      <div className="add-question">
        <textarea
          ref={questionInputRef}
          placeholder="Enter question text"
          value={newQuestion}
          onChange={e => setNewQuestion(e.target.value)}
        />
        <div className="options-input">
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
        </div>
        <input
          type="text"
          placeholder="Enter correct option"
          value={correctOption}
          onChange={e => setCorrectOption(e.target.value)}
        />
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
              <li key={question._id} className="question-item">
                <p>
                  <strong>Q:</strong> {question.question}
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
                  <div   dangerouslySetInnerHTML={{ __html: question.explanation.replace(/\n/g, '<br/>') }} />
            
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
      </div>
    </div>
  );
};

export default QuestionManagement;
