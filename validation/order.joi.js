const Joi = require("joi");

const createOrderValidationSchema = Joi.object({
    service_id: Joi.number().integer().required().messages({
        "any.required": "Service ID is required",
        "number.base": "Service ID must be a number",
        "number.integer": "Service ID must be an integer"
    }),
    user_id: Joi.number().integer().required().messages({
        "any.required": "User ID is required",
        "number.base": "User ID must be a number",
        "number.integer": "User ID must be an integer"
    }),
    courier_id: Joi.number().integer().allow(null).messages({
        "number.base": "Courier ID must be a number",
        "number.integer": "Courier ID must be an integer"
    }),
    pickup_address: Joi.string().max(255).required().messages({
        "any.required": "Pickup address is required",
        "string.max": "Pickup address must be at most 255 characters"
    }),
    pickup_location: Joi.string().max(50).allow(null, "").messages({
        "string.max": "Pickup location must be at most 50 characters"
    }),
    delivery_address: Joi.string().max(255).required().messages({
        "any.required": "Delivery address is required",
        "string.max": "Delivery address must be at most 255 characters"
    }),
    delivery_location: Joi.string().max(50).allow(null, "").messages({
        "string.max": "Delivery location must be at most 50 characters"
    }),
    price: Joi.number().precision(2).min(0).required().messages({
        "any.required": "Price is required",
        "number.base": "Price must be a number",
        "number.min": "Price must be at least 0"
    }),
    paid_amount: Joi.number().precision(2).min(0).allow(null).messages({
        "number.base": "Paid amount must be a number",
        "number.min": "Paid amount must be at least 0"
    }),
    remaining_amount: Joi.number().precision(2).min(0).allow(null).messages({
        "number.base": "Remaining amount must be a number",
        "number.min": "Remaining amount must be at least 0"
    }),
    distance_km: Joi.number().precision(2).min(0).required().messages({
        "any.required": "Distance is required",
        "number.base": "Distance must be a number",
        "number.min": "Distance must be at least 0"
    }),
    status: Joi.string().valid("pending", "in_progress", "delivered", "cancelled").default("pending").messages({
        "any.only": "Status must be one of 'pending', 'in_progress', 'delivered', 'cancelled'"
    }),
    delivered_at: Joi.date().allow(null).messages({
        "date.base": "Delivered at must be a valid date"
    }),
    delivery_time_sec: Joi.number().integer().min(0).required().messages({
        "any.required": "Delivery time is required",
        "number.base": "Delivery time must be a number",
        "number.integer": "Delivery time must be an integer",
        "number.min": "Delivery time must be at least 0"
    }),
    delivery_time_text: Joi.string().max(20).required().messages({
        "any.required": "Delivery time (text) is required",
        "string.base": "Delivery time (text) must be a string",
        "string.max": "Delivery time (text) must be at most 20 characters"
    }),
    distance_price: Joi.number().precision(2).min(0).optional().messages({
        "number.base": "Delivery fee must be a number",
        "number.min": "Delivery fee must be at least 0"
    }),
});

const updateOrderValidationSchema = Joi.object({
    service_id: Joi.number().integer().messages({
        "number.base": "Service ID must be a number",
        "number.integer": "Service ID must be an integer"
    }),
    user_id: Joi.number().integer().messages({
        "number.base": "User ID must be a number",
        "number.integer": "User ID must be an integer"
    }),
    courier_id: Joi.number().integer().allow(null).messages({
        "number.base": "Courier ID must be a number",
        "number.integer": "Courier ID must be an integer"
    }),
    pickup_address: Joi.string().max(255).messages({
        "string.max": "Pickup address must be at most 255 characters"
    }),
    pickup_location: Joi.string().max(50).allow(null, "").messages({
        "string.max": "Pickup location must be at most 50 characters"
    }),
    delivery_address: Joi.string().max(255).messages({
        "string.max": "Delivery address must be at most 255 characters"
    }),
    delivery_location: Joi.string().max(50).allow(null, "").messages({
        "string.max": "Delivery location must be at most 50 characters"
    }),
    price: Joi.number().precision(2).min(0).messages({
        "number.base": "Price must be a number",
        "number.min": "Price must be at least 0"
    }),
    paid_amount: Joi.number().precision(2).min(0).allow(null).messages({
        "number.base": "Paid amount must be a number",
        "number.min": "Paid amount must be at least 0"
    }),
    remaining_amount: Joi.number().precision(2).min(0).allow(null).messages({
        "number.base": "Remaining amount must be a number",
        "number.min": "Remaining amount must be at least 0"
    }),
    distance_km: Joi.number().precision(2).min(0).messages({
        "number.base": "Distance must be a number",
        "number.min": "Distance must be at least 0"
    }),
    status: Joi.string().valid("pending", "in_progress", "delivered", "cancelled").messages({
        "any.only": "Status must be one of 'pending', 'in_progress', 'delivered', 'cancelled'"
    }),
    delivered_at: Joi.date().allow(null).messages({
        "date.base": "Delivered at must be a valid date"
    }),
    delivery_time_sec: Joi.number().integer().min(0).messages({
        "number.base": "Delivery time must be a number",
        "number.integer": "Delivery time must be an integer",
        "number.min": "Delivery time must be at least 0"
    }),
    delivery_time_text: Joi.string().max(20).messages({
        "string.base": "Delivery time (text) must be a string",
        "string.max": "Delivery time (text) must be at most 20 characters"
    }),
    distance_price: Joi.number().precision(2).min(0).optional().messages({
        "number.base": "Delivery fee must be a number",
        "number.min": "Delivery fee must be at least 0"
    }),
}).min(1);

module.exports = { createOrderValidationSchema, updateOrderValidationSchema };
