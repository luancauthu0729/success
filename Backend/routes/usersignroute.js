const express = require('express');
const checkToken = require('../middleware/check-token');
const {
  signupstudent,
  signupteacher,
  teacherLogin,
  studentLogin,
  studentGetInfo,
  studentUpdateInfo,
      forgotPassword, // Import
    resetPassword,  // Import
} = require('../controllers/user-controller');
const UserOnlineTime = require('../Db/models/UserOnlineTime');
const router = express.Router();
router.post('/track-time', async (req, res) => {
  const { userId, date, secondsOnline } = req.body;

  if (!userId || !date || !secondsOnline) {
    return res.status(400).json({ message: 'Thiếu dữ liệu' });
  }

  await UserOnlineTime.findOneAndUpdate(
    { userId, date },
    { $inc: { secondsOnline } },
    { upsert: true, new: true }
  );

  // Dọn dẹp: Xoá dữ liệu cũ hơn 7 ngày
  const cutoffDate = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);
  await UserOnlineTime.deleteMany({ userId, date: { $lt: cutoffDate } });

  res.sendStatus(200);
});

router.get('/',checkToken, studentGetInfo);
router.put('/',checkToken, studentUpdateInfo);
router.post('/signup-student', signupstudent);
router.post('/signup-teacher', signupteacher);
router.post('/login-student', studentLogin);
router.post('/login-teacher', teacherLogin);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);

module.exports = router;
