const express = require('express');

const School = require('../Db/models/SchoolScheme');
const router = express.Router();
router.get('/by-district/:district', async (req, res) => {
    try {
      const district = req.params.district;
  
      // Tìm tất cả bản ghi có huyện tương ứng
      const schools = await School.find({ district });
  
      // Gộp tất cả các school_names lại thành 1 mảng duy nhất
      const allSchoolNames = schools.flatMap(school => school.school_names);
  
      res.json({
        district,
        total: allSchoolNames.length,
        schools: allSchoolNames
      });
    } catch (error) {
      console.error('Error fetching schools by district:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  router.get('/districts/:province', async (req, res) => {
    try {
      const province = req.params.province;
  
      // Lấy danh sách huyện không trùng lặp theo tỉnh
      const districts = await School.distinct('district', { province });
  
      res.json({
        province,
        total: districts.length,
        districts
      });
    } catch (error) {
      console.error('Error fetching districts by province:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });
  router.get('/provinces', async (req, res) => {
    try {
      // Lấy danh sách tỉnh không trùng nhau
      const provinces = await School.distinct('province');
  
      res.json({
        total: provinces.length,
        provinces
      });
    } catch (error) {
      console.error('Error fetching provinces:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });
module.exports = router;
