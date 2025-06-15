const mongoose = require('mongoose');

/**
 * ZaloCodeSchema defines the structure for invitation codes used to join classes.
 * These codes are generated automatically when a user follows the Zalo OA,
 * and each Zalo user can only receive one code.
 */
const ZaloCodeSchema = new mongoose.Schema({
    // The unique 8-character alphanumeric code. It's indexed for fast lookups.
    code: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    // A reference to the Class that this code grants access to.
    classId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Class', // Tên model Lớp học của bạn
        required: true,
    },
    // The ID of the Zalo user who followed the OA and received this code.
    // This field must be unique to ensure one code per Zalo user.
    zaloFollowerId: {
        type: String,
        unique: true,
        sparse: true, // Allows multiple documents to have a null value, but enforces uniqueness for non-null values.
    },
    // A flag to indicate whether the code has been used.
    isUsed: {
        type: Boolean,
        default: false,
    },
    // A reference to the Student who redeemed the code.
    usedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student', // Tên model Học viên của bạn
    },
}, { timestamps: true });

module.exports = mongoose.model('ZaloCode', ZaloCodeSchema);
