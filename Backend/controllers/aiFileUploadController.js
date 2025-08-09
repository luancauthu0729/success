/**
 * aiFileUploadController.js
 *
 * Controller này xử lý việc tạo bộ đề thi tự động bằng AI dựa trên nội dung
 * của một tệp do người dùng tải lên.
 *
 * Luồng hoạt động:
 * 1. Nhận tệp (txt, pdf, docx) và các thông số cấu hình bộ đề từ request.
 * 2. Sử dụng các thư viện phù hợp để trích xuất văn bản từ tệp.
 * 3. Xây dựng một prompt chi tiết cho Google Gemini, bao gồm nội dung đã trích xuất và các yêu cầu về cấu trúc đề.
 * 4. Gọi API Gemini để tạo dữ liệu bộ đề dưới dạng JSON.
 * 5. Phân tích JSON và lưu các thực thể (Bundle, Category, GroupQuestion, TeacherQuiz) vào cơ sở dữ liệu MongoDB.
 */

// --- Các thư viện cần thiết ---
const fs = require('fs');
const { GoogleGenerativeAI } = require("@google/generative-ai");
const mongoose = require('mongoose');
// Thư viện để đọc file PDF. Cần cài đặt: npm install pdf-parse
const pdf = require('pdf-parse');
// Thư viện để đọc file DOCX. Cần cài đặt: npm install mammoth
const mammoth = require("mammoth");


// --- Import các Mongoose model của bạn ---
// Đảm bảo đường dẫn đến các model là chính xác
const Bundle = require('../Db/models/BundleSchema');
const Category = require('../Db/models/CategorySchema');
const GroupQuestion = require('../Db/models/GroupQuestionSchema');
const TeacherQuiz = require('../Db/models/TeacherQuizSchema');

// Khởi tạo Gemini AI với API Key từ biến môi trường
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// --- Các hàm trợ giúp ---

/**
 * Trích xuất văn bản từ tệp được tải lên.
 * Hỗ trợ các định dạng: text/plain, application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document (docx)
 * @param {object} file - Đối tượng file từ multer.
 * @returns {Promise<string>} - Một promise giải quyết với nội dung văn bản của tệp.
 */
const extractTextFromFile = async (file) => {
    console.log(`[Extractor] Bắt đầu trích xuất văn bản từ tệp: ${file.originalname}, loại: ${file.mimetype}`);
    const filePath = file.path;

    try {
        if (file.mimetype === 'application/pdf') {
            const dataBuffer = fs.readFileSync(filePath);
            const data = await pdf(dataBuffer);
            return data.text;
        } else if (file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
            const result = await mammoth.extractRawText({ path: filePath });
            return result.value;
        } else if (file.mimetype === 'text/plain') {
            return fs.readFileSync(filePath, 'utf8');
        } else {
            throw new Error('Định dạng tệp không được hỗ trợ để trích xuất văn bản.');
        }
    } finally {
        // Xóa tệp tạm sau khi đã xử lý xong để tiết kiệm dung lượng
        fs.unlinkSync(filePath);
        console.log(`[Extractor] Đã xóa tệp tạm: ${filePath}`);
    }
};


/**
 * Xây dựng prompt chi tiết cho Gemini dựa trên nội dung tệp và yêu cầu người dùng.
 * @param {object} details - Các chi tiết về bộ đề từ req.body.
 * @param {string} fileContent - Nội dung văn bản đã được trích xuất từ tệp.
 * @returns {string} - Chuỗi prompt hoàn chỉnh để gửi đến Gemini.
 */
