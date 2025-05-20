// evaluateQuiz.js
const genAI = require("../helpers/gemini");

async function evaluateQuiz(quizResponses) {
  const prompt = generatePrompt(quizResponses);

  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const result = await model.generateContent(prompt);
  const response = result.response;
  const text = response.text();

  return text;
}

function generatePrompt(quiz) {
  let content = "Bạn là một giáo viên chuyên môn. Hãy đánh giá bài quiz của học sinh dưới đây:\n\n";
  quiz.forEach((item, index) => {
    content += `Câu ${index + 1}:\n- Câu hỏi: ${item.question}\n- Đáp án đúng: ${item.answer}\n- Câu trả lời của học sinh: ${item.answerSelect}\n\n`;
  });

  content += `\nHãy đưa ra đánh giá tổng thể, điểm mạnh, điểm yếu và lời khuyên cải thiện.`;

  return content;
}

module.exports = evaluateQuiz;
