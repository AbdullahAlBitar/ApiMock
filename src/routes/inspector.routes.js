const express = require("express");
const inspectorController = require("../controllers/inspector.controller");
const { requireUser } = require("../middleware/auth");

const router = express.Router();

router.get("/api/requests", requireUser, inspectorController.listRequests);
router.delete("/api/requests", requireUser, inspectorController.clearRequests);
router.get("/events", requireUser, inspectorController.events);

module.exports = router;
