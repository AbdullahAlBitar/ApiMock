const authService = require("../services/auth.service");
const { clearSessionCookie, getSessionId, setSessionCookie } = require("../middleware/auth");

async function register(req, res, next) {
  try {
    const { user, session } = await authService.register(req.body?.username, req.body?.password);
    setSessionCookie(res, session);
    res.json({ ok: true, username: user.username });
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ ok: false, error: err.message });
    }
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { user, session } = await authService.login(req.body?.username, req.body?.password);
    setSessionCookie(res, session);
    res.json({ ok: true, username: user.username });
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ ok: false, error: err.message });
    }
    next(err);
  }
}

async function logout(req, res, next) {
  try {
    await authService.destroySession(getSessionId(req));
    clearSessionCookie(res);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

function me(req, res) {
  res.json({
    ok: true,
    username: req.user.username,
    mockToken: req.user.mockToken,
  });
}

async function rotateToken(req, res, next) {
  try {
    const user = await authService.rotateMockToken(req.user.id);
    res.json({ ok: true, mockToken: user.mockToken });
  } catch (err) {
    next(err);
  }
}

module.exports = { login, logout, me, register, rotateToken };
