const router = require("express").Router()
const authMiddleware = require("../middlewares/authMiddleware")

const {
    addOrderItem,
    getAllOrderItems,
    getOrderItemById,
    updateOrderItem,
    deleteOrderItem
} = require("../controllers/order_item.controller")

router.post("/", authMiddleware(["admin", "users"]), addOrderItem)
router.get("/", authMiddleware(["admin", "user"]), getAllOrderItems)
router.get("/:id", authMiddleware(["admin", "user"]), getOrderItemById)
router.put("/:id", authMiddleware(["admin", "user"]), updateOrderItem)
router.delete("/:id", authMiddleware(["admin", "user"]), deleteOrderItem)

module.exports = router