// evaluateQuiz.js
const genAI = require("../helpers/gemini");

async function evaluateQuiz(quizResponses,namequiz,totalQuest,totalScore) {
  const prompt = generatePrompt(quizResponses,namequiz,totalQuest,totalScore);
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  console.log(prompt);
  const result = await model.generateContent(prompt);
  const response = result.response;
  const text = response.text();

  return text;
}

function generatePrompt(quiz,namequiz,totalQuest,totalScore) {
  let content = `Bạn là một giáo viên chuyên môn. Hãy đánh giá bài quiz có tên là: (${namequiz}) của học sinh dưới đây (xưng hô với học sinh sao cho thân thiện nhất, xưng thầy hoặc cô chọn ngẫu nhiên, và gọi học sinh là em)\n\n \n  - Tổng số câu hỏi của bài quiz là: ${totalQuest} \n -Sau đây là ${quiz.length}  câu mà học sinh đã làm (chưa biết đúng sai, đúng hay sai thì nằm ở dưới bài làm chi tiết): \n\n`;
  quiz.forEach((item, index) => {
    content += `Câu ${index + 1}:\n- Câu hỏi: ${item.question}\n - Các options: ${item.options} \n - Loại câu hỏi: ${item.type?'tự luận':'trắc nghiệm'} \n - Đáp án đúng: ${item.answer} \n- Giải Thích của giáo viên cho câu này: ${item.explanation}\n-Câu trả lời của học sinh: ${item.answerSelect} \n-câu này học sinh làm :${item.corret?'Đúng':'sai'} \n\n`;
  });

  content += `\nHãy dựa vào "Giải Thích của giáo viên" để đưa ra giải thích tại sao học sinh chọn đáp án đó lại sai cho từng câu sai (Các options của từng câu vào để học sinh tiện so sánh, nhớ làm sao cho dễ nhìn). Sau đó Hãy đưa ra đánh giá tổng thể, điểm mạnh, điểm yếu và lời khuyên cải thiện  \n\n - Làm đẹp đoạn nhận xét trên (html) `;

  return content;
}

// function generatePrompt(quiz,namequiz,totalQuest,totalScore) {
//   let content = `Bạn là một giáo viên chuyên môn. Hãy đánh giá bài quiz có tên là: (${namequiz}), điểm tối đa có thể đạt được của bài kiểm tra này là ${totalScore}  của học sinh dưới đây (xưng hô với học sinh sao cho thân thiện nhất, xưng thầy hoặc cô chọn ngẫu nhiên, và gọi học sinh là em)\n\n - Tổng số câu hỏi của bài quiz là: ${totalQuest}, Học sinh làm được(chưa biết đúng sai, đúng hay sai thì nằm ở dưới bài làm chi tiết):${quiz.length}.\n Sau đây là ${quiz.length} câu mà học sinh đã làm (những câu còn lại học sinh bỏ trống hoặc không làm ): \n\n`;
//   quiz.forEach((item, index) => {
//     content += `Câu ${index + 1}:\n- Câu hỏi: ${item.question}\n Các options: ${item.options} \n - Đáp án đúng: ${item.answer} \n- Giải Thích của giáo viên cho câu này: ${item.explanation}\n-Câu trả lời của học sinh: ${item.answerSelect} \n-câu này học sinh làm ${item.corret?'Đúng':'sai'} \n\n`;
//   });

//   content += `\nHãy dựa vào "Giải Thích của giáo viên" để đưa ra giải thích tại sao học sinh chọn đáp án đó lại sai cho từng câu sai (Các options của từng câu vào để học sinh tiện so sánh, nhớ làm sao cho dễ nhìn). Sau đó Hãy đưa ra đánh giá tổng thể, điểm mạnh, điểm yếu và lời khuyên cải thiện  \n\n - Làm đẹp đoạn nhận xét trên (html) `;

//   return content;
// }

module.exports = evaluateQuiz;
