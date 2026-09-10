const express = require("express");
const multer = require("multer");

const MAX_BODY = 2 * 1024 * 1024;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_BODY,
    files: 20,
    fieldSize: MAX_BODY,
  },
});

const textParser = express.text({ type: "*/*", limit: MAX_BODY });

function isMultipart(req) {
  return String(req.headers["content-type"] || "").includes("multipart/form-data");
}

function mockBodyParser(req, res, next) {
  if (isMultipart(req)) {
    return upload.any()(req, res, (err) => {
      if (!err) return next();
      if (err.code === "LIMIT_FILE_SIZE") {
        err.status = 413;
        err.message = "File too large (max 2MB).";
      } else {
        err.status = 400;
      }
      next(err);
    });
  }
  return textParser(req, res, next);
}

module.exports = { isMultipart, mockBodyParser };
