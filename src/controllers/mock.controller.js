const authService = require("../services/auth.service");
const requestLogService = require("../services/requestLog.service");

async function handleMock(req, res, next) {
  try {
    if (authService.isReservedPathSegment(req.params.username)) {
      return res.status(404).json({ ok: false, error: "not found" });
    }

    const user = await authService.findUserForMock(req.params.username, req.params.token);
    if (!user) {
      return res.status(404).json({ ok: false, error: "not found" });
    }

    await requestLogService.createForUser(user, req);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

module.exports = { handleMock };
