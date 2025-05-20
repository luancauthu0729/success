const express = require('express');
const router = express.Router();


router.post('/payment', async (req, res) => {
  try {
  
  console.log(req.body)
   
  return  res.status(200).json({status:'success'});

  } catch (e) {
    console.log(e)
    res.status(500).json({ message: e.message });
  }
});




module.exports = router;
