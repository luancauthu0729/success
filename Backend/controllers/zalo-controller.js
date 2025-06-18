const ZaloCode = require('../Db/models/ZaloCodeSchema');
const { sendTextMessage } = require('../helpers/zaloApi');
const UserSignUp = require('../Db/models/StudentSignUpSchema');
const classes = require('../Db/models/ClassSchema');

exports.verifyZaloWebhook = (req, res) => {
    const hubChallenge = req.query['hub.challenge'];
    console.log("--> Received Zalo VERIFICATION request (GET):", req.query);
    if (hubChallenge) {
        res.status(200).send(hubChallenge);
        console.log("    Webhook verified successfully.");
    } else {
        res.status(403).send("Failed to verify webhook URL.");
    }
};

exports.handleZaloEventWebhook = async (req, res) => {
    console.log("--> Received Zalo EVENT webhook (POST). Body:", JSON.stringify(req.body, null, 2));
    try {
        const { customAlphabet } = await import('nanoid');
        const generateUniqueCode = customAlphabet('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 8);
        const event = req.body;
        
        if (event.event_name === 'follow') {
            const followerId = event.follower.id;
            const targetClassId = process.env.DEFAULT_ZALO_CLASS_ID;

            if (!targetClassId) {
                console.error('ERROR: DEFAULT_ZALO_CLASS_ID is not defined.');
                return res.status(200).send('Config missing.');
            }

            const existingCode = await ZaloCode.findOne({ zaloFollowerId: followerId });
            if (existingCode) {
                console.log(`User ${followerId} already processed.`);
                return res.status(200).send('User already processed.');
            }

            const newCode = new ZaloCode({ code: generateUniqueCode(), classId: targetClassId, zaloFollowerId: followerId });
            await newCode.save();

            const welcomeMessage = `Cảm ơn bạn đã quan tâm đến Success Link ! 🎉 Mã mời tham gia của bạn là: ${newCode.code}.

Để bắt đầu, bạn hãy nhập mã này trên ứng dụng theo các bước sau:
1. Mở trang web https://successlink.net .
2. Tìm mục "Nhập mã mời" hoặc "Tham gia lớp học".
3. Nhập mã: ${newCode.code} vào ô trống.

Lưu ý: Mỗi tài khoản Zalo chỉ nhận được một mã duy nhất. Chúc bạn có trải nghiệm học tập thật tốt!`;
            await sendTextMessage(followerId, welcomeMessage);
        }
    } catch (error) {
        console.error('!!! CRITICAL ERROR processing Zalo event:', error.message);
    }
    res.status(200).send('Event received.');
};

exports.redeemCodeToJoinClass = async (req, res) => {
    try {
        const { code } = req.body;
        const studentId = req.user.userId;

        if (!studentId) {
            return res.status(403).json({ message: 'Truy cập bị từ chối. Chỉ học viên mới có thể tham gia lớp.' });
        }
        if (!code) {
            return res.status(400).json({ message: 'Vui lòng nhập mã mời.' });
        }

        const invitationCode = await ZaloCode.findOne({ code: code.toUpperCase().trim() });

        if (!invitationCode || invitationCode.isUsed) {
            return res.status(400).json({ message: 'Mã mời không hợp lệ hoặc đã được sử dụng.' });
        }
    const student = await UserSignUp.findById(studentId);
 const dataClass  = await classes.findById(invitationCode.classId.toString())
        if(dataClass.studentIds.includes(studentId)){
            return res.status(409).json({ message: 'Sinh viên đã vào lớp' });
        }
            // Kiểm tra nếu sinh viên không tồn tại
            if (!student) {
              return res.status(404).json({ message: 'Sinh viên không tồn tại' });
            }
        
            // Kiểm tra xem `req.user.code` đã tồn tại trong `instituteCode` của sinh viên chưa
            if ( !student.instituteCode.includes(dataClass.instituteCode)) {
              const updatedStudent = await UserSignUp.findByIdAndUpdate(
                studentId, // Tìm sinh viên theo ID
                { $push: { instituteCode: code } }, // Thêm code vào mảng instituteCode
                { new: true } // Trả về tài liệu đã được cập nhật
              );
              const updatedStudentClass = await classes.findByIdAndUpdate(
                invitationCode.classId.toString(), // Tìm sinh viên theo ID
                { $push: { studentIds: studentId } }, // Thêm code vào mảng instituteCode
                { new: true } // Trả về tài liệu đã được cập nhật
              );
              // Trả về kết quả sau khi cập nhật\
         invitationCode.isUsed = true;
        invitationCode.usedBy = studentId;
             await invitationCode.save();
            res.status(200).json({ 
            message: `Chúc mừng! Bạn đã tham gia thành công lớp học "${updatedStudentClass.className}".`,
            class:{
                className:updatedStudentClass.className
            }
        });
            }
            const updatedStudentClass = await classes.findByIdAndUpdate(
              invitationCode.classId.toString(), // Tìm sinh viên theo ID
              { $push: { studentIds: studentId } }, // Thêm code vào mảng instituteCode
              { new: true } // Trả về tài liệu đã được cập nhật
            );
        // const targetClass = await Class.findById(invitationCode.classId);
        // if (!targetClass) {
        //     return res.status(404).json({ message: 'Lớp học không còn tồn tại.' });
        // }

        // if (targetClass.studentIds.includes(studentId)) {
        //     return res.status(409).json({ message: 'Bạn đã ở trong lớp học này rồi.' });
        // }

        // targetClass.studentIds.push(studentId);
        // await targetClass.save();
        
        invitationCode.isUsed = true;
        invitationCode.usedBy = studentId;
        await invitationCode.save();

        res.status(200).json({ 
            message: `Chúc mừng! Bạn đã tham gia thành công lớp học "${updatedStudentClass.className}".`,
                 class:{
                className:updatedStudentClass.className
            }
        });
    } catch (error) {
        console.error('Lỗi khi sử dụng mã mời:', error);
        res.status(500).json({ message: 'Đã có lỗi xảy ra ở máy chủ.' });
    }
};
