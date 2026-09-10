const authService = require("../services/auth.service");

const COOKIE_NAME = "sid";

function setSessionCookie(res, session) {
  res.cookie(COOKIE_NAME, session.id, {
    httpOnly: true,
    sameSite: "lax",
    expires: session.expiresAt,
    path: "/",
  });
}

function clearSessionCookie(res) {
  res.clearCookie(COOKIE_NAME, { path: "/" });
}

function getSessionId(req) {
  return req.cookies?.[COOKIE_NAME];
}

async function getSessionUser(req) {
  return authService.getSessionUser(getSessionId(req));
}

async function requireUser(req, res, next) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return res.status(401).json({ ok: false, error: "not logged in" });
    }
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  COOKIE_NAME,
  clearSessionCookie,
  getSessionId,
  getSessionUser,
  requireUser,
  setSessionCookie,
};
