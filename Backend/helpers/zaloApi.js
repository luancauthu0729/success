const axios = require('axios');
require('dotenv').config();

const ZALO_API_ACCESS_TOKEN = process.env.ZALO_API_ACCESS_TOKEN;
const ZALO_API_ENDPOINT = 'https://openapi.zalo.me/v2.0/oa/message';

/**
 * Sends a text message to a user via Zalo OA's Messaging API.
 * @param {string} userId - ID của người dùng vừa follow OA.
 * @param {string} textMessage - Nội dung tin nhắn cần gửi.
 * @returns {Promise<object>} - Phản hồi từ Zalo API.
 */
const sendTextMessage = async (userId, textMessage) => {
    if (!ZALO_API_ACCESS_TOKEN) {
        const errorMessage = 'ZALO_API_ACCESS_TOKEN is not defined in .env file.';
        console.error(errorMessage);
        throw new Error(errorMessage);
    }

    const payload = {
        recipient: {
            user_id: userId,
        },
        message: {
            text: textMessage,
        },
    };

    try {
        const response = await axios.post(ZALO_API_ENDPOINT, payload, {
            headers: {
                'access_token': ZALO_API_ACCESS_TOKEN,
                'Content-Type': 'application/json',
            },
        });
        console.log('Successfully sent message to Zalo user:', userId);
        return response.data;
    } catch (error) {
        const errorMessage = 'Error sending Zalo message:';
        console.error(errorMessage, error.response ? error.response.data : error.message);
        throw new Error('Could not send message via Zalo API.');
    }
};

module.exports = { sendTextMessage };
