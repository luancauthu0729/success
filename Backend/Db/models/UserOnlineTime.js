const { Schema, model, Types } = require('mongoose');

const onlineTimeSchema = new Schema({
  userId: { type: Types.ObjectId, ref: 'StudentSignUp', required: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  secondsOnline: { type: Number, default: 0 },
}, {
  timestamps: true
});

onlineTimeSchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = model('UserOnlineTime', onlineTimeSchema);
