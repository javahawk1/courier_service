const { OrderItem, Order, Service } = require("../models");
const { handleError, handleSuccess } = require("../helpers/responseHandler");
const { createOrderItemValidationSchema, updateOrderItemValidationSchema } = require("../validation/order_item.joi");

const addOrderItem = async (req, res) => {
    try {
        const { error, value } = createOrderItemValidationSchema.validate(req.body, { abortEarly: false });
        if (error) {
            return handleError(res, 400, error.details.map(d => d.message).join(", "));
        }

        const { order_id, quantity, price } = value;

        const order = await Order.findByPk(order_id);
        if (!order) {
            return handleError(res, 400, `Order with id: '${order_id}' not found`);
        }

        const distancePrice = parseFloat(order.distance_price) || 0;

        const orderItems = await OrderItem.findAll({ where: { order_id } });
        const itemsTotalPrice = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const newItemPrice = price * quantity;

        const newTotalPrice = distancePrice + itemsTotalPrice + newItemPrice;

        await order.update({
            price: newTotalPrice,
            remaining_amount: newTotalPrice - (order.paid_amount || 0)
        });

        const orderItem = await OrderItem.create(value);

        return handleSuccess(res, 201, "Order item successfully added and order total updated", orderItem);
    } catch (err) {
        return handleError(res, 500, "Error adding order item", err.message);
    }
};


const getAllOrderItems = async (req, res) => {
    try {
        const orderItems = await OrderItem.findAll();
        return handleSuccess(res, 200, "Order items retrieved successfully", orderItems);
    } catch (err) {
        return handleError(res, 500, "Error retrieving order items", err.message);
    }
};

const getOrderItemById = async (req, res) => {
    try {
        const { id } = req.params;
        const orderItem = await OrderItem.findByPk(id);

        if (!orderItem) {
            return handleError(res, 404, "Order item not found");
        }

        return handleSuccess(res, 200, "Order item retrieved successfully", orderItem);
    } catch (err) {
        return handleError(res, 500, "Error retrieving order item", err.message);
    }
};

const updateOrderItem = async (req, res) => {
    try {
        const { id } = req.params;
        const orderItem = await OrderItem.findByPk(id);

        if (!orderItem) {
            return handleError(res, 404, "Order item not found");
        }

        const { error, value } = updateOrderItemValidationSchema.validate(req.body, { abortEarly: false });
        if (error) {
            return handleError(res, 400, error.details.map(d => d.message).join(", "));
        }

        const order = await Order.findByPk(orderItem.order_id);
        if (!order) {
            return handleError(res, 400, `Order with id: '${orderItem.order_id}' not found`);
        }

        await orderItem.update(value);

        const orderItems = await OrderItem.findAll({ where: { order_id: order.id } });
        const itemsTotalPrice = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        const totalPrice = parseFloat(order.distance_price) + itemsTotalPrice;
        const remainingAmount = totalPrice - (order.paid_amount || 0);

        await order.update({
            price: totalPrice,
            remaining_amount: remainingAmount >= 0 ? remainingAmount : 0
        });

        return handleSuccess(res, 200, "Order item updated and order total recalculated", orderItem);
    } catch (err) {
        return handleError(res, 500, "Error updating order item", err.message);
    }
};

const { Op } = require("sequelize")

const deleteOrderItem = async (req, res) => {
    try {
        const { id } = req.params;
        const orderItem = await OrderItem.findByPk(id);

        if (!orderItem) {
            return handleError(res, 404, "Order item not found");
        }

        const order = await Order.findByPk(orderItem.order_id);
        if (!order) {
            return handleError(res, 400, `Order with id: '${orderItem.order_id}' not found`);
        }

        const itemTotalPrice = orderItem.price * orderItem.quantity;
        const orderItems = await OrderItem.findAll({ 
            where: { 
                order_id: order.id, 
                id: { [Op.ne]: id } 
            } 
        });

        const itemsTotalPrice = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        const distancePrice = orderItems.length > 0 ? parseFloat(order.distance_price) : 0;

        const newTotalPrice = itemsTotalPrice + distancePrice;
        const newRemainingAmount = newTotalPrice - (order.paid_amount || 0);

        await order.update({
            price: newTotalPrice,
            remaining_amount: newRemainingAmount >= 0 ? newRemainingAmount : 0
        });

        await orderItem.destroy();

        return handleSuccess(res, 200, "Order item deleted successfully", { deleted: orderItem.id });
    } catch (err) {
        return handleError(res, 500, "Error deleting order item", err.message);
    }
};




module.exports = {
    addOrderItem,
    getAllOrderItems,
    getOrderItemById,
    updateOrderItem,
    deleteOrderItem
};
