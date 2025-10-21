import * as jose from "jose";

export const API_JWT_SECRET = process.env.API_JWT_SECRET || "jwt-secret";
const ENCODED_API_JWT_SECRET = new TextEncoder().encode(API_JWT_SECRET);

export async function generateJwtToken(
  payload: jose.JWTPayload,
  issuer: string = "localhost",
  audience: string = "localhost",
  expiresIn: string | number = "1h"
): Promise<string> {
  const jwt = await new jose.SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime(expiresIn)
    .setIssuer(issuer)
    .setAudience(audience)
    .sign(ENCODED_API_JWT_SECRET);
  return jwt;
}

export async function verifyJwtToken(
  token: string,
  issuer: string = "localhost",
): Promise<jose.JWTPayload> {
  const { payload } = await jose.jwtVerify(token, ENCODED_API_JWT_SECRET, {
    issuer,
  });
  return payload;
}
