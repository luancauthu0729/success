const express = require('express');
const checkToken = require('../middleware/check-token');
const {
  signupstudent,
  signupteacher,
  teacherLogin,
  studentLogin,
  studentGetInfo,
  studentUpdateInfo
} = require('../controllers/user-controller');
const router = express.Router();
router.get('/',checkToken, studentGetInfo);
router.put('/',checkToken, studentUpdateInfo);
router.post('/signup-student', signupstudent);
router.post('/signup-teacher', signupteacher);
router.post('/login-student', studentLogin);
router.post('/login-teacher', teacherLogin);

module.exports = router;
