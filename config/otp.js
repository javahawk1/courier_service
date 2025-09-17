const { totp } = require("otplib");

totp.options = {
  step: 600,
  digits: 6
};

module.exports = totp;