const studentSignUp = require('../Db/models/StudentSignUpSchema');
const teacherSignUp = require('../Db/models/TeacherSignUpSchema');
const institute = require('../Db/models/InstituteSchema');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();
const generateUniqueReferralCode = async () => {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let referralCode;
  let isUnique = false;

  while (!isUnique) {
    // Tạo mã referralCode ngẫu nhiên (8 ký tự)
    referralCode = Array.from({ length: 8 }, () => characters[Math.floor(Math.random() * characters.length)]).join('');

    // Kiểm tra xem mã này đã tồn tại trong database chưa
    const existingUser = await studentSignUp.findOne({ referralCode }) || await teacherSignUp.findOne({ referralCode });
    if (!existingUser) {
      isUnique = true;
    }
  }

  return referralCode;
};

module.exports.signupstudent = async (req, res) => {
  try {
    const { fname, lname, email, password, confirmpassword, school, isGuest,referralCode,district,province,phonenumber } = req.body;

    if (await studentSignUp.findOne({ email })) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    if (password !== confirmpassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }

    const hashedPassword = await bcrypt.hash(password, 2);
    const myReferralCode = await generateUniqueReferralCode(); // Tạo mã duy nhất

    const saveUser = await studentSignUp.create({
      fname,
      lname,
      email,
      role: isGuest ? 'guest' : 'student',
      school,
      password: hashedPassword,
      myReferralCode,
      district,province ,
      referralCode:referralCode?referralCode:'',
      phonenumber // Lưu referralCode vào DB
    });

    return res.status(200).json({ message: 'Student Signup Successful', referralCode });
  } catch (e) {
    return res.status(500).json({ message: e.message });
  }
};

module.exports.signupteacher = async (req, res) => {
  try {
    const { fname, lname, email, password, confirmpassword, instituteName, instituteCode,referralCode } = req.body;

    if (await teacherSignUp.findOne({ email })) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    if (password !== confirmpassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }

    const hashedPassword = await bcrypt.hash(password, 2);
    const myReferralCode = await generateUniqueReferralCode(); // Tạo mã duy nhất

    const saveteacher = await teacherSignUp.create({
      fname,
      lname,
      email,
      password: hashedPassword,
      instituteCode:instituteCode+`_${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      myReferralCode,
      role: 'teacher',
      referralCode, // Lưu referralCode vào DB
    });

    await institute.create({
      instituteCode:instituteCode+`_${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      instituteName,
    });

    return res.status(200).json({ message: 'Teacher Signup Successful', referralCode });
  } catch (error) {
    res.status(500).json({ error: 'Server error', message: error.message });
  }
};

module.exports.studentLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await studentSignUp.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: 'Email or password incorrect' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Email or password incorrect' });
    }
    const key = process.env.JWT_SECRET;

    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
        code: user.instituteCode,
      },
      key,
      {
        expiresIn: '7d',
      }
    );

    res.status(200).json({
      message: 'Login successful',
      token,
      userId: user._id,
      name: user.fname,
      code: user.instituteCode,
      role: user.role,
      myReferralCode:user.myReferralCode,
      school:user.school,
      district:user.district,
      province:user.province

    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
module.exports.studentGetInfo = async (req, res) => {
  try {
    // const { email, password } = req.body;
    let user = await studentSignUp.findById(req.user.userId);
     user.password=undefined;
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
module.exports.studentUpdateInfo = async (req, res) => {
  try {
    // const { email, password } = req.body;
    const  user = await studentSignUp.findByIdAndUpdate(req.user.userId,req.body, { new: true });
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
module.exports.teacherLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await teacherSignUp.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: 'Email or password incorrect' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Email or password incorrect' });
    }

    const key = process.env.JWT_SECRET;

    const token = jwt.sign(
      { userId: user._id, role: 'teacher', code: user.instituteCode },
      key,
      {
        expiresIn: '7d',
      }
    );

    res.status(200).json({
      message: 'Login successful',
      token,
      name: user.fname,
      code: user.instituteCode,
      role: 'teacher',
      myReferralCode:user.myReferralCode
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
