import { timingSafeEqual } from "@/utils";
import { verifyJwtToken } from "@/utils/jwt";

export async function GET(req: Request) {
  const authorization = req.headers.get("authorization");
  if (!authorization || !authorization.startsWith("Bearer ")) {
    return Response.json(
      { message: "Authentication required" },
      { status: 401 }
    );
  }

  const accessToken = authorization.split(" ")[1];

  if (!accessToken) {
    return Response.json(
      { message: "Authentication required" },
      { status: 401 }
    );
  }

  console.log(`Received Access Token: ${accessToken}`);

  const parsedUrl = new URL(req.url);
  const issuer = parsedUrl.hostname;

  let payload;
  try {
    payload = await verifyJwtToken(accessToken, issuer);
  } catch (error) {
    console.error("Error:", error);
    return Response.json(
      { message: "Unauthorized: Invalid JWT" },
      { status: 401 }
    );
  }

  return Response.json(
    { message: `Hello ${payload["name"]} (${payload["sub"]}) from Next.js!` },
    { status: 200 }
  );
}
