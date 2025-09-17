const { Admin } = require("../models");
const { handleError, handleSuccess } = require("../helpers/responseHandler");
const bcrypt = require("bcrypt");
const { adminValidationSchema, updateAdminValidationSchema } = require("../validation/admin.joi");
const transporter = require("../config/nodemailer");
const totp = require("../config/otp");
const config = require("config")

const sendOtp = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return handleError(res, 400, "Email is required");
        }

        const existingAdmin = await Admin.findOne({ where: { email } });
        if (existingAdmin) {
            return handleError(res, 400, "This email is already registered");
        }

        const code = totp.generate(config.get("otp_secret"));

        await transporter.sendMail({
            from: `"Admin Panel" <${config.get("email_user")}>`,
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

const addAdmin = async (req, res) => {
    try {
        const { error, value } = adminValidationSchema.validate(req.body, { abortEarly: false });
        if (error) {
            return handleError(res, 400, error.details.map(d => d.message).join(", "));
        }

        const { name, email, password, role, status } = value;

        if (role == "creator") {
            return handleError(res, 400, "Could not create a creator")
        }

        const existingAdmin = await Admin.findOne({ where: { email } });
        if (existingAdmin) {
            return handleError(res, 400, `Email '${email}' already exists`);
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const admin = await Admin.create({
            name,
            email,
            password: hashedPassword,
            role,
            status
        });

        return handleSuccess(res, 201, "Admin successfully added", admin);
    } catch (err) {
        return handleError(res, 500, "Error adding admin", err.message);
    }
};

const getAllAdmins = async (req, res) => {
    try {
        const admins = await Admin.findAll({
            attributes: { exclude: ["password"] }
        });
        return handleSuccess(res, 200, "Admins retrieved successfully", admins);
    } catch (err) {
        return handleError(res, 500, "Error retrieving admins", err.message);
    }
};

const getAdminById = async (req, res) => {
    try {
        const { id } = req.params;
        const admin = await Admin.findByPk(id, {
            attributes: { exclude: ["password"] }
        });

        if (!admin) {
            return handleError(res, 404, "Admin not found");
        }

        return handleSuccess(res, 200, "Admin retrieved successfully", admin);
    } catch (err) {
        return handleError(res, 500, "Error retrieving admin", err.message);
    }
};

const updateAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const admin = await Admin.findByPk(id);

        if (!admin) {
            return handleError(res, 404, "Admin not found");
        }

        const { error, value } = updateAdminValidationSchema.validate(req.body, { abortEarly: false });
        if (error) {
            return handleError(res, 400, error.details.map(d => d.message).join(", "));
        }

        const { email, password } = value;

        if (email && email !== admin.email) {
            const isAdminEmailExists = await Admin.findOne({ where: { email } });
            if (isAdminEmailExists) {
                return handleError(res, 400, `This email: ${email} already exists`);
            }
        }

        if (password) {
            value.password = await bcrypt.hash(password, 10);
        }

        await admin.update(value);
        return handleSuccess(res, 200, "Admin updated successfully", admin);
    } catch (err) {
        return handleError(res, 500, "Error updating admin", err.message);
    }
};

const deleteAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const admin = await Admin.findByPk(id);

        if (!admin) {
            return handleError(res, 404, "Admin not found");
        }

        await admin.destroy();
        return handleSuccess(res, 200, "Admin deleted successfully", { deleted: admin.email });
    } catch (err) {
        return handleError(res, 500, "Error deleting admin", err.message);
    }
};

module.exports = {
    sendOtp,
    verifyOtp,
    addAdmin,
    getAllAdmins,
    getAdminById,
    updateAdmin,
    deleteAdmin
};
