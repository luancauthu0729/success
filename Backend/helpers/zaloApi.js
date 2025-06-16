const axios = require('axios');
const ZaloToken = require('../Db/models/ZaloTokenSchema');
require('dotenv').config();

const ZALO_API_ENDPOINT = 'https://oauth.zaloapp.com/v4';
const ZALO_APP_ID = process.env.ZALO_APP_ID;
const ZALO_SECRET_KEY = process.env.ZALO_APP_SECRET_KEY;

const refreshAccessToken = async (refreshToken) => {
    console.log('Access token expired. Refreshing...');
    try {
        const response = await axios.post(`${ZALO_API_ENDPOINT}/oa/access_token`, null, {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'secret_key': ZALO_SECRET_KEY },
            params: { refresh_token: refreshToken, app_id: ZALO_APP_ID, grant_type: 'refresh_token' },
        });
         console.log(response.data);
        const { access_token, refresh_token: newRefreshToken, expires_in } = response.data;
        const newExpiresAt = Date.now() + (expires_in * 1000);

        await ZaloToken.findOneAndUpdate(
            { configKey: 'singleton_zalo_token' },
            { accessToken: access_token, refreshToken: newRefreshToken, expiresAt: newExpiresAt },
            { upsert: true }
        );
        console.log('Successfully refreshed access token.');
        return access_token;
    } catch (error) {
        console.error('Failed to refresh Zalo access token:', error.response ? error.response.data : error.message);
        throw new Error('Could not refresh Zalo token.');
    }
};

const getValidAccessToken = async () => {
    const tokenDoc = await ZaloToken.findOne({ configKey: 'singleton_zalo_token' });
    if (!tokenDoc) {
        throw new Error('Zalo OA tokens not found in database. Please add them manually.');
    }
    if (Date.now() >= tokenDoc.expiresAt - 5 * 60 * 1000) {
        return await refreshAccessToken(tokenDoc.refreshToken);
    }
    return tokenDoc.accessToken;
};

exports.sendTextMessage = async (userId, textMessage) => {
    try {
        const accessToken = await getValidAccessToken();
        const payload = { recipient: { user_id: userId }, message: { text: textMessage } };
         const data = await axios.post(`https://openapi.zalo.me/v3.0/oa/message/cs`, payload, {
            headers: { 'access_token': accessToken, 'Content-Type': 'application/json' },
        });
        console.log(data);
        console.log('Successfully sent message to Zalo user:', userId);
    } catch (error) {
        console.error('Error in sendTextMessage chain:', error.message);
    }
};
