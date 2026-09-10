const crypto = require("crypto");
const { promisify } = require("util");
const { prisma } = require("../db");

const scrypt = promisify(crypto.scrypt);

const SESSION_DAYS = 7;
const KEY_LEN = 64;
const USERNAME_RE = /^[a-z0-9_-]{3,32}$/;

const RESERVED_USERNAMES = new Set([
  "api",
  "app",
  "events",
  "login",
  "register",
  "logout",
  "static",
  "favicon.ico",
]);

function normalizeUsername(value) {
  return String(value || "").trim().toLowerCase();
}

function isReservedPathSegment(value) {
  return RESERVED_USERNAMES.has(normalizeUsername(value));
}

function checkUsername(username) {
  if (!USERNAME_RE.test(username)) {
    return "Username must be 3-32 characters: letters, numbers, dash or underscore.";
  }
  if (RESERVED_USERNAMES.has(username)) {
    return "That username is reserved.";
  }
  return null;
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = await scrypt(password, salt, KEY_LEN);
  return `${salt}:${derived.toString("hex")}`;
}

async function verifyPassword(password, stored) {
  const [salt, hash] = String(stored).split(":");
  if (!salt || !hash) return false;
  const derived = await scrypt(password, salt, KEY_LEN);
  const expected = Buffer.from(hash, "hex");
  return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
}

function createMockToken() {
  return crypto.randomBytes(32).toString("hex");
}

function verifyMockToken(stored, provided) {
  if (!stored || !provided) return false;
  const expected = Buffer.from(String(stored), "utf8");
  const actual = Buffer.from(String(provided), "utf8");
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

function expiryDate() {
  return new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
}

async function createSession(userId) {
  return prisma.session.create({
    data: {
      id: crypto.randomBytes(32).toString("hex"),
      userId,
      expiresAt: expiryDate(),
    },
  });
}

async function getSessionUser(sessionId) {
  if (!sessionId) return null;

  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: { user: true },
  });
  if (!session) return null;

  if (session.expiresAt <= new Date()) {
    await prisma.session.delete({ where: { id: sessionId } }).catch(() => {});
    return null;
  }

  return session.user;
}

async function destroySession(sessionId) {
  if (!sessionId) return;
  await prisma.session.delete({ where: { id: sessionId } }).catch(() => {});
}

async function register(usernameRaw, password) {
  const username = normalizeUsername(usernameRaw);
  const problem = checkUsername(username);
  if (problem) {
    const err = new Error(problem);
    err.status = 400;
    throw err;
  }
  if (String(password || "").length < 6) {
    const err = new Error("Password must be at least 6 characters.");
    err.status = 400;
    throw err;
  }

  const taken = await prisma.user.findUnique({ where: { username } });
  if (taken) {
    const err = new Error("That username is already taken.");
    err.status = 409;
    throw err;
  }

  const user = await prisma.user.create({
    data: {
      username,
      passwordHash: await hashPassword(password),
      mockToken: createMockToken(),
    },
  });
  const session = await createSession(user.id);
  return { user, session };
}

async function login(usernameRaw, password) {
  const username = normalizeUsername(usernameRaw);
  const user = await prisma.user.findUnique({ where: { username } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    const err = new Error("Wrong username or password.");
    err.status = 401;
    throw err;
  }
  const session = await createSession(user.id);
  return { user, session };
}

async function findUserByUsername(usernameRaw) {
  const username = normalizeUsername(usernameRaw);
  return prisma.user.findUnique({ where: { username } });
}

async function findUserForMock(usernameRaw, token) {
  const user = await findUserByUsername(usernameRaw);
  if (!user || !verifyMockToken(user.mockToken, token)) return null;
  return user;
}

async function rotateMockToken(userId) {
  return prisma.user.update({
    where: { id: userId },
    data: { mockToken: createMockToken() },
  });
}

module.exports = {
  createMockToken,
  destroySession,
  findUserByUsername,
  findUserForMock,
  getSessionUser,
  isReservedPathSegment,
  login,
  normalizeUsername,
  register,
  rotateMockToken,
  verifyMockToken,
};