const buildGeminiPromptFromFile = (details, fileContent) => {
    const { bundleName, subject, numCategories, additionalRequirements } = details;

    let structuredRequests = [];
    const normalGroupParts = [];
    const advend= `
    Quy định :
     - Câu hỏi Trắc nghiệm (quiz type 0)
     - Câu hỏi Tự luận (quiz type 1)
     - Câu hỏi Nối từ (quiz type 3)
     - Câu hỏi Flash Card (quiz type 2)
     - Nhóm câu hỏi chung (đặt group type là 0)
     - Nhóm 'Đọc & Trả lời trắc nghiệm' (group type 3) với một đoạn văn ('comprehension') và câu hỏi trắc nghiệm (quiz type 0) về đoạn văn đó.
     - Nhóm 'Đọc & Trả lời tự luận' (group type 1) với một đoạn văn ('comprehension') và câu hỏi tự luận (quiz type 1) về đoạn văn đó.
     - Một nhóm 'Đọc & Điền từ' (group type 2) với một đoạn văn ('comprehension') có các chỗ trống và  câu hỏi trắc nghiệm (quiz type 0) để điền vào các chỗ trống đó.
    `
    // if (questionCounts.mc > 0) normalGroupParts.push(`${questionCounts.mc} `);
    // if (questionCounts.essay > 0) normalGroupParts.push(`${questionCounts.essay} `);
    // if (questionCounts.matching > 0) normalGroupParts.push(`${questionCounts.matching} `);
    // if (questionCounts.flashcard > 0) normalGroupParts.push(`${questionCounts.flashcard}`);

    // if (normalGroupParts.length > 0) {
    //     structuredRequests.push(`- Một  chứa: ${normalGroupParts.join(' và ')}.`);
    // }

    // if (questionCounts.reading_mc > 0) {
    //     structuredRequests.push(`- Một `);
    // }
    // if (questionCounts.reading_essay > 0) {
    //     structuredRequests.push(`- Một `);
    // }
    // if (questionCounts.reading_fill_blank > 0) {
    //     structuredRequests.push(`- `);
    // }
    
    // const finalRequests = structuredRequests.join('\n');

    const prompt = `
        Bạn là một chuyên gia tạo đề thi AI. Hãy tạo một bộ đề thi hoàn chỉnh DỰA TRÊN NỘI DUNG VĂN BẢN ĐƯỢC CUNG CẤP và các yêu cầu sau. Trả về kết quả dưới dạng một JSON object duy nhất, không có bất kỳ văn bản giải thích nào khác.

        --- BẮT ĐẦU NỘI DUNG VĂN BẢN ---
        ${fileContent}
        --- KẾT THÚC NỘI DUNG VĂN BẢN ---

        **Yêu cầu chi tiết:**
        1.  **Chủ đề chính:** Toàn bộ câu hỏi và nội dung phải liên quan chặt chẽ đến nội dung văn bản được cung cấp ở trên.
        2.  **Tên bộ đề:** "${bundleName}"
        3.  **Môn học:** "${subject}"
        4.  **Số lượng đề thi trong bộ đề:** ${numCategories}
        5.  **Cấu trúc mỗi đề thi:** Mỗi đề phải bao gồm chính xác các nhóm  và số lượng câu hỏi  như NỘI DUNG VĂN BẢN ĐƯỢC CUNG CẤP  và tuân theo quy tắt sau:
            ${advend}
        6.  **Yêu cầu bổ sung:** ${additionalRequirements || "Không có"}

        **Định dạng JSON đầu ra BẮT BUỘC:**
        Tuân thủ nghiêm ngặt theo mẫu dưới đây.
        - 'categories' là một mảng chứa ${numCategories} đối tượng đề thi.
        - Mỗi 'category' chứa một mảng 'groupQuestions'.
        - Mỗi 'groupQuestion' phải có 'groupName' phù hợp, 'type' chính xác, và một mảng 'quizzes'.
        - Đối với các nhóm đọc hiểu (type 1, 2, 3), trường 'comprehension' PHẢI chứa một đoạn văn phù hợp được **trích dẫn hoặc tóm tắt từ nội dung văn bản đã cho**. Các nhóm khác để 'comprehension' là chuỗi rỗng.
        - Mảng 'quizzes' phải có **số lượng và loại câu hỏi chính xác** như đã yêu cầu.
        - **QUAN TRỌNG cho câu hỏi Nối từ (quiz type 3):** 'correctanswer' phải là một MẢNG CÁC CẶP ĐÁP ÁN ĐÚNG, ví dụ: [["item A1", "item B2"], ["item A2", "item B1"]].
        - Đảm bảo nội dung câu hỏi và đáp án là tiếng Việt.

        \`\`\`json
        {
          "bundleName": "${bundleName}",
          "categories": [
            {
              "category": "Đề thi mẫu số 1",
              "groupQuestions": [
                {
                  "groupName": "Phần 1: Tổng hợp",
                  "type": 0,
                  "comprehension": "",
                  "quizzes": [
                    //... mảng các câu hỏi
                  ]
                }
              ]
            }
          ]
        }
        \`\`\`
    `;
    return prompt;
};


