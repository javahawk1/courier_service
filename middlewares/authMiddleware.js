// middlewares/authMiddleware.js
const jwt = require("jsonwebtoken");
const { handleError } = require("../helpers/responseHandler");
const config = require("config")

const authMiddleware = (roles = []) => {
    return (req, res, next) => {
        try {
            const token = req.headers["authorization"]?.split(" ")[1];
            if (!token) {
                return handleError(res, 401, "Access denied. No token provided");
            }

            const decoded = jwt.verify(token, config.get("access_key"));
            req.user = decoded;

            if (roles.length > 0 && !roles.includes(req.user.role)) {
                return handleError(res, 403, "Forbidden: You don't have permission");
            }

            next();
        } catch (err) {
            return handleError(res, 401, "Invalid token", err.message);
        }
    };
};

module.exports = authMiddleware;
