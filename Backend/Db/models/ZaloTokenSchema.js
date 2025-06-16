const mongoose = require('mongoose');

/**
 * Stores Zalo API tokens (access and refresh) in the database.
 * This allows for automatic refreshing of expired access tokens.
 */
const ZaloTokenSchema = new mongoose.Schema({
    configKey: {
        type: String,
        default: 'singleton_zalo_token',
        unique: true,
    },
    accessToken: {
        type: String,
        required: true,
    },
    refreshToken: {
        type: String,
        required: true,
    },
    expiresAt: {
        type: Number,
        required: true,
    },
}, { timestamps: true });

module.exports = mongoose.model('ZaloToken', ZaloTokenSchema);
