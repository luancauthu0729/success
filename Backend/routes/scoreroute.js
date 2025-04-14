const express = require('express');
const Score = require('../Db/models/ScoreSchema');
const router = express.Router();

router.post('/add', async (req, res) => {
  try {
    const { category, score } = req.body;

    // Kiểm tra xem category đã tồn tại chưa
    const existingScore = await Score.findOne( {category });
    //  console.log("co ton tai khong",existingScore)
    if (existingScore) {
      // Nếu category đã tồn tại, cập nhật score
   await Score.findOneAndUpdate(
        { category }, // Tìm theo category
        { score },
      );
      res.status(200).json({ message: 'Score updated successfully' });
    } else {
      // Nếu category chưa tồn tại, tạo mới
      await Score.create(req.body);
      res.status(200).json({ message: 'Score added successfully' });
    }
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});


router.get('/', async (req, res) => {
  try {
    const score = await Score.find();
    res.status(200).json(score);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

module.exports = router;
