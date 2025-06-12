const sgMail = require('@sendgrid/mail');
require('dotenv').config(); // Ensure .env variables are loaded

console.log(process.env.SENDGRID_API_KEY);
console.log(process.env.EMAIL_FROM)
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const sendPasswordResetEmail = async (to, token) => {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${token}`;
    const msg = {
        to: to,
        from: process.env.EMAIL_FROM, // Use the email address or domain you verified with SendGrid
        subject: 'Yêu cầu Reset Mật khẩu',
        html: `
            <p>Bạn nhận được email này vì bạn (hoặc ai đó) đã yêu cầu reset mật khẩu cho tài khoản của bạn.</p>
            <p>Vui lòng nhấp vào liên kết sau, hoặc dán vào trình duyệt của bạn để hoàn tất quá trình:</p>
            <a href="${resetUrl}">${resetUrl}</a>
            <p>Liên kết này sẽ hết hạn sau 1 giờ.</p>
            <p>Nếu bạn không yêu cầu điều này, vui lòng bỏ qua email này và mật khẩu của bạn sẽ không thay đổi.</p>
        `,
    };

    try {
        await sgMail.send(msg);
        console.log('Password reset email sent successfully');
    } catch (error) {
        console.error('Error sending password reset email:', error);
        if (error.response) {
            console.error(error.response.body);
        }
        throw new Error('Could not send password reset email.');
    }
};

module.exports = { sendPasswordResetEmail };