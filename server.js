require("dotenv").config();

const path = require("path");
const express = require("express");
const cookieParser = require("cookie-parser");

const pagesController = require("./src/controllers/pages.controller");
const authRoutes = require("./src/routes/auth.routes");
const inspectorRoutes = require("./src/routes/inspector.routes");
const mockRoutes = require("./src/routes/mock.routes");

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");

const app = express();
app.set("trust proxy", true);
app.set("query parser", "extended");
app.disable("x-powered-by");

// Mock calls come from anywhere, so keep CORS wide open.
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", req.headers.origin || "*");
  res.setHeader("Access-Control-Allow-Methods", "*");
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader(
    "Access-Control-Allow-Headers",
    req.headers["access-control-request-headers"] || "*"
  );
  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }
  next();
});

app.use(cookieParser());
app.use(
  "/static",
  express.static(PUBLIC_DIR, { index: false, fallthrough: false, maxAge: "1h" })
);

app.get("/", pagesController.loginPage);
app.get("/app", pagesController.appPage);

app.use("/api", express.json({ limit: "1mb" }), authRoutes);
app.use(inspectorRoutes);

// Last: anything else is a mock call for /:username/:token.
app.use(mockRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({
    ok: false,
    error: status < 500 ? err.message || "bad request" : "server error",
  });
});

app.listen(PORT, () => {
  console.log(`Inspector: http://localhost:${PORT}/`);
  console.log(`Mock URL:  http://localhost:${PORT}/<username>/<secret-token>/any-path`);
});
