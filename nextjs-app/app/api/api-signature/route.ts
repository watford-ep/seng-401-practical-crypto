import { calculateRequestSignature, timingSafeEqual } from "@/utils";

const API_KEY_ID = process.env.API_KEY_ID || "key-id";
const API_KEY_SECRET = process.env.API_KEY_SECRET || "key-secret";

// TODO: const usedNonceSet = new Set<string>();

export async function GET(req: Request) {
  const apiKeyId = req.headers.get("x-api-key-id");
  const apiKeySignature = req.headers.get("x-api-key-signature");
  const nonce = req.headers.get("x-api-key-nonce");

  if (!apiKeyId || !apiKeySignature) {
    return Response.json(
      { message: "Authentication required" },
      { status: 401 }
    );
  }

  // NOTE: Do not check the nonce BEFORE calculating the signature to avoid timing attacks

  const requestSignature = calculateRequestSignature(
    req.method,
    req.url || "/",
    "", // Assuming empty body for simplicity
    nonce || "",
    API_KEY_ID,
    API_KEY_SECRET
  );

  if (
    !timingSafeEqual(
      requestSignature,
      apiKeySignature
    ) /* TODO: && !usedNonceSet.has(nonce) */
  ) {
    return Response.json(
      { message: "Unauthorized: Invalid API Key or Signature" },
      { status: 401 }
    );
  }

  // TODO: usedNonceSet.add(nonce);

  return Response.json(
    { message: `Hello ${apiKeyId} from Next.js!` },
    { status: 200 }
  );
}
