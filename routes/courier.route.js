const router = require("express").Router()
const authMiddleware = require("../middlewares/authMiddleware")

const {
    addCourier,
    getAllCouriers,
    getCourierById,
    updateCourier,
    deleteCourier
} = require("../controllers/courier.controller")

const {
    login,
    logout,
    refresh
} = require("../controllers/courier.auth")

router.post("/login", login)
router.post("/logout", logout)
router.post("/refresh", refresh)

router.post("/", authMiddleware(["admin"]), addCourier)
router.get("/", authMiddleware(["admin"]), getAllCouriers)
router.get("/:id", authMiddleware(["admin"]), getCourierById)
router.put("/:id", authMiddleware(["admin"]), updateCourier)
router.delete("/:id", authMiddleware(["admin"]), deleteCourier)

module.exports = router