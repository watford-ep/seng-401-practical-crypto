import { timingSafeEqual } from "@/utils";

const API_KEY_SECRET = process.env.API_KEY_SECRET || "key-secret";

export async function GET(req: Request) {
  const apiKeySecret = req.headers.get("x-api-key-secret");

  if (!apiKeySecret) {
    return Response.json(
      { message: "Authentication required" },
      { status: 401 }
    );
  }

  console.log(`Received API Key: ${apiKeySecret}`);

  if (!timingSafeEqual(apiKeySecret || "", API_KEY_SECRET)) {
    return Response.json({ message: "Invalid API Key" }, { status: 401 });
  }

  return Response.json(
    { message: `Hello api-key-user from Next.js!` },
    { status: 200 }
  );
}
