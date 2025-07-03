// middleware/check-subscription.js

const UserSignUp = require('../Db/models/StudentSignUpSchema');

const checkSubscription = async (req, res, next) => {
  try {
    const studentId = req.user.userId; // Lấy từ middleware `check-token`
    const classId = req.params.classId || req.params.id; // Lấy classId từ URL

    if (!classId) {
        return res.status(400).json({ message: 'Thiếu ID của lớp học.' });
    }

    // Lấy thông tin sinh viên chỉ với trường subscriptions để tối ưu
    const student = await UserSignUp.findById(studentId).select('subscriptions').lean(); 

    if (!student) {
        return res.status(404).json({ message: 'Không tìm thấy người dùng.' });
    }

    const subscription = student.subscriptions.find(sub => sub.classId.toString() === classId);

    if (!subscription) {
      return res.status(403).json({ message: 'Bạn chưa đăng ký khóa học này.' });
    }

    // Nếu `accessExpiresAt` là `null` (vĩnh viễn) hoặc chưa hết hạn -> cho phép truy cập
    if (subscription.accessExpiresAt === null || new Date(subscription.accessExpiresAt) > new Date()) {
      next(); // Cho phép đi tiếp
    } else {
      return res.status(403).json({ message: 'Gói đăng ký của bạn đã hết hạn. Vui lòng gia hạn để tiếp tục.' });
    }
  } catch (error) {
    console.error("Lỗi tại middleware checkSubscription: ", error);
    res.status(401).json({ message: 'Xác thực quyền truy cập thất bại.' });
  }
};

module.exports = checkSubscription;