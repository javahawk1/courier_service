const nodemailer = require("nodemailer");
const config = require("config")

const transporter = nodemailer.createTransport({
    service: "gmail", 
    auth: {
        user: config.get("email_user"), 
        pass: config.get("email_pass")
    }
});

transporter.verify((error, success) => {
    if (error) {
        console.error("Nodemailer error:", error);
    } else {
        console.log("Nodemailer is ready to send emails");
    }
});

module.exports = transporter;
