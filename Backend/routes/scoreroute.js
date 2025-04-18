const express = require('express');
const Score = require('../Db/models/ScoreSchema');
const router = express.Router();

router.post('/add', async (req, res) => {
  try {
    const { categoryId, score ,studentId,correctanswer} = req.body;
     console.log(score,studentId)
    //  console.log(await Score.findOne({ categoryId,studentId }).score)
    // Kiểm tra xem category đã tồn tại chưa
    const existingScore = await Score.findOne( {categoryId,studentId });
 
    if (existingScore) {
      // Nếu category đã tồn tại, cập nhật score
      const plusScore= String(Number(existingScore.score)+score);
      console.log("co ton tai khong",plusScore)
   await Score.findOneAndUpdate(
        { categoryId,studentId }, // Tìm theo category
        {
          $set: {
            correctanswer,
            score: plusScore// Chuyển score từ chuỗi thành số, cộng dồn và chuyển lại thành chuỗi
          }, // Cập nhật trường score
          $inc: { count: 1 }, // Tăng giá trị của trường count lên 1
        },{ new: true }
      );
      res.status(200).json({ message: 'Score updated successfully' });
    } else {
      // Nếu category chưa tồn tại, tạo mới
      req.body.count = 1;
      // req.body.maxscore='10'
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
