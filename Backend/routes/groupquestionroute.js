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
const Bundle = require('../Db/models/BundleSchema');        // Model name is 'bundles'
const Class = require('../Db/models/ClassSchema');  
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
    const teacherId = req.user.userId;

    // 1. Fetch initial groups for the teacher
    const groups = await groupQuestion.find({ teacherId }).lean();
    if (!groups.length) {
      return res.status(200).json([]);
    }

    const groupIds = groups.map(g => g._id.toString());

    // 2. Fetch question counts for all groups efficiently
    const questionCountsPromises = groupIds.map(id => Question.countDocuments({ groupId: id }));
    const questionCountsArray = await Promise.all(questionCountsPromises);
    const questionCountsMap = new Map(groupIds.map((id, index) => [id, questionCountsArray[index]]));

    // 3. Fetch all categories that are associated with any of these groups
    // A category is associated if a groupId from our list appears in its groupIds array
    const allRelatedCategories = await Category.find({ 'groupIds.groupId': { $in: groupIds } }).lean();

    // 4. Collect all unique bundleIds and classIds from these categories
    const categoryBundleIds = [...new Set(allRelatedCategories.map(c => c.bundleId).filter(Boolean).map(id => id.toString()))];
    const categoryClassIds = [...new Set(allRelatedCategories.map(c => c.classId).filter(Boolean).map(id => id.toString()))];

    // 5. Fetch all relevant Bundles
    const bundlesMap = new Map();
    if (categoryBundleIds.length > 0) {
      const allBundles = await Bundle.find({ '_id': { $in: categoryBundleIds } }).select('bundleName classId').lean();
      allBundles.forEach(b => bundlesMap.set(b._id.toString(), {
        id: b._id.toString(),
        name: b.bundleName,
        classId: b.classId ? b.classId.toString() : null // Bundles can also link to classes
      }));
    }

    // 6. Collect all relevant Class IDs (from categories AND from bundles linked to categories)
    let allRelevantClassIds = [...categoryClassIds];
    bundlesMap.forEach(bundleFromCategory => {
      if (bundleFromCategory.classId) {
        allRelevantClassIds.push(bundleFromCategory.classId);
      }
    });
    allRelevantClassIds = [...new Set(allRelevantClassIds)]; // Ensure uniqueness

    // 7. Fetch all relevant Classes
    const classesMap = new Map();
    if (allRelevantClassIds.length > 0) {
      const allClasses = await Class.find({ '_id': { $in: allRelevantClassIds } }).select('className title').lean();
      allClasses.forEach(c => classesMap.set(c._id.toString(), {
        id: c._id.toString(),
        name: c.className || c.title // Use className or title
      }));
    }

    // 8. Assemble the results, populating each group
    const results = groups.map(group => {
      const groupIdStr = group._id.toString();
      const groupCategoriesDetails = [];
      const groupAssociatedBundles = new Map(); // To store unique bundles for this group
      const groupAssociatedClasses = new Map(); // To store unique classes for this group

      // Filter categories from 'allRelatedCategories' that are specifically for *this* group
      const categoriesForThisGroup = allRelatedCategories.filter(cat =>
        cat.groupIds.some(gi => gi.groupId === groupIdStr)
      );

      for (const cat of categoriesForThisGroup) {
        const categoryEntry = {
          id: cat._id.toString(),
          name: cat.category, // This is the category name
          bundle: null,
          class: null,
        };

        // Link Bundle to category if cat.bundleId exists
        if (cat.bundleId) {
          const bundleInfo = bundlesMap.get(cat.bundleId.toString());
          if (bundleInfo) {
            categoryEntry.bundle = { id: bundleInfo.id, name: bundleInfo.name };
            groupAssociatedBundles.set(bundleInfo.id, { id: bundleInfo.id, name: bundleInfo.name });
            // If this bundle has a classId, add that class to the group's associated classes
            if (bundleInfo.classId) {
              const classFromBundle = classesMap.get(bundleInfo.classId);
              if (classFromBundle) {
                groupAssociatedClasses.set(classFromBundle.id, classFromBundle);
              }
            }
          }
        }

        // Link Class to category if cat.classId exists
        if (cat.classId) {
          const classInfo = classesMap.get(cat.classId.toString());
          if (classInfo) {
            categoryEntry.class = { id: classInfo.id, name: classInfo.name };
            groupAssociatedClasses.set(classInfo.id, classInfo);
          }
        }
        groupCategoriesDetails.push(categoryEntry);
      }

      return {
        ...group, // Spread the original group document (already a lean object)
        questionCount: questionCountsMap.get(groupIdStr) || 0,
        categories: groupCategoriesDetails, // Detailed categories including their bundle/class
        // associatedBundles: Array.from(groupAssociatedBundles.values()), // Unique bundles for this group
        // associatedClasses: Array.from(groupAssociatedClasses.values()), // Unique classes for this group
      };
    });

    res.status(200).json(results);

  } catch (err) {
    console.error('Error fetching all group questions:', err);
    res.status(500).json({ message: 'An error occurred while fetching group questions.', error: err.message });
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
