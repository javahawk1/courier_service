const router = require("express").Router()

const {
    sendOtp,
    verifyOtp,
    addUser,
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser
} = require("../controllers/user.controller")

const {
    login,
    logout,
    refresh
} = require("../controllers/user.auth")

router.post("/send-otp", sendOtp)
router.post("/verify-otp", verifyOtp)

router.post("/login", login)
router.post("/logout", logout)
router.post("/refresh", refresh)

router.post("/", addUser)
router.get("/", getAllUsers)
router.get("/:id", getUserById)
router.put("/:id", updateUser)
router.delete("/:id", deleteUser)

module.exports = router