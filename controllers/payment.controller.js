const { Payment, User, Order } = require("../models");
const { handleError, handleSuccess } = require("../helpers/responseHandler");
const { createPaymentValidationSchema } = require("../validation/payment.joi");

const addPayment = async (req, res) => {
    try {
        const { error, value } = createPaymentValidationSchema.validate(req.body);
        if (error) {
            return handleError(res, 400, error.details.map(d => d.message).join(", "));
        }

        const { order_id, user_id, amount } = value;

        const order = await Order.findByPk(order_id);
        if (!order) return handleError(res, 400, `Order with id: '${order_id}' not found`);

        const user = await User.findByPk(user_id);
        if (!user) return handleError(res, 400, `User with id: '${user_id}' not found`);

        if (amount > order.remaining_amount) {
            return handleError(res, 400, `Payment amount exceeds remaining amount (${order.remaining_amount})`);
        }

        await order.update({
            paid_amount: Number(order.paid_amount) + amount,
            remaining_amount: Number(order.remaining_amount) - amount,
        })

        if (order.remaining_amount == 0) {
            order.update({
                status
            })
        }

        const payment = await Payment.create(value);

        return handleSuccess(res, 201, "Payment successfully added", payment);
    } catch (err) {
        return handleError(res, 500, "Error adding payment", err.message);
    }
};

const getAllPayments = async (req, res) => {
    try {
        const payments = await Payment.findAll();
        return handleSuccess(res, 200, "Payments retrieved successfully", payments);
    } catch (err) {
        return handleError(res, 500, "Error retrieving payments", err.message);
    }
};

const getPaymentById = async (req, res) => {
    try {
        const { id } = req.params;
        const payment = await Payment.findByPk(id);

        if (!payment) {
            return handleError(res, 404, "Payment not found");
        }

        return handleSuccess(res, 200, "Payment retrieved successfully", payment);
    } catch (err) {
        return handleError(res, 500, "Error retrieving payment", err.message);
    }
};

module.exports = {
    addPayment,
    getAllPayments,
    getPaymentById,
};
