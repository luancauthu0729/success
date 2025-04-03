const { Schema, model } = require('mongoose');

const ClassesSchema = new Schema({
  className: { type: String, required: true },
  instituteCode: { type: String, required: true },
  studentIds: [{ type: [String], default:[] }], // Mảng các chuỗi
});
const classes = model('classs', ClassesSchema);

module.exports = classes;
