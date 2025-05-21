const express = require('express');
const Category = require('../Db/models/CategorySchema');
const checkToken = require('../middleware/check-token');
const router = express.Router();
const StudentSignUp= require("../Db/models/StudentSignUpSchema")
const teacherSignUp =require("../Db/models/TeacherSignUpSchema");
const classes = require('../Db/models/ClassSchema');
const groupQuestion = require('../Db/models/GroupQuestionSchema');
const { ObjectId } = require('mongodb');
const Question = require('../Db/models/TeacherQuizSchema');
router.post('/add', checkToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const { groupName,type } = req.body;
    // const already = await groupQuestion.findOne({ groupName });
    // if (already) {
    //   return res.status(403).json({ message: 'group already exists' });
    // }
    const newGroup = new groupQuestion({
      groupName,
      teacherId:req.user.userId,
      type,
    });

    await newGroup.save();
    res
      .status(201)
      .json({ message: 'Group added successfully', newGroup });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.post('/add/comprehension', checkToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const { comprehension,groupId} = req.body;
    // const already = await groupQuestion.findOne({ groupName });
    // if (already) {
    //   return res.status(403).json({ message: 'group already exists' });
    // }
     const newGroup = await groupQuestion.findByIdAndUpdate(groupId,{comprehension})

    res
      .status(201)
      .json({ message: 'Group update successfully', newGroup });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.get('/comprehension/:groupId', checkToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const {groupId} = req.params;
    // const already = await groupQuestion.findOne({ groupName });
    // if (already) {
    //   return res.status(403).json({ message: 'group already exists' });
    // }
     const Group = await groupQuestion.findById(groupId);
   if (!Group) {
      return res.status(404).json({ message: 'group not found' });
    }
  return  res
      .status(200)
      .json(Group); 
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.put('/:groupId',async (req, res) => {
  try {
    // const { email, password } = req.body;
    const  group = await groupQuestion.findByIdAndUpdate(req.params.groupId,req.body, { new: true });
    res.status(200).json(group);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
})
router.get('/all', checkToken, async (req, res) => {
  try {
    // const StudentSignUpData = await StudentSignUp.findById(req.user.userId);
      // console.log(req.user)
      // console.log(StudentSignUpData.instituteCode)
    // const checkStudent = StudentSignUpData?

      // console.log(StudentSignUpData?StudentSignUpData.instituteCode:TeacherSignUpData.instituteCode)
      const groups = await groupQuestion.find({
        teacherId: req.user.userId
      });
     
      const results = await Promise.all(
        groups.map(async (group) => {
          const count = await Question.countDocuments({ groupId: group._id.toString() });
      
          return {
            ...group._doc, // lấy dữ liệu gốc
            questionCount: count,
          };
        })
      );
      res.status(200).json(results);
    
    
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.get('/category/:categoryId', checkToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const { categoryId } = req.params;
    const category = await Category.findById(categoryId);

    if (!category) {
      return res.status(404).json({ message: 'not found' });
    }

    const groupMap = new Map(); // Dùng để lưu groupId -> value
    const shufferMap = new Map();
    category.groupIds.forEach(item => {
      groupMap.set(item.groupId.toString(), item.value);
    });
        category.groupIds.forEach(item => {
      shufferMap.set(item.groupId.toString(), item.shuffer);
    });
    const groupIds = Array.from(groupMap.keys());
   
    if (groupIds.length === 0) {
      return res.status(200).json([]);
    }
 
  const groupObjectIds = groupIds.map(id => new ObjectId(id));

const groups = await groupQuestion.aggregate([
  {
    $match: {
      _id: { $in: groupObjectIds }
    }
  },
  {
    $addFields: {
      order: {
        $indexOfArray: [groupObjectIds, "$_id"]
      }
    }
  },
  {
    $sort: {
      order: 1
    }
  },
  {
    $project: {
      order: 0 // loại bỏ trường order khỏi kết quả
    }
  }
]);
    // Gắn thêm value tương ứng vào từng group
    const groupsWithValue = groups.map(group => {
      const value = groupMap.get(group._id.toString());
      const shuffer =shufferMap.get(group._id.toString())
      return {
        ...group,
        value,
        shuffer
      };
    });
    const results = await Promise.all(
      groupsWithValue.map(async (group) => {
        const count = await Question.countDocuments({ groupId: group._id.toString() });
    
        return {
          ...group, // lấy dữ liệu gốc
          questionCount: count,
        };
      })
    );
    res.status(200).json(results);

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

    const group = await groupQuestion.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ message: 'group not found' });
    }

    await group.deleteOne();
    res.json({ message: 'group deleted successfully' });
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
