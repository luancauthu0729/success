const mongoose = require('mongoose');
const fs = require('fs');
const School = require('./Db/models/SchoolScheme');
require('dotenv').config();
// Kết nối MongoDB
mongoose.connect(process.env.DB_URL, { useNewUrlParser: true, useUnifiedTopology: true });

// Đọc dữ liệu từ file JSON
const data = JSON.parse(fs.readFileSync('./truong_thcs_vn.json', 'utf-8'));

// Hàm để làm sạch tên trường (xử lý &amp; và loại bỏ đoạn trong ngoặc)
const cleanSchoolName = (name) => {
  return name
    .replace(/&amp;/g, '&')        // chuyển &amp; thành &
    .replace(/\s*\(.*?\)\s*/g, '') // xoá phần trong ngoặc
    .trim();                       // xoá khoảng trắng đầu/cuối
};

// Hàm lưu dữ liệu vào MongoDB
const saveData = async () => {
  for (const province in data) {
    const districts = data[province];

    for (const district in districts) {
      const isArray = Array.isArray(districts[district]);
      const schoolType = isArray ? 'Trường trực thuộc sở' : district;
      const schoolNamesRaw = isArray ? districts[district] : Object.values(districts[district]);

      // Làm sạch tên trường
      const schoolNames = schoolNamesRaw.map(cleanSchoolName);

      const newSchool = new School({
        province: province,
        district: district,
        school_type: schoolType,
        school_names: schoolNames
      });

      await newSchool.save();
    }
  }

  console.log('Data saved successfully');
  mongoose.disconnect();
};

saveData().catch((error) => {
  console.error('Error saving data:', error);
  mongoose.disconnect();
});
