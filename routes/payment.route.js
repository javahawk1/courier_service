const router = require("express").Router()
const authMiddleware = require("../middlewares/authMiddleware")

const {
    addPayment,
    getAllPayments,
    getPaymentById,
} = require("../controllers/payment.controller")

router.post("/", authMiddleware(["user"]), addPayment)
router.get("/", authMiddleware(["user"]), getAllPayments)
router.get("/:id", authMiddleware(["user"]), getPaymentById)

module.exports = router