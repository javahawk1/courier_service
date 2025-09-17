const logger = require("../services/logger.service");

const handleError = (res, statusCode, message, error = null) => {
    if (error) {
        logger.error("Xato yuz berdi:", {
            message: message,
            error: error.message,
            stack: error.stack,
            statusCode: statusCode
        })
    } else {
        logger.error("Xato yuz berdi:", {
            message: message,
            statusCode: statusCode
        })
    }
    return res.status(statusCode).json({
        message,
        ...(error ? { error } : {})
    });
};

const handleSuccess = (res, statusCode, message, data = null) => {
    logger.info('Muvaffaqiyatli response:', {
        message: message,
        statusCode: statusCode
    });

    return res.status(statusCode).json({
        message,
        ...(data ? { data } : {})
    });
};

module.exports = { handleError, handleSuccess };
