const { Order, Service, User, Courier, OrderItem } = require("../models")
const { handleError, handleSuccess } = require("../helpers/responseHandler")
const { createOrderValidationSchema, updateOrderValidationSchema } = require("../validation/order.joi")

const addOrder = async (req, res) => {
    try {
        const { service_id, user_id, courier_id, pickup_location, delivery_location } = req.body

        const isServiceExists = await Service.findByPk(service_id)
        const isUserExists = await User.findByPk(user_id)
        const isCourierExists = await Courier.findByPk(courier_id)

        if (!isServiceExists) {
            return handleError(res, 400, `Service with id: '${service_id}' not found`)
        }

        if (!isUserExists) {
            return handleError(res, 400, `User with id: '${user_id}' not found`)
        }

        if (!isCourierExists) {
            return handleError(res, 400, `Courier with id: '${courier_id}' not found`)
        }

        const pickupLoc = pickup_location.split(",")

        const lat1 = pickupLoc[0].trim()
        const lon1 = pickupLoc[1].trim()

        const deliveryLoc = delivery_location.split(",")

        const lat2 = deliveryLoc[0].trim()
        const lon2 = deliveryLoc[1].trim()

        let deliveryLocInfoJson, pickupAddInfoJson, deliveryAddInfoJson;

        try {
            const deliveryLocInfo = await fetch(`http://router.project-osrm.org/route/v1/driving/${lon1},${lat1};${lon2},${lat2}?overview=false`);
            if (!deliveryLocInfo.ok) throw new Error(`OSRM API error: ${deliveryLocInfo.status}`);
            deliveryLocInfoJson = await deliveryLocInfo.json();
        } catch (err) {
            console.error("OSRM fetch error:", err.message);
            return handleError(res, 500, "Error fetching delivery route", err.message);
        }

        try {
            const pickupAddInfo = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat1}&lon=${lon1}&format=jsonv2`);
            if (!pickupAddInfo.ok) throw new Error(`Nominatim API error: ${pickupAddInfo.status}`);
            pickupAddInfoJson = await pickupAddInfo.json();
        } catch (err) {
            console.error("Pickup address fetch error:", err.message);
            return handleError(res, 500, "Error fetching pickup address", err.message);
        }

        try {
            const deliveryAddInfo = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat2}&lon=${lon2}&format=jsonv2`);
            if (!deliveryAddInfo.ok) throw new Error(`Nominatim API error: ${deliveryAddInfo.status}`);
            deliveryAddInfoJson = await deliveryAddInfo.json();
        } catch (err) {
            console.error("Delivery address fetch error:", err.message);
            return handleError(res, 500, "Error fetching delivery address", err.message);
        }

        if (!deliveryLocInfoJson.routes || deliveryLocInfoJson.routes.length === 0) {
            return handleError(res, 500, "No route found for the given coordinates");
        }

        console.log(deliveryLocInfoJson, deliveryAddInfoJson)

        const service = await Service.findByPk(service_id);

        let multiplier = 1;
        switch (service.name) {
            case "express":
                multiplier = 1.5;
                break;
            case "night_delivery":
                multiplier = 2;
                break;
            case "standard":
            default:
                multiplier = 1;
                break;
        }

        const distance = deliveryLocInfoJson.routes[0].distance / 1000;
        const distanceRounded = Math.round(distance * 100) / 100;

        const distance_price = Number(service.base_price) + distanceRounded * Number(service.price_per_km) * multiplier;

        const delivery_time = Math.round(deliveryLocInfoJson.routes[0].duration);

        function formatDuration(seconds) {
            const h = Math.floor(seconds / 3600);
            const m = Math.floor((seconds % 3600) / 60);
            const s = seconds % 60;
            return `${h > 0 ? h + "h " : ""}${m > 0 ? m + "m " : ""}${s}s`;
        }

        const orderData = {
            "service_id": service_id,
            "user_id": user_id,
            "courier_id": courier_id,
            "pickup_address": pickupAddInfoJson.display_name,
            "pickup_location": pickup_location,
            "delivery_address": deliveryAddInfoJson.display_name,
            "delivery_location": delivery_location,
            "delivery_time_sec": delivery_time,
            "delivery_time_text": formatDuration(delivery_time),
            "distance_km": distanceRounded,
            "distance_price": distance_price,
            "price": 0,
            "paid_amount": 0,
            "remaining_amount": 0,
            "status": "pending",
            "delivered_at": null
        }

        const { error, value } = createOrderValidationSchema.validate(orderData)

        if (error) {
            return handleError(res, 400, error.details.map(d => d.message).join(", "))
        }

        const order = await Order.create(value)

        return handleSuccess(res, 201, "Order successfully added", order)
    } catch (err) {
        return handleError(res, 500, "Error adding order", err.message)
    }
}

