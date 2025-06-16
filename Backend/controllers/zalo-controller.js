const ZaloCode = require('../Db/models/ZaloCodeSchema');
const Class = require('../Db/models/ClassSchema');
const { sendTextMessage } = require('../helpers/zaloApi');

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

            const welcomeMessage = `Chào mừng bạn đã quan tâm! Mã mời tham gia lớp học của bạn là: ${newCode.code}. Mỗi tài khoản Zalo chỉ nhận được một mã duy nhất. Hãy nhập mã này trên ứng dụng để bắt đầu.`;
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
            return res.status(404).json({ message: 'Lớp học không còn tồn tại.' });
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
