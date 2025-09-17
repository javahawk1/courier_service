const router = require("express").Router()
const authMiddleware = require("../middlewares/authMiddleware")

const {
    addBranch,
    getAllBranchs,
    getBranchById,
    updateBranch,
    deleteBranch
} = require("../controllers/branch.controller")

router.post("/", authMiddleware(["admin"]), addBranch)
router.get("/", authMiddleware(["admin"]), getAllBranchs)
router.get("/:id", authMiddleware(["admin"]), getBranchById)
router.put("/:id", authMiddleware(["admin"]), updateBranch)
router.delete("/:id", authMiddleware(["admin"]), deleteBranch)

module.exports = router