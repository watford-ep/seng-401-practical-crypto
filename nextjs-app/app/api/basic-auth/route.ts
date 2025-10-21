import { pbkdf2Hash, randomNonce, timingSafeEqual } from "@/utils";

const API_USERNAME = process.env.API_USERNAME || "user";
const API_PASSWORD_SALT = process.env.API_PASSWORD_SALT || randomNonce(32);
const API_HASHED_PASSWORD = pbkdf2Hash(
  process.env.API_PASSWORD || "password",
  API_PASSWORD_SALT
);

export async function GET(req: Request) {
  // Don't pop up the Basic Auth dialog for XHR/fetch requests
  const isXhr =
    req.headers.get("x-requested-with") === "XMLHttpRequest" ||
    req.headers.get("accept")?.includes("application/json");

  const authHeader = req.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Basic ")) {
    return Response.json(
      {
        message: "Authentication required",
      },
      {
        status: 401,
        headers: isXhr
          ? {}
          : {
              "WWW-Authenticate": 'Basic realm="Secure Area"',
            },
      }
    );
  }

  const base64Credentials = authHeader.split(" ")[1];
  const credentials = Buffer.from(base64Credentials, "base64").toString(
    "ascii"
  );
  const [username, password] = credentials.split(":");

  console.log(`Attempted login with username: ${username}`);

  const hashedPassword = pbkdf2Hash(password, API_PASSWORD_SALT);

  if (
    !timingSafeEqual(
      username + "\n" + hashedPassword,
      API_USERNAME + "\n" + API_HASHED_PASSWORD
    )
  ) {
    return Response.json(
      {
        message: "Invalid credentials",
      },
      {
        status: 401,
        headers: isXhr
          ? {}
          : {
              "WWW-Authenticate": 'Basic realm="Secure Area"',
            },
      }
    );
  }

  return Response.json(
    { message: `Hello ${username} from Next.js!` },
    {
      status: 200,
    }
  );
}