// --- Controller chính ---
const aiFileUploadController = {
    /**
     * Tạo một bộ đề từ một tệp được tải lên.
     * @param {object} req - Đối tượng request của Express.
     * @param {object} res - Đối tượng response của Express.
     */
    generateBundleFromFile: async (req, res) => {
        // 1. Kiểm tra đầu vào
        if (!req.file) {
            return res.status(400).json({ message: 'Không có tệp nào được tải lên. Vui lòng chọn một tệp.' });
        }
        
        const { teacherId, classId, instituteCode, bundleName, subject, numCategories } = req.body;
        if (!teacherId || !classId || !instituteCode || !bundleName || !subject || !numCategories) {
            return res.status(400).json({ message: 'Thiếu các thông tin cần thiết để tạo bộ đề.' });
        }

        try {
            // 2. Trích xuất văn bản từ tệp
            const fileContent = await extractTextFromFile(req.file);
            if (!fileContent || fileContent.trim() === '') {
                 return res.status(400).json({ message: 'Không thể trích xuất nội dung hoặc tệp rỗng.' });
            }

            // 3. Xây dựng prompt và gọi Gemini AI
            console.log('[Controller] Đang xây dựng prompt và gọi Gemini AI...');
            const prompt = buildGeminiPromptFromFile(req.body, fileContent);

       const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
            const result = await model.generateContent(prompt);
            const response = await result.response;
            let text = response.text();
            
            // 4. Phân tích và làm sạch phản hồi JSON từ AI
            const jsonMatch = text.match(/{[\s\S]*}/);
            if (!jsonMatch) {
                console.error("Lỗi Gemini: Phản hồi không chứa JSON hợp lệ. Phản hồi:", text);
                throw new Error("Không tìm thấy đối tượng JSON hợp lệ trong phản hồi từ AI.");
            }
            
            const generatedData = JSON.parse(jsonMatch[0]);
            console.log('[Controller] Đã nhận và phân tích thành công dữ liệu từ AI.');

            // 5. Lưu dữ liệu vào cơ sở dữ liệu
            console.log('[Controller] Bắt đầu lưu dữ liệu vào cơ sở dữ liệu...');
            const session = await mongoose.startSession();
            let savedBundle;

            await session.withTransaction(async () => {
                const categoryIds = [];

                for (const cat of generatedData.categories) {
                    const groupIds = [];
                    for (const group of cat.groupQuestions) {
                        const newGroup = new GroupQuestion({
                            groupName: group.groupName,
                            type: group.type,
                            comprehension: group.comprehension,
                            teacherId,
                        });
                        const savedGroup = await newGroup.save({ session });

                        if (group.quizzes && Array.isArray(group.quizzes)) {
                            for (const quizData of group.quizzes) {
                                let processedQuizData = { ...quizData };
                                // Xử lý đặc biệt cho câu hỏi nối từ
                                if (processedQuizData.type === 3) {
                                    const { correctanswer, matchingItemsA, matchingItemsB } = processedQuizData;
                                    let finalAnswerString = '';
                                    if (Array.isArray(correctanswer) && Array.isArray(matchingItemsA) && Array.isArray(matchingItemsB)) {
                                        const answerParts = correctanswer.map(pair => {
                                            const indexA = matchingItemsA.indexOf(pair[0]);
                                            const indexB = matchingItemsB.indexOf(pair[1]);
                                            if (indexA !== -1 && indexB !== -1) {
                                                return `${indexA + 1}-${String.fromCharCode(97 + indexB)}`;
                                            }
                                            return null;
                                        }).filter(p => p !== null);
                                        finalAnswerString = answerParts.join(',');
                                    }
                                    processedQuizData.correctanswer = finalAnswerString;
                                    processedQuizData.options = [];
                                }

                                const newQuiz = new TeacherQuiz({
                                    ...processedQuizData,
                                    groupName: group.groupName,
                                    instituteCode,
                                    createdBy: teacherId,
                                    groupId: savedGroup._id,
                                });
                                await newQuiz.save({ session });
                            }
                        }
                        
                        groupIds.push({
                            groupId: savedGroup._id,
                            value: 1, 
                            type: savedGroup.type,
                            shuffer: false
                        });
                    }

                    const newCategory = new Category({
                        category: cat.category,
                        instituteCode,
                        classId,
                        teacherId,
                        groupIds,
                        bundleId: "dummy" 
                    });
                    const savedCategory = await newCategory.save({ session });
                    categoryIds.push(savedCategory._id);
                }

                const newBundle = new Bundle({
                    bundleName: generatedData.bundleName,
                    classId,
                    teacherId,
                    categoryIds,
                });
                savedBundle = await newBundle.save({ session });

                await Category.updateMany(
                    { _id: { $in: categoryIds } },
                    { $set: { bundleId: savedBundle._id } },
                    { session }
                );
            });
            
            session.endSession();
            console.log('[Controller] Đã lưu thành công bộ đề vào CSDL. Bundle ID:', savedBundle._id);

            // 6. Trả về phản hồi thành công
            res.status(201).json({
                message: 'Bộ đề đã được tạo thành công từ tệp!',
                bundleId: savedBundle._id,
                bundleName: savedBundle.bundleName,
            });

        } catch (error) {
            console.error('Lỗi nghiêm trọng trong quá trình tạo bộ đề:', error);
            // Xóa tệp tạm nếu có lỗi xảy ra
            if (req.file && fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }
            res.status(500).json({ message: error.message || 'Lỗi không xác định từ server.' });
        }
    },
};

module.exports = aiFileUploadController;
