import { timingSafeEqual } from "@/utils";
import { generateJwtToken } from "@/utils/jwt";

const API_JWT_CLIENT_ID = process.env.API_JWT_CLIENT_ID || "jwt-client-id";
const API_JWT_CLIENT_SECRET =
  process.env.API_JWT_CLIENT_SECRET || "jwt-client-secret";

export async function POST(req: Request) {
  const body = await req.formData();
  const grantType = body.get("grant_type");
  if (grantType !== "client_credentials") {
    return Response.json(
      { message: "Unsupported grant type" },
      { status: 400 }
    );
  }

  const clientId = body.get("client_id");
  const clientSecret = body.get("client_secret");
  if (!clientId || !clientSecret) {
    return Response.json(
      { message: "Missing client_id or client_secret" },
      { status: 400 }
    );
  }

  if (
    !timingSafeEqual(
      `${clientId}\n${clientSecret}`,
      `${API_JWT_CLIENT_ID}\n${API_JWT_CLIENT_SECRET}`
    )
  ) {
    return Response.json(
      { message: "Invalid client credentials" },
      { status: 401 }
    );
  }

  const parsedUrl = new URL(req.url);

  const jwt = await generateJwtToken(
    { sub: clientId.toString(), name: "JWT User" },
    parsedUrl.hostname,
    clientId.toString(),
    '10s'
  );

  return Response.json(
    { access_token: jwt, token_type: "Bearer", expires_in: 10 },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
