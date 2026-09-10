const { prisma } = require("../db");
const { isMultipart } = require("../middleware/mockBody");
const sse = require("./sse.service");

const MAX_LOG = 200;

function readBody(raw) {
  if (raw === undefined || raw === null || raw === "") return null;
  if (typeof raw !== "string") return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}

function fileMeta(file) {
  return {
    field: file.fieldname,
    name: file.originalname,
    type: file.mimetype,
    size: file.size,
  };
}

function normalizeFields(raw) {
  const fields = { ...(raw || {}) };
  for (const [key, value] of Object.entries(fields)) {
    fields[key] = readBody(value);
  }
  return fields;
}

function normalizeBody(req) {
  if (isMultipart(req)) {
    return {
      fields: normalizeFields(req.body),
      files: (req.files || []).map(fileMeta),
    };
  }
  return readBody(req.body);
}

async function trimLog(userId) {
  const extra = await prisma.requestLog.findMany({
    where: { userId },
    orderBy: { at: "desc" },
    skip: MAX_LOG,
    select: { id: true },
  });
  if (extra.length) {
    await prisma.requestLog.deleteMany({ where: { id: { in: extra.map((row) => row.id) } } });
  }
}

async function listForUser(userId) {
  return prisma.requestLog.findMany({
    where: { userId },
    orderBy: { at: "desc" },
    take: MAX_LOG,
  });
}

async function clearForUser(userId) {
  await prisma.requestLog.deleteMany({ where: { userId } });
  sse.broadcast(userId, "cleared", {});
}

async function createForUser(user, req) {
  const segments = req.params.path;
  const subPath = Array.isArray(segments) ? segments.join("/") : segments || "";

  const entry = await prisma.requestLog.create({
    data: {
      userId: user.id,
      method: req.method,
      path: `/${subPath}`,
      query: req.query || {},
      headers: req.headers,
      body: normalizeBody(req),
    },
  });

  sse.broadcast(user.id, "request", entry);
  await trimLog(user.id);
  return entry;
}

module.exports = {
  clearForUser,
  createForUser,
  listForUser,
  MAX_LOG,
};
