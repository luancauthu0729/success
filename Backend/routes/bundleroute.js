const express = require('express');
const Category = require('../Db/models/CategorySchema');
const checkToken = require('../middleware/check-token');
const router = express.Router();
const StudentSignUp= require("../Db/models/StudentSignUpSchema")
const teacherSignUp =require("../Db/models/TeacherSignUpSchema");
const classes = require('../Db/models/ClassSchema');
const Bundle = require('../Db/models/BundleSchema');
router.post('/add', checkToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const { bundleName,classId } = req.body;
    // const already = await Bundle.findOne({ bundleName });
    // if (already) {
    //   return res.status(403).json({ message: 'Bundle already exists' });
    // }
    const newBundle = new Bundle({
      bundleName,
      teacherId: req.user.userId,
      classId
    });

    await newBundle.save();
    res
      .status(201)
      .json({ message: 'Bundle added successfully', newBundle });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.put('/:bundleId',async (req, res) => {
  try {
    // const { email, password } = req.body;
    const  bundle = await Bundle.findByIdAndUpdate(req.params.bundleId,req.body, { new: true });
    res.status(200).json(bundle);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
})
router.post('/group/add', checkToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const { groups,categoryId } = req.body;
    const add = await Category.findByIdAndUpdate(categoryId,{
      groupIds:groups
    });
    res
      .status(201)
      .json({ message: 'Category added groups successfully', add });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.get('/all', checkToken, async (req, res) => {
  try {

      const bundle = await Bundle.find({
        teacherId: req.user.userId
      });

      res.status(200).json(bundle);

    
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.get('/default', checkToken, async (req, res) => {
  try {
    const categories = await Category.find({ instituteCode: '1'});
    res.status(200).json(categories);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.get('/:classId', checkToken, async (req, res) => {
  
  const {classId} = req.params
  console.log(classId);
  try {
    const bundles = await Bundle.find({ classId});
    res.status(200).json(bundles);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.delete('/delete/:id', checkToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const bundle = await Bundle.findById(req.params.id);
    if (!bundle) {
      return res.status(404).json({ message: 'Category not found' });
    }

    await bundle.deleteOne();
    res.json({ message: 'Category deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// router.delete('/deleteall/:category', checkToken, async (req, res) => {
//   try {
//     if (!req.user || req.user.role !== 'teacher') {
//       return res.status(403).json({ message: 'Unauthorized' });
//     }

//     const question = await Question.find({ category: req.params.category });
//     if (!question) {
//       return res.status(404).json({ message: 'Question not found' });
//     }

//     await Question.deleteMany({});
//     res.json({ message: 'Question deleted successfully' });
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// });

module.exports = router;
