const { Schema, model } = require('mongoose');

const cardInfoSchema = new Schema({
  card_name: { type: String, default: '' },
  card_brand: { type: String, default: '' },
  card_number: { type: String, default: '' },
}, { _id: false });

const paymentSchema = new Schema({
  payment_no: { type: Number, default: 0 },
  invoice_no: { type: String, required: true }, // bắt buộc từ đầu
  amount: { type: Number, default: 0 },
  description: { type: String, default: '', maxlength: 255 },
  method: { type: String, default: 'ATM_CARD' },
  currency: { type: String, default: 'VND', maxlength: 10 },
  created_at: { 
    type: [Number], 
    default: () => [Math.floor(Date.now() / 1000)],
    validate: [v => v.length === 1 && String(v[0]).length === 10, 'created_at must be a 10-digit timestamp array']
  },
  card_brand: { type: String, default: '' },
  status: { type: Number, default: 0 }, // Ví dụ: 0 = pending, 1 = success, -1 = failed
  failure_reason: { type: String, default: '' },
  card_info: {
    type: [cardInfoSchema],
    default: [{
      card_name: '',
      card_brand: '',
      card_number: ''
    }],
    validate: [v => v.length === 1, 'card_info must contain exactly one object']
  }
});

const Payment = model('payments', paymentSchema);

module.exports = Payment;
