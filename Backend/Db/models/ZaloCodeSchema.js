const mongoose = require('mongoose');

/**
 * Stores invitation codes generated when a user follows the Zalo OA.
 * Ensures each Zalo user only gets one code.
 */
const ZaloCodeSchema = new mongoose.Schema({
    code: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    classId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Class',
        required: true,
    },
    zaloFollowerId: {
        type: String,
        unique: true,
        sparse: true,
    },
    isUsed: {
        type: Boolean,
        default: false,
    },
    usedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
    },
}, { timestamps: true });

module.exports = mongoose.model('ZaloCode', ZaloCodeSchema);
