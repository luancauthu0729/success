const crypto = require("crypto");
const CryptoJS = require("crypto-js");
const MERCHANT_KEY = "ipEDol";
const MERCHANT_SECRET_KEY = "fqemR7LwSdJRpolAu2MuwHs06jWljzIYyXn";
const END_POINT = "https://payment.9pay.vn";

function getInvoiceNo(length) {
  const timestamp = Date.now().toString(36); // base36 time
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let randomPart = "";
  for (let i = 0; i < length; i++) {
    randomPart += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return `${timestamp}-${randomPart}`;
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
  const returnUrl = "https://quiz.successlink.net/studentdashboard";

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
