// evaluateQuiz.js
const genAI = require("../helpers/gemini");

async function evaluateQuiz(quizResponses,namequiz,totalQuest) {
  const prompt = generatePrompt(quizResponses,namequiz,totalQuest);
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  console.log(prompt);
  const result = await model.generateContent(prompt);
  const response = result.response;
  const text = response.text();

  return text;
}

function generatePrompt(quiz,namequiz,totalQuest) {
  let content = `Bạn là một giáo viên chuyên môn. Hãy đánh giá bài quiz có tên là: (${namequiz}) của học sinh dưới đây (xưng hô với học sinh sao cho thân thiện nhất, xưng thầy hoặc cô chọn ngẫu nhiên, và gọi học sinh là em)\n\n - Tổng số câu hỏi của bài quiz là: ${totalQuest} .\n Sau đây là các câu hỏi mà học sinh làm được (những câu còn lại học sinh bỏ trống hoặc không làm ): \n\n`;
  quiz.forEach((item, index) => {
    content += `Câu ${index + 1}:\n- Câu hỏi: ${item.question}\n- Đáp án đúng: ${item.answer} \n- Giải Thích của giáo viên cho câu này: ${item.explanation}\n-Câu trả lời của học sinh: ${item.answerSelect} \n-câu này học sinh làm ${item.corret?'Đúng':'sai'} \n\n`;
  });

  content += `\nHãy đưa ra đánh giá tổng thể, điểm mạnh, điểm yếu và lời khuyên cải thiện. \n\n `;

  return content;
}

module.exports = evaluateQuiz;
