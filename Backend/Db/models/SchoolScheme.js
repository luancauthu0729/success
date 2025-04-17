const mongoose = require('mongoose');
const { Schema } = mongoose;

// Define school schema
const schoolSchema = new Schema({
  province: { type: String, required: true },
  district: { type: String, required: true },
  school_type: { type: String, required: true },
  school_names: [{ type: String }]
});

const School = mongoose.model('School', schoolSchema);
module.exports = School;
