const express = require("express");
const mockController = require("../controllers/mock.controller");
const { mockBodyParser } = require("../middleware/mockBody");

const router = express.Router();

router.use(mockBodyParser);
router.all("/:username/:token{/*path}", mockController.handleMock);

module.exports = router;
