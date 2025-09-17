const { User } = require("../models");
const { handleError, handleSuccess } = require("../helpers/responseHandler");
const bcrypt = require("bcrypt");
const { createUserValidationSchema, updateUserValidationSchema } = require("../validation/user.joi");

const transporter = require("../config/nodemailer");
const { totp } = require("otplib");
const config = require("config");

totp.options = {
    step: 600, 
    digits: 6
};

const sendOtp = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return handleError(res, 400, "Email is required");
        }

        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return handleError(res, 400, "This email is already registered");
        }

        const code = totp.generate(config.get("otp_secret"));

        await transporter.sendMail({
            from: `"User Panel" <${config.get("email_user")}>`,
            to: email,
            subject: "Your OTP Code",
            html: `<h2>OTP Code: <b>${code}</b></h2><p>Valid for 10 minutes.</p>`
        });

        console.log(`OTP ${email} ga yuborildi: ${code}`);

        return handleSuccess(res, 200, "OTP sent to email", { expiresIn: "10 minutes" });
    } catch (err) {
        return handleError(res, 500, "Error sending OTP", err.message);
    }
};

const verifyOtp = async (req, res) => {
    try {
        const { code } = req.body;

        if (!code) {
            return handleError(res, 400, "Code is required");
        }

        const isValid = totp.check(code, config.get("otp_secret"));

        if (!isValid) {
            return handleError(res, 400, "Invalid or expired OTP");
        }

        return handleSuccess(res, 200, "OTP verified successfully");
    } catch (err) {
        return handleError(res, 500, "Error verifying OTP", err.message);
    }
};



const addUser = async (req, res) => {
    try {
        const { error, value } = createUserValidationSchema.validate(req.body, { abortEarly: false });
        if (error) {
            return handleError(res, 400, error.details.map(d => d.message).join(", "));
        }

        const { first_name, last_name, phone_number, email, password, status, address, location } = value;

        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return handleError(res, 400, `Email '${email}' already exists`);
        }

        const existingPhoneNumber = await User.findOne({ where: { phone_number } })
        if (existingPhoneNumber) {
            return handleError(res, 400, `Phone_number: '${phone_number}' is already exists`)
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            first_name,
            last_name,
            phone_number,
            email,
            password: hashedPassword,
            status,
            address,
            location
        });

        return handleSuccess(res, 201, "User successfully added", user);
    } catch (err) {
        return handleError(res, 500, "Error adding user", err.message);
    }
};

const getAllUsers = async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: { exclude: ["password"] }
        });
        return handleSuccess(res, 200, "Users retrieved successfully", users);
    } catch (err) {
        return handleError(res, 500, "Error retrieving users", err.message);
    }
};

const getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findByPk(id, {
            attributes: { exclude: ["password"] }
        });

        if (!user) {
            return handleError(res, 404, "User not found");
        }

        return handleSuccess(res, 200, "User retrieved successfully", user);
    } catch (err) {
        return handleError(res, 500, "Error retrieving user", err.message);
    }
};

const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findByPk(id);

        if (!user) {
            return handleError(res, 404, "User not found");
        }

        const { error, value } = updateUserValidationSchema.validate(req.body, { abortEarly: false });
        if (error) {
            return handleError(res, 400, error.details.map(d => d.message).join(", "));
        }

        const { email, password } = value;

        if (email && email !== user.email) {
            const isEmailExists = await User.findOne({ where: { email } });
            if (isEmailExists) {
                return handleError(res, 400, `This email: ${email} already exists`);
            }
        }

        if (password) {
            value.password = await bcrypt.hash(password, 10);
        }

        await user.update(value);
        return handleSuccess(res, 200, "User updated successfully", {   user });
    } catch (err) {
        return handleError(res, 500, "Error updating user", err.message);
    }
};

const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findByPk(id);

        if (!user) {
            return handleError(res, 404, "User not found");
        }

        await user.destroy();
        return handleSuccess(res, 200, "User deleted successfully", { deleted: user.email });
    } catch (err) {
        return handleError(res, 500, "Error deleting user", err.message);
    }
};

module.exports = {
    sendOtp,
    verifyOtp,
    addUser,
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser
};