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

    const { category,bundleId ,score,durationInSeconds,type,youtubeLink} = req.body;
    const bundle =  await Bundle.findById(bundleId);
    if (!bundle) {
      return res.status(403).json({ message: 'Bundle not exists' });
    }
    // const already = await Category.findOne({ category });
    // if (already) {
    //   return res.status(403).json({ message: 'Category already exists' });
    // }
    const newCategory = new Category({
      category,
      youtubeLink,
      instituteCode: req.user.code,
      classId:bundle.classId,
      durationInSeconds,
      type,
      bundleId,
      score,
      teacherId:req.user.userId
    });

    await newCategory.save();
    res
      .status(201)
      .json({ message: 'Category added successfully', newCategory });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.put('/:categoryId',async (req, res) => {
  try {
    // const { email, password } = req.body;
    const  category = await Category.findByIdAndUpdate(req.params.categoryId,req.body, { new: true });
    res.status(200).json(category);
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
    
      // console.log(StudentSignUpData?StudentSignUpData.instituteCode:TeacherSignUpData.instituteCode)
      const categories = await Category.find({
        teacherId:req.user.userId
      });
  
      res.status(200).json(categories);

    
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
    const categories = await Category.find({ classId});
    res.status(200).json(categories);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.delete('/delete/:id', checkToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    await category.deleteOne();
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
