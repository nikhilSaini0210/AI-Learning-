import crypto from "crypto";
import config from "../config/index.js";
import bcrypt from "bcrypt";

const hashToken = (token) => {
  const hash = crypto
    .createHash(config.refresh.hashAlgo)
    .update(token)
    .digest("hex");

  return hash;
};

const randomToken = (bytes = config.refresh.bytes) => {
  const token = crypto.randomBytes(bytes).toString("hex");
  return token;
};

const generateNumericOtp = () => {
  const length = config.otp.otpLength;

  const max = 10 ** length;

  const r = parseInt(crypto.randomBytes(6).toString("hex"), 16);

  const otp = String(r % max).padStart(length, "0");
  return otp;
};

const hashPassword = async (password) => {
  const hashed = await bcrypt.hash(password, config.bcryptRounds ?? 12);
  return hashed;
};

const createPaymentSignature = (body) => {
  const paymentSign = crypto
    .createHmac("sha256", config.razorpayCred.key_secret)
    .update(body.toString())
    .digest("hex");

  return paymentSign;
};

const verifyWebhookSignature = (body, signature) => {
  const expectedSignature = crypto
    .createHmac("sha256", WEBHOOK_SECRET)
    .update(body)
    .digest("hex");

  return signature === expectedSignature;
};

const generateTemporaryPassword = (length = 12) => {
  const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const lowercase = "abcdefghijklmnopqrstuvwxyz";
  const numbers = "0123456789";
  const symbols = "!@#$%^&*";

  const allChars = uppercase + lowercase + numbers + symbols;

  let password = "";

  password += uppercase[crypto.randomInt(0, uppercase.length)];
  password += lowercase[crypto.randomInt(0, lowercase.length)];
  password += numbers[crypto.randomInt(0, numbers.length)];
  password += symbols[crypto.randomInt(0, symbols.length)];

  for (let i = password.length; i < length; i++) {
    password += allChars[crypto.randomInt(0, allChars.length)];
  }

  return password
    .split("")
    .sort(() => 0.5 - Math.random())
    .join("");
};

export {
  hashToken,
  createPaymentSignature,
  randomToken,
  generateNumericOtp,
  hashPassword,
  verifyWebhookSignature,
  generateTemporaryPassword,
};
