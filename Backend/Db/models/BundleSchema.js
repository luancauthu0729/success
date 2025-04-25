const { Schema, model } = require('mongoose');

const bundleSchema = new Schema({
  bundleName: { type: String, required: true }, // sửa "require" thành "required"
  classId: { type: String, required: true },
  teacherId: { type: String, required: true },
  categoryIds: [
    { type: String, required: true ,default:[]}
  ]

});

const Bundle = model('bundles', bundleSchema); // nên đặt tên model trùng với schema

module.exports = Bundle;
