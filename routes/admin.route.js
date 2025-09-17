const router = require("express").Router()
const authMiddleware = require("../middlewares/authMiddleware")

const {
    addAdmin,
    getAllAdmins,
    getAdminById,
    updateAdmin,
    deleteAdmin,
    sendOtp,
    verifyOtp
} = require("../controllers/admin.controller")

const {
    login,
    logout,
    refresh
} = require("../controllers/admin.auth")

router.post("/send-otp", sendOtp);
router.post("/verify-otp", verifyOtp);

router.post("/login", login)
router.post("/logout", logout)
router.post("/refresh", refresh)

router.post("/", authMiddleware(["creator"]), addAdmin)
router.get("/", authMiddleware(["creator"]), getAllAdmins)
router.get("/:id", authMiddleware(["creator"]), getAdminById)
router.put("/:id", authMiddleware(["creator"]), updateAdmin)
router.delete("/:id", authMiddleware(["creator"]), deleteAdmin)

module.exports = router