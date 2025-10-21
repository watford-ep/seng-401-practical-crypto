const crypto = require("node:crypto");
const jose = require("jose");

/**
 * Performs a timing-safe comparison of two strings
 * @param {string} a - First string to compare
 * @param {string} b - Second string to compare
 * @returns {boolean} - True if strings are equal, false otherwise
 */
function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") {
    return false;
  }

  const bufferA = Buffer.from(a, "utf8");
  const bufferB = Buffer.from(b, "utf8");

  // Ensure both buffers are the same length to prevent timing attacks
  if (bufferA.length !== bufferB.length) {
    return false;
  }

  return crypto.timingSafeEqual(bufferA, bufferB);
}

/**
 * Calculates an HMAC-SHA256 signature for an HTTP request
 * @param {string} method - HTTP method (GET, POST, etc.)
 * @param {string} path - Request path and query string
 * @param {string} body - Request body
 * @param {string} nonce - Nonce header value
 * @param {string} keyId - API key ID
 * @param {string} secretKey - Secret key for HMAC
 * @returns {string} - Base64 encoded HMAC-SHA256 signature
 */
function calculateRequestSignature(
  method,
  path,
  body,
  nonce,
  keyId,
  secretKey
) {
  const message = `${method}\n${path}\n${body}\n${nonce}\n${keyId}`;
  const hmac = crypto.createHmac("sha256", secretKey);
  hmac.update(message, "utf8");
  return hmac.digest("base64");
}

/**
 * Generates a random nonce (number used once) for request signing
 * @param {Number} length The length of the nonce.
 * @returns {string} The generated nonce.
 */
function randomNonce(length = 16) {
  return crypto.randomBytes(length).toString("hex");
}

/**
 * Hashes a password using PBKDF2.
 * @param {String} password The password to hash.
 * @param {String} salt The salt to use.
 * @param {Number} iterations The number of iterations.
 * @param {Number} keylen The length of the derived key.
 * @param {String} digest The hash algorithm to use.
 * @returns {String} The derived key.
 */
function pbkdf2Hash(
  password,
  salt,
  iterations = 100000,
  keylen = 32,
  digest = "sha256"
) {
  return crypto
    .pbkdf2Sync(password, salt, iterations, keylen, digest)
    .toString("hex");
}

async function generateJwtToken(
  payload,
  secret,
  issuer = "localhost",
  audience = "localhost",
  expiresIn = "1h"
) {
  const encodedSecret = new TextEncoder().encode(secret);
  const jwt = await new jose.SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime(expiresIn)
    .setIssuer(issuer)
    .setAudience(audience)
    .sign(encodedSecret);
  return jwt;
}

async function verifyJwtToken(token, secret, issuer = "localhost") {
  const encodedSecret = new TextEncoder().encode(secret);
  const { payload } = await jose.jwtVerify(token, encodedSecret, {
    issuer,
  });
  return payload;
}

module.exports = {
  timingSafeEqual,
  calculateRequestSignature,
  randomNonce,
  pbkdf2Hash,
  generateJwtToken,
  verifyJwtToken,
};
