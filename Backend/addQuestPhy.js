const mongoose = require('mongoose');
const Question = require('./Db/models/QuizSchema'); // Adjust the path to your model
const dbURI = 'mongodb://localhost:27017/Quiz-Application';  // Replace with your MongoDB URI

// Define the physics questions
const questions = [
  { question: 'Lực hấp dẫn giữa hai vật tỉ lệ thuận với điều gì?', options: ['Khoảng cách giữa chúng', 'Khối lượng của chúng', 'Năng lượng của chúng', 'Vận tốc của chúng'], correctanswer: 'Khối lượng của chúng', category: 'PHYSICS' },
  { question: 'Công thức tính công trong vật lý là gì?', options: ['C = F.d', 'C = m.v', 'C = p.v', 'C = F.t'], correctanswer: 'C = F.d', category: 'PHYSICS' },
  { question: 'Đơn vị đo cường độ dòng điện là gì?', options: ['Ampe', 'Vôn', 'Oát', 'Joule'], correctanswer: 'Ampe', category: 'PHYSICS' },
  { question: 'Hệ thống đo lường chuẩn quốc tế (SI) dùng đơn vị nào để đo nhiệt độ?', options: ['Celsius', 'Fahrenheit', 'Kelvin', 'Joule'], correctanswer: 'Kelvin', category: 'PHYSICS' },
  { question: 'Hiện tượng nào sau đây xảy ra khi ánh sáng đi từ không khí vào nước?', options: ['Khúc xạ', 'Phản xạ', 'Khuyếch tán', 'Tán sắc'], correctanswer: 'Khúc xạ', category: 'PHYSICS' },
  { question: 'Một vật có khối lượng m = 10kg, chịu tác dụng của lực 50N, gia tốc của vật là?', options: ['5 m/s²', '10 m/s²', '15 m/s²', '20 m/s²'], correctanswer: '5 m/s²', category: 'PHYSICS' },
  { question: 'Đơn vị đo năng lượng là gì?', options: ['Joule', 'Oát', 'Ampe', 'Vôn'], correctanswer: 'Joule', category: 'PHYSICS' },
  { question: 'Vật nào dưới đây có thể tạo ra từ trường?', options: ['Nam châm', 'Bóng đèn', 'Cuộn dây', 'Pin'], correctanswer: 'Nam châm', category: 'PHYSICS' },
  { question: 'Định lý công của lực phát biểu rằng công của lực là?', options: ['Tích của lực và quãng đường di chuyển', 'Lực nhân với thời gian', 'Lực nhân với khối lượng', 'Tích của lực và thời gian'], correctanswer: 'Tích của lực và quãng đường di chuyển', category: 'PHYSICS' },
  { question: 'Ánh sáng có tốc độ khoảng bao nhiêu trong chân không?', options: ['3 x 10^8 m/s', '3 x 10^6 m/s', '1 x 10^8 m/s', '5 x 10^8 m/s'], correctanswer: '3 x 10^8 m/s', category: 'PHYSICS' },
  { question: 'Quá trình nào xảy ra khi một vật thay đổi vị trí dưới tác dụng của lực?', options: ['Công', 'Năng lượng', 'Quán tính', 'Ma sát'], correctanswer: 'Công', category: 'PHYSICS' },
  { question: 'Một tia sáng có thể bị phân tán khi đi qua chất gì?', options: ['Thủy tinh', 'Nước', 'Kính', 'Tất cả các chất trên'], correctanswer: 'Tất cả các chất trên', category: 'PHYSICS' },
  { question: 'Điện trở của một dây dẫn tỉ lệ với gì?', options: ['Chiều dài của dây', 'Diện tích mặt cắt của dây', 'Nhiệt độ của dây', 'Tất cả các yếu tố trên'], correctanswer: 'Tất cả các yếu tố trên', category: 'PHYSICS' },
  { question: 'Đặc tính của sóng âm là gì?', options: ['Chuyển động ngang', 'Chuyển động dọc', 'Chuyển động tròn', 'Chuyển động sóng'], correctanswer: 'Chuyển động dọc', category: 'PHYSICS' },
  { question: 'Quy tắc nào mô tả sự liên hệ giữa lực, khối lượng và gia tốc?', options: ['Định lý Newton', 'Định lý Bernoulli', 'Định lý Coulomb', 'Định lý Faraday'], correctanswer: 'Định lý Newton', category: 'PHYSICS' },
  { question: 'Độ dài sóng của ánh sáng khả kiến khoảng bao nhiêu?', options: ['400 nm - 700 nm', '300 nm - 400 nm', '500 nm - 600 nm', '200 nm - 300 nm'], correctanswer: '400 nm - 700 nm', category: 'PHYSICS' },
  { question: 'Hợp chất nào dưới đây dẫn điện?', options: ['Nước muối', 'Dầu', 'Cát', 'Giấy'], correctanswer: 'Nước muối', category: 'PHYSICS' },
  { question: 'Công thức tính động lượng của vật là gì?', options: ['p = m.v', 'p = F.d', 'p = m.g', 'p = E/t'], correctanswer: 'p = m.v', category: 'PHYSICS' },
  { question: 'Chất nào có khả năng hấp thụ bức xạ gamma?', options: ['Chì', 'Thủy ngân', 'Bạc', 'Nhôm'], correctanswer: 'Chì', category: 'PHYSICS' },
  { question: 'Phát biểu nào sau đây đúng về định lý bảo toàn năng lượng?', options: ['Năng lượng không thể mất đi', 'Năng lượng có thể mất đi', 'Năng lượng được tạo ra', 'Năng lượng không thể thay đổi'], correctanswer: 'Năng lượng không thể mất đi', category: 'PHYSICS' },
  { question: 'Công suất của một nguồn điện là gì?', options: ['Lượng điện năng tiêu thụ mỗi giây', 'Lượng điện năng sản xuất mỗi giây', 'Lượng điện năng phát ra', 'Lượng điện năng trong mạch'], correctanswer: 'Lượng điện năng tiêu thụ mỗi giây', category: 'PHYSICS' }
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
