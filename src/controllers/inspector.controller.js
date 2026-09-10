const requestLogService = require("../services/requestLog.service");
const sse = require("../services/sse.service");

async function listRequests(req, res, next) {
  try {
    const rows = await requestLogService.listForUser(req.user.id);
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function clearRequests(req, res, next) {
  try {
    await requestLogService.clearForUser(req.user.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

function events(req, res) {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  sse.send(res, "hello", {});
  sse.addClient(req.user.id, res);
  req.on("close", () => sse.removeClient(req.user.id, res));
}

module.exports = { clearRequests, events, listRequests };
