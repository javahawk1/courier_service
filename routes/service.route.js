const router = require("express").Router()
const authMiddleware = require("../middlewares/authMiddleware")

const {
    addService,
    getAllServices,
    getServiceById,
    updateService,
    deleteService
} = require("../controllers/service.controller")

router.post("/", authMiddleware(["admin"]), addService)
router.get("/", authMiddleware(["admin"]), getAllServices)
router.get("/:id", authMiddleware(["admin"]), getServiceById)
router.put("/:id", authMiddleware(["admin"]), updateService)
router.delete("/:id", authMiddleware(["admin"]), deleteService)

module.exports = router