const mongoose = require('mongoose');
const Question = require('./Db/models/QuizSchema'); // Adjust the path to your model
const dbURI = 'mongodb://localhost:27017/Quiz-Application';  // Replace with your MongoDB URI

// Define the questions
const questions = [
  { question: 'Tế bào nào được gọi là "nhà máy năng lượng" của cơ thể?', options: ['Nhân', 'Ty thể', 'Ribosome', 'Lưới nội chất'], correctanswer: 'Ty thể', category: 'BIOLOGY' },
  { question: 'Cơ quan nào của cây thực hiện quá trình quang hợp?', options: ['Rễ', 'Thân', 'Lá', 'Hoa'], correctanswer: 'Lá', category: 'BIOLOGY' },
  { question: 'Đơn vị cơ bản của sự sống là gì?', options: ['Cơ quan', 'Mô', 'Tế bào', 'Nguyên tử'], correctanswer: 'Tế bào', category: 'BIOLOGY' },
  { question: 'Quá trình nào giúp cây xanh tự tạo ra thức ăn?', options: ['Hô hấp', 'Quang hợp', 'Nảy mầm', 'Thoát hơi nước'], correctanswer: 'Quang hợp', category: 'BIOLOGY' },
  { question: 'Chức năng của hồng cầu trong cơ thể là gì?', options: ['Vận chuyển oxy', 'Chiến đấu với vi khuẩn', 'Tiết hormone', 'Đóng cục máu'], correctanswer: 'Vận chuyển oxy', category: 'BIOLOGY' },
  { question: 'Mô nào là mô cơ trong cơ thể?', options: ['Mô thần kinh', 'Mô biểu bì', 'Cơ tim', 'Mô xương'], correctanswer: 'Cơ tim', category: 'BIOLOGY' },
  { question: 'Ở người, sự thụ tinh xảy ra ở đâu?', options: ['Tử cung', 'Buồng trứng', 'Ống dẫn trứng', 'Âm đạo'], correctanswer: 'Ống dẫn trứng', category: 'BIOLOGY' },
  { question: 'Hooc-môn nào có vai trò điều khiển sự phát triển của cây?', options: ['Insulin', 'Testosterone', 'Auxin', 'Estrogen'], correctanswer: 'Auxin', category: 'BIOLOGY' },
  { question: 'Vật chất di truyền trong nhân tế bào là gì?', options: ['RNA', 'DNA', 'Protein', 'Carbohydrate'], correctanswer: 'DNA', category: 'BIOLOGY' },
  { question: 'Động mạch có chức năng gì?', options: ['Mang máu từ tim đến các cơ quan', 'Mang máu từ các cơ quan về tim', 'Trao đổi khí', 'Tạo máu'], correctanswer: 'Mang máu từ tim đến các cơ quan', category: 'BIOLOGY' },
  { question: 'Loại tế bào nào là tế bào nhân sơ?', options: ['Tế bào người', 'Tế bào vi khuẩn', 'Tế bào động vật', 'Tế bào thực vật'], correctanswer: 'Tế bào vi khuẩn', category: 'BIOLOGY' },
  { question: 'Chức năng chính của đại tràng là gì?', options: ['Hấp thu dưỡng chất', 'Tiêu hóa thức ăn', 'Hấp thu nước', 'Tiết enzyme'], correctanswer: 'Hấp thu nước', category: 'BIOLOGY' },
  { question: 'Hệ xương có chức năng gì?', options: ['Vận chuyển oxy', 'Sản xuất tế bào máu', 'Lưu trữ năng lượng', 'Sản xuất hormone'], correctanswer: 'Sản xuất tế bào máu', category: 'BIOLOGY' },
  { question: 'Nguồn năng lượng chính cho hầu hết các hệ sinh thái là gì?', options: ['Nhiệt', 'Ánh sáng mặt trời', 'Gió', 'Nước'], correctanswer: 'Ánh sáng mặt trời', category: 'BIOLOGY' },
  { question: 'Khái niệm "autotroph" dùng để chỉ?', options: ['Sinh vật ăn thịt', 'Sinh vật tự tạo thức ăn', 'Sinh vật ăn thực vật', 'Sinh vật ăn tạp'], correctanswer: 'Sinh vật tự tạo thức ăn', category: 'BIOLOGY' },
  { question: 'Cơ quan nào có chức năng bơm máu trong cơ thể?', options: ['Não', 'Gan', 'Thận', 'Tim'], correctanswer: 'Tim', category: 'BIOLOGY' },
  { question: 'Hooc-môn nào chịu trách nhiệm sản xuất insulin?', options: ['Gan', 'Tuyến tụy', 'Thận', 'Tim'], correctanswer: 'Tuyến tụy', category: 'BIOLOGY' },
  { question: 'Chức năng chính của bạch cầu là gì?', options: ['Vận chuyển oxy', 'Chiến đấu với nhiễm trùng', 'Vận chuyển CO2', 'Đóng cục máu'], correctanswer: 'Chiến đấu với nhiễm trùng', category: 'BIOLOGY' },
  { question: 'Loại RNA nào mang thông tin di truyền từ DNA đến ribosome?', options: ['mRNA', 'tRNA', 'rRNA', 'snRNA'], correctanswer: 'mRNA', category: 'BIOLOGY' },
  { question: 'Bộ phận nào của não điều khiển các chức năng sống cơ bản như nhịp tim và hô hấp?', options: ['Tiểu não', 'Đại não', 'Hành tủy', 'Thalamus'], correctanswer: 'Hành tủy', category: 'BIOLOGY' },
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
