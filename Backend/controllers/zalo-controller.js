const ZaloCode = require('../Db/models/ZaloCodeSchema');
const Class = require('../Db/models/ClassSchema');
const { sendTextMessage } = require('../helpers/zaloApi');
// We remove the 'require' for nanoid here, as it will be imported dynamically.

/**
 * Handles incoming webhooks from Zalo OA, specifically the 'follow' event.
 */
exports.handleZaloWebhook = async (req, res) => {
    try {
        // Dynamically import nanoid within the async function.
        // This is the fix for the ERR_REQUIRE_ESM error.
        const { customAlphabet } = await import('nanoid');
        const generateUniqueCode = customAlphabet('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 8);

        const event = req.body;
        console.log('Received Zalo Webhook:', JSON.stringify(event));

        // if (event.event_name === 'follow') {
        //     const followerId = event.follower.id;
        //     const targetClassId = process.env.DEFAULT_ZALO_CLASS_ID;

        //     if (!targetClassId) {
        //         console.error('DEFAULT_ZALO_CLASS_ID is not defined in the .env file.');
        //         return res.status(200).send('Configuration missing on server.');
        //     }

        //     // Check if this Zalo user has already received a code.
        //     const existingCode = await ZaloCode.findOne({ zaloFollowerId: followerId });
        //     if (existingCode) {
        //         console.log(`Zalo user ${followerId} already has a code. Aborting.`);
        //         return res.status(200).send('User already processed.');
        //     }

        //     // Generate a new unique code.
        //     const newCode = new ZaloCode({
        //         code: generateUniqueCode(),
        //         classId: targetClassId,
        //         zaloFollowerId: followerId, // Link the code to the Zalo user ID
        //     });
        //     await newCode.save();

        //     // Send the welcome message with the code.
        //     const welcomeMessage = `Chào mừng bạn đã quan tâm! Mã mời tham gia lớp học của bạn là: ${newCode.code}. Mỗi tài khoản Zalo chỉ nhận được một mã duy nhất. Hãy nhập mã này trên ứng dụng để bắt đầu.`;
        //     await sendTextMessage(followerId, welcomeMessage);
            
        //     console.log(`Generated and sent code ${newCode.code} to new follower ${followerId}`);
        // }
    } catch (error) {
        console.error('Error processing Zalo "follow" event:', error.message);
    }

    res.status(200).send('Event received.');
};

/**
 * Allows a logged-in student to redeem an invitation code to join a class.
 */
exports.redeemCodeToJoinClass = async (req, res) => {
    try {
        const { code } = req.body;
        const studentId = req.user.studentId;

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
        
        const targetClass = await Class.findById(invitationCode.classId);
        if (!targetClass) {
            return res.status(404).json({ message: 'Lớp học được liên kết với mã này không còn tồn tại.' });
        }

        if (targetClass.students.includes(studentId)) {
            return res.status(409).json({ message: 'Bạn đã ở trong lớp học này rồi.' });
        }

        targetClass.students.push(studentId);
        await targetClass.save();

        invitationCode.isUsed = true;
        invitationCode.usedBy = studentId;
        await invitationCode.save();

        res.status(200).json({ 
            message: `Chúc mừng! Bạn đã tham gia thành công lớp học "${targetClass.name}".`,
            class: targetClass
        });

    } catch (error) {
        console.error('Lỗi khi sử dụng mã mời:', error);
        res.status(500).json({ message: 'Đã có lỗi xảy ra ở máy chủ.' });
    }
};
