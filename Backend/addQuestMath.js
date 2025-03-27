const mongoose = require('mongoose');
const Question = require('./Db/models/QuizSchema'); // Adjust the path to your model
const dbURI = 'mongodb://localhost:27017/Quiz-Application';  // Replace with your MongoDB URI

// Define the questions
const questions = [
  { question: 'Tổng của 2 và 3 là bao nhiêu?', options: ['4', '5', '6', '7'], correctanswer: '5', category: 'MATHEMATICS' },
  { question: 'Công thức diện tích hình chữ nhật là gì?', options: ['S = a + b', 'S = a x b', 'S = 2(a + b)', 'S = a / b'], correctanswer: 'S = a x b', category: 'MATHEMATICS' },
  { question: '1 + 1 = ?', options: ['1', '2', '3', '4'], correctanswer: '2', category: 'MATHEMATICS' },
  { question: 'Kết quả của phép chia 8 cho 2 là bao nhiêu?', options: ['2', '4', '5', '6'], correctanswer: '4', category: 'MATHEMATICS' },
  { question: 'Pi là một hằng số gần đúng là bao nhiêu?', options: ['3.14', '3.15', '3.16', '3.17'], correctanswer: '3.14', category: 'MATHEMATICS' },
  { question: 'Định lý Pythagoras nói về điều gì?', options: ['Diện tích hình vuông', 'Mối quan hệ giữa các cạnh của tam giác vuông', 'Hình tròn', 'Chu vi hình chữ nhật'], correctanswer: 'Mối quan hệ giữa các cạnh của tam giác vuông', category: 'MATHEMATICS' },
  { question: 'Kết quả của phép nhân 12 x 6 là bao nhiêu?', options: ['72', '68', '70', '64'], correctanswer: '72', category: 'MATHEMATICS' },
  { question: 'Một góc vuông có giá trị bao nhiêu độ?', options: ['60 độ', '90 độ', '120 độ', '180 độ'], correctanswer: '90 độ', category: 'MATHEMATICS' },
  { question: 'Biểu thức nào thể hiện công thức tính chu vi hình tròn?', options: ['C = 2πr', 'C = πr²', 'C = r²', 'C = 2r'], correctanswer: 'C = 2πr', category: 'MATHEMATICS' },
  { question: 'Nếu x = 3, y = 4 thì giá trị của x² + y² là bao nhiêu?', options: ['25', '10', '7', '12'], correctanswer: '25', category: 'MATHEMATICS' },
  { question: 'Kết quả của 25 chia cho 5 là?', options: ['4', '5', '6', '7'], correctanswer: '5', category: 'MATHEMATICS' },
  { question: 'Phương trình bậc nhất có dạng gì?', options: ['ax + b = 0', 'ax² + b = 0', 'ax + by = c', 'ax² + by² = c'], correctanswer: 'ax + b = 0', category: 'MATHEMATICS' },
  { question: 'Kết quả của phép cộng 7 + 8 là bao nhiêu?', options: ['13', '14', '15', '16'], correctanswer: '15', category: 'MATHEMATICS' },
  { question: 'Kết quả của phép chia 16 cho 4 là?', options: ['3', '4', '5', '6'], correctanswer: '4', category: 'MATHEMATICS' },
  { question: 'Khi một tam giác có hai cạnh bằng nhau thì nó gọi là tam giác gì?', options: ['Tam giác vuông', 'Tam giác đều', 'Tam giác cân', 'Tam giác vuông cân'], correctanswer: 'Tam giác cân', category: 'MATHEMATICS' },
  { question: 'Nếu a = 2 và b = 3, giá trị của a³ + b³ là bao nhiêu?', options: ['35', '20', '10', '12'], correctanswer: '35', category: 'MATHEMATICS' },
  { question: 'Chỉ ra phép tính cộng của các số nguyên sau: -5 + 10?', options: ['5', '10', '15', '20'], correctanswer: '5', category: 'MATHEMATICS' },
  { question: 'Kết quả của 45 chia cho 9 là?', options: ['4', '5', '6', '7'], correctanswer: '5', category: 'MATHEMATICS' },
  { question: 'Đối với một hình vuông, diện tích được tính như thế nào?', options: ['S = cạnh x cạnh', 'S = 4 x cạnh', 'S = cạnh + cạnh', 'S = cạnh - cạnh'], correctanswer: 'S = cạnh x cạnh', category: 'MATHEMATICS' },
  { question: 'Kết quả của 3² là?', options: ['6', '9', '12', '16'], correctanswer: '9', category: 'MATHEMATICS' },
  { question: 'Một vòng tròn có bán kính 7cm, chu vi của nó là bao nhiêu?', options: ['14π', '21π', '7π', '3π'], correctanswer: '14π', category: 'MATHEMATICS' }
];

// Connect to MongoDB and insert the questions
mongoose.connect(dbURI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    console.log('Connected to MongoDB');

    // Insert the questions into the database
    const insertedQuestions = await Question.insertMany(questions);
    console.log(`${insertedQuestions.length} questions added to the database`);

    // Close the database connection
    mongoose.connection.close();
  })
  .catch((error) => {
    console.error('Error connecting to MongoDB:', error);
    mongoose.connection.close();
  });
