const express = require('express');
const institute = require('../Db/models/InstituteSchema');
const router = express.Router();

router.get('/', async (req, res) => {
  const { instituteCodes } = req.query;
  // console.log("vao insu")
  // console.log(instituteCodes)
  const institutes = await institute.find({ instituteCode: { $in: instituteCodes } });
  // console.log(institutes)
  const instituteCodesArray = institutes.map(inst => inst.instituteName);
  const instituteCodesString = instituteCodesArray.join(', ')
  return res.status(200).json(instituteCodesString);
});

module.exports = router;
