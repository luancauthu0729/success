const express = require('express');
const Class = require('../Db/models/ClassSchema');
const checkToken = require('../middleware/check-token');
const router = express.Router();
const StudentSignUp= require("../Db/models/StudentSignUpSchema")
const teacherSignUp =require("../Db/models/TeacherSignUpSchema");
// const classes = require('../Db/models/ClassSchema');
router.post('/add', checkToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const { className } = req.body;
    const already = await Class.findOne({ className });
    if (already) {
      return res.status(403).json({ message: 'classes already exists' });
    }
    const newClass = new Class({
      className,
      instituteCode: req.user.code,
    });

    await newClass.save();
    res
      .status(201)
      .json({ message: 'classes added successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/all', checkToken, async (req, res) => {
  try {
    // const StudentSignUpData = await StudentSignUp.findById(req.user.userId);
    const TeacherSignUpData = await teacherSignUp.findById(req.user.userId);
      // console.log(req.user)
      // console.log(StudentSignUpData.instituteCode)
      // console.log(StudentSignUpData?StudentSignUpData.instituteCode:TeacherSignUpData.instituteCode)
    const classes = await Class.find({
      instituteCode: { $in:TeacherSignUpData.instituteCode }
    });

    res.status(200).json(classes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// router.get('/default', checkToken, async (req, res) => {
//   try {
//     const categories = await Category.find({ instituteCode: '1'});
//     res.status(200).json(categories);
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// });
router.delete('/delete/:id', checkToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const classes = await Class.findById(req.params.id);
    if (!classes) {
      return res.status(404).json({ message: 'Class not found' });
    }

    await classes.deleteOne();
    res.json({ message: 'Category deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
