const express = require("express");
const authController = require("../controllers/auth.controller");
const { requireUser } = require("../middleware/auth");

const router = express.Router();

router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/logout", authController.logout);
router.get("/me", requireUser, authController.me);
router.post("/token/rotate", requireUser, authController.rotateToken);

module.exports = router;
