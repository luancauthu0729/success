const express = require('express');
const Leaderboard = require('../Db/models/LeaderboardSchema.js');
const Score = require('../Db/models/ScoreSchema.js');

const router = express();


router.get('/individual', async (req, res) => {
  try {
    const leaderboard = await Score.aggregate([
      {
        $group: {
          _id: '$studentId',
          bestScore: { $max: { $toDouble: '$score' } }
        }
      },
      { $sort: { bestScore: -1 } },
      { $limit: 100 },
      {
  $lookup: {
    from: "studentsignups",
    let: { sid: "$_id" },
    pipeline: [
      {
        $match: {
          $expr: {
            $eq: ["$_id", { $toObjectId: "$$sid" }]
          }
        }
      }
    ],
    as: "user"
  }
},
      // {
      //   $lookup: {
      //     from: 'studentsignups',
      //     localField: '_id',
      //     foreignField: '_id',
      //     as: 'user'
      //   }
      // },
      { $unwind: '$user' },
      {
        $project: {
          studentId: '$_id',
          name: { $concat: ['$user.lname', ' ', '$user.fname'] },
          score: '$bestScore',
          school: '$user.school',
          province: '$user.province',
          district: '$user.district'
        }
      }
    ]);

    res.json(leaderboard);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Lỗi khi lấy bảng xếp hạng cá nhân' });
  }
});
router.post('/', async (req, res) => {
  try {
    const { category, score } = req.body;
      const existingScore = await Leaderboard.findOne( {category });
    if (existingScore) {
      // Nếu category đã tồn tại, cập nhật score
   await Leaderboard.findOneAndUpdate(
        { category }, // Tìm theo category
        { score ,createdAt:new Date()},
      );
    return   res.status(200).json({ message: 'Leader updated successfully' });
    } else {
      // Nếu category chưa tồn tại, tạo mới
      await Leaderboard.create(req.body);
     return res.status(200).json({ message: ' Leader  added successfully' });
    }
 
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save score' });
  }
});

router.get('/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const topScores = await Leaderboard.find({ category: category })
      .sort({ score: -1, createdAt: 1 })
      .limit(10);
    res.json(topScores);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

module.exports = router;
