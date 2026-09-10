const path = require("path");
const { getSessionUser } = require("../middleware/auth");

const PUBLIC_DIR = path.join(__dirname, "..", "..", "public");

async function loginPage(req, res, next) {
  try {
    const user = await getSessionUser(req);
    if (user) return res.redirect("/app");
    res.sendFile(path.join(PUBLIC_DIR, "index.html"));
  } catch (err) {
    next(err);
  }
}

async function appPage(req, res, next) {
  try {
    const user = await getSessionUser(req);
    if (!user) return res.redirect("/");
    res.sendFile(path.join(PUBLIC_DIR, "app.html"));
  } catch (err) {
    next(err);
  }
}

module.exports = { appPage, loginPage, PUBLIC_DIR };
