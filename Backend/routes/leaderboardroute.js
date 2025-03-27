const express = require('express');
const Leaderboard = require('../Db/models/LeaderboardSchema.js');

const router = express();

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
