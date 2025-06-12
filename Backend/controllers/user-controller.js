const studentSignUp = require('../Db/models/StudentSignUpSchema');
const teacherSignUp = require('../Db/models/TeacherSignUpSchema');
const institute = require('../Db/models/InstituteSchema');
const bcrypt = require('bcrypt');
const crypto = require('crypto'); 
const jwt = require('jsonwebtoken');
const { sendPasswordResetEmail } = require('../helpers/email');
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
module.exports.forgotPassword = async (req, res) => {
    const { email } = req.body;
    try {
        let user = await studentSignUp.findOne({ email });
        let userType = 'Student';
        if (!user) {
            user = await teacherSignUp.findOne({ email });
            userType = 'Teacher';
        }

        if (!user) {
            return res.status(404).json({ message: 'Không tìm thấy người dùng với email này.' });
        }

        const resetToken = crypto.randomBytes(32).toString('hex');

        if(userType==='Student'){
          await studentSignUp.findByIdAndUpdate(user._id.toString(),{
resetPasswordToken:resetToken,
resetPasswordExpires:Date.now() + 3600000
          })
        }else{
                  await teacherSignUp.findByIdAndUpdate(user._id.toString(),{
                resetPasswordToken:resetToken,
                resetPasswordExpires:Date.now() + 3600000
          })
        }

        try {
            await sendPasswordResetEmail(user.email, resetToken);
            res.status(200).json({ message: 'Email hướng dẫn reset mật khẩu đã được gửi.' });
        } catch (emailError) {
            console.error('Failed to send email:', emailError);
            // Rollback token changes if email fails (optional, or handle differently)
               if(userType==='Student'){
          await studentSignUp.findByIdAndUpdate(user._id.toString(),{
resetPasswordToken:undefined,
resetPasswordExpires:undefined
          })
        }else{
                  await teacherSignUp.findByIdAndUpdate(user._id.toString(),{
                resetPasswordToken:undefined,
                resetPasswordExpires:undefined
          })
        }
           
            await user.save();
            return res.status(500).json({ message: 'Lỗi khi gửi email. Vui lòng thử lại.' });
        }

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi máy chủ nội bộ.' });
    }
};

module.exports.resetPassword = async (req, res) => {
    const { token } = req.params;
    const { password } = req.body;

    try {
        let user = await studentSignUp.findOne({
            resetPasswordToken: token,
            resetPasswordExpires: { $gt: Date.now() },
        });
        let userType = 'Student';

        if (!user) {
            user = await teacherSignUp.findOne({
                resetPasswordToken: token,
                resetPasswordExpires: { $gt: Date.now() },
            });
            userType = 'Teacher';
        }

        if (!user) {
            return res.status(400).json({ message: 'Token reset mật khẩu không hợp lệ hoặc đã hết hạn.' });
        }

        // const salt = await bcrypt.genSalt(10);
const  Password = await bcrypt.hash(password, 2);
             if(userType==='Student'){
          await studentSignUp.findByIdAndUpdate(user._id.toString(),{
            password:Password,
resetPasswordToken:undefined,
resetPasswordExpires:undefined
          })
        }else{
                  await teacherSignUp.findByIdAndUpdate(user._id.toString(),{
                      password:Password,
resetPasswordToken:undefined,
resetPasswordExpires:undefined
          })
        }


        res.status(200).json({ message: 'Mật khẩu đã được cập nhật thành công.' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi máy chủ nội bộ.' });
    }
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