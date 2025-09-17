const router = require("express").Router()
const authMiddleware = require("../middlewares/authMiddleware")

const {
    addOrder,
    getAllOrders,
    getOrderById,
    updateOrder,
    deleteOrder
} = require("../controllers/order.controller")

router.post("/", authMiddleware(["admin", "user"]), addOrder)
router.get("/", authMiddleware(["admin", "user"]), getAllOrders)
router.get("/:id", authMiddleware(["admin", "user"]), getOrderById)
router.put("/:id", authMiddleware(["admin", "user"]), updateOrder)
router.delete("/:id", authMiddleware(["admin", "user"]), deleteOrder)

module.exports = router