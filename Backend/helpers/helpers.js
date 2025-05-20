const crypto = require("crypto");
const CryptoJS = require("crypto-js");
const MERCHANT_KEY = "TTzE9z";
const MERCHANT_SECRET_KEY = "1eTMKhZeauCMd9XfuoaHwtDhWx2D96IzWh4";
const END_POINT = "https://sand-payment.9pay.vn";

function getInvoiceNo(length) {
  let result = "";
  let characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
}

function buildHttpQuery(data) {
  const ordered = Object.keys(data)
    .sort()
    .reduce((obj, key) => {
      obj[key] = data[key];
      return obj;
    }, {});
  return new URLSearchParams(ordered).toString();
}

function buildSignature(data, secret) {
  return crypto.createHmac("sha256", secret).update(data).digest("base64");
}

function generatePaymentLink(amount, description) {
  const time = Math.round(Date.now() / 1000);
  const invoiceNo = getInvoiceNo(8);
  const returnUrl = "http://127.0.0.1:5500/frontend/checksum/checksum.html";

  const parameters = {
    merchantKey: MERCHANT_KEY,
    time,
    invoice_no: invoiceNo,
    amount,
    description,
    return_url: returnUrl,
    back_url: returnUrl,
  };

  const httpQuery = buildHttpQuery(parameters);
  const message = `POST\n${END_POINT}/payments/create\n${time}\n${httpQuery}`;
  const signature = buildSignature(message, MERCHANT_SECRET_KEY);

  const baseEncode = Buffer.from(JSON.stringify(parameters)).toString("base64");
  const httpBuild = {
    baseEncode,
    signature,
  };

  return `${END_POINT}/portal?${buildHttpQuery(httpBuild)}`;
}
function validateSignature(result, checksum, checksumKey) {
    const generatedChecksum = CryptoJS.SHA256(result + checksumKey).toString(CryptoJS.enc.Hex).toUpperCase();
    return generatedChecksum === checksum;
}
module.exports = { generatePaymentLink ,validateSignature};