const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.findAll()
        return handleSuccess(res, 200, "Orders retrieved successfully", orders)
    } catch (err) {
        return handleError(res, 500, "Error retrieving orders", err.message)
    }
}

const getOrderById = async (req, res) => {
    try {
        const { id } = req.params
        const order = await Order.findByPk(id)

        if (!order) {
            return handleError(res, 404, "Order not found")
        }

        return handleSuccess(res, 200, "Order retrieved successfully", order)
    } catch (err) {
        return handleError(res, 500, "Error retrieving order", err.message)
    }
}

const updateOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const order = await Order.findByPk(id);
        if (!order) return handleError(res, 404, "Order not found");

        const { error, value } = updateOrderValidationSchema.validate(req.body, { abortEarly: false });
        if (error) return handleError(res, 400, error.details.map(d => d.message).join(", "));

        let service = order.service_id;
        if (value.service_id) {
            const s = await Service.findByPk(value.service_id);
            if (!s) return handleError(res, 400, `Service with id: '${value.service_id}' not found`);
            service = s;
        } else {
            service = await Service.findByPk(order.service_id);
        }

        let newDistancePrice = order.distance_price;

        if (value.pickup_location || value.delivery_location || value.service_id) {
            const pickup = value.pickup_location || order.pickup_location;
            const delivery = value.delivery_location || order.delivery_location;

            const [lat1, lon1] = pickup.split(",").map(v => v.trim());
            const [lat2, lon2] = delivery.split(",").map(v => v.trim());

            const deliveryLocInfo = await fetch(`http://router.project-osrm.org/route/v1/driving/${lon1},${lat1};${lon2},${lat2}?overview=false`);
            if (!deliveryLocInfo.ok) throw new Error(`OSRM API error: ${deliveryLocInfo.status}`);
            const deliveryLocInfoJson = await deliveryLocInfo.json();

            const distance = deliveryLocInfoJson.routes[0].distance / 1000;
            const distanceRounded = Math.round(distance * 100) / 100;
            const multiplier = service.name === "express" ? 1.5 : service.name === "night_delivery" ? 2 : 1;
            newDistancePrice = distanceRounded * Number(service.price_per_km) * multiplier;

            value.distance_km = distanceRounded;
            value.delivery_time_sec = Math.round(deliveryLocInfoJson.routes[0].duration);
            value.delivery_time_text = `${Math.floor(value.delivery_time_sec/3600) > 0 ? Math.floor(value.delivery_time_sec/3600) + 'h ' : ''}${Math.floor((value.delivery_time_sec % 3600)/60)}m ${value.delivery_time_sec % 60}s`;
            value.distance_price = newDistancePrice;
        }

        const priceWithoutOldDistance = order.price - order.distance_price;
        const newPrice = priceWithoutOldDistance + newDistancePrice;

        value.price = newPrice;
        value.remaining_amount = newPrice - (order.paid_amount || 0);

        await order.update(value);
        return handleSuccess(res, 200, "Order updated successfully", order);

    } catch (err) {
        return handleError(res, 500, "Error updating order", err.message);
    }
};



const deleteOrder = async (req, res) => {
    try {
        const { id } = req.params
        const order = await Order.findByPk(id)

        if (!order) {
            return handleError(res, 404, "Order not found")
        }

        await order.destroy()
        return handleSuccess(res, 200, "Order deleted successfully", { deleted: order.id })
    } catch (err) {
        return handleError(res, 500, "Error deleting order", err.message)
    }
}

module.exports = {
    addOrder,
    getAllOrders,
    getOrderById,
    updateOrder,
    deleteOrder
}
