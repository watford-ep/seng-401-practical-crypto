import * as crypto from "crypto";

/**
 * Performs a timing-safe comparison of two strings
 * @param {string} a - First string to compare
 * @param {string} b - Second string to compare
 * @returns {boolean} - True if strings are equal, false otherwise
 */
export function timingSafeEqual(a: string, b: string): boolean {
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
export function calculateRequestSignature(
  method: string,
  path: string,
  body: string | undefined | null,
  nonce: string | undefined | null,
  keyId: string,
  secretKey: string
): string {
  const message = `${method}\n${path}\n${body}\n${nonce}\n${keyId}`;
  // DEBUG: console.debug("Message for signature:", message);

  const hmac = crypto.createHmac("sha256", secretKey);
  hmac.update(message, "utf8");
  return hmac.digest("base64");
}

/**
 * Generates a random nonce (number used once) for request signing
 * @param {Number} length The length of the nonce.
 * @returns {string} The generated nonce.
 */
export function randomNonce(length: number = 16): string {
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
export function pbkdf2Hash(
  password: string,
  salt: string,
  iterations: number = 100000,
  keylen: number = 32,
  digest: string = "sha256"
): string {
  return crypto
    .pbkdf2Sync(password, salt, iterations, keylen, digest)
    .toString("hex");
}
