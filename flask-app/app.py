import base64
import hashlib
import hmac
import os
import secrets
from flask import Flask, jsonify, request, Response
from utilities.signature import create_sig
from utilities.jwt import generate_jwt_token, verify_jwt_token


# Read credentials from environment or fall back to defaults
API_USERNAME = os.getenv("API_USERNAME", "user")
API_PASSWORD_SALT = os.getenv("API_PASSWORD_SALT", secrets.token_hex(16)).encode(
    "utf-8"
)
API_PASSWORD_HASHED = hashlib.pbkdf2_hmac(
    "sha256",
    os.getenv("API_PASSWORD", "password").encode("utf-8"),
    API_PASSWORD_SALT,
    100000,
    dklen=32,
)
API_KEY_ID = os.getenv("API_KEY_ID", "key-id")
API_KEY_SECRET = os.getenv("API_KEY_SECRET", "key-secret")
JWT_CLIENT_ID = os.getenv("JWT_CLIENT_ID", "jwt-client-id")
JWT_CLIENT_SECRET = os.getenv("JWT_CLIENT_SECRET", "jwt-client-secret")

app = Flask(__name__)


@app.route("/")
def hello_world():
    return "Hello, World!"


# Basic Auth stub
@app.route("/basic-auth/secured", methods=["GET"])
def basic_auth():
    """
    Handler for GET /basic-auth/secured
    """

    # Extract Authorization header
    auth = request.headers.get("Authorization")
    if not auth or not auth.startswith("Basic "):
        return Response(
            "Unauthorized", 401, {"WWW-Authenticate": 'Basic realm="Login Required"'}
        )

    try:
        encoded = auth.split(" ", 1)[1].strip()
        decoded = base64.b64decode(encoded).decode("utf-8")
        username, password = decoded.split(":", 1)
    except Exception:
        return Response(
            "Unauthorized", 401, {"WWW-Authenticate": 'Basic realm="Login Required"'}
        )

    password_hashed = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), API_PASSWORD_SALT, 100000, dklen=32
    )

    if not hmac.compare_digest(username, API_USERNAME) or not hmac.compare_digest(
        password_hashed, API_PASSWORD_HASHED
    ):
        return Response(
            "Unauthorized", 401, {"WWW-Authenticate": 'Basic realm="Login Required"'}
        )

    return jsonify(
        {
            "endpoint": "/basic-auth/secured",
            "method": "GET",
            "status": "ok",
            "message": "Authenticated",
            "user": username,
        }
    )


# API Key stub
@app.route("/api-key/secured", methods=["GET"])
def api_key():
    """Handler for GET /api-key/secured which validates a request via an API key secret."""
    # Expect the secret in the x-api-key-secret header
    provided = request.headers.get("x-api-key-secret", "")
    # Use timing-safe comparison
    if not hmac.compare_digest(provided, API_KEY_SECRET):
        return Response("Unauthorized", 401)

    return jsonify(
        {
            "endpoint": "/api-key/secured",
            "method": "GET",
            "status": "ok",
            "message": "API key authorized",
        }
    )


# API Signature stub
@app.route("/api-signature/secured", methods=["GET"])
def api_signature():
    """Handler for GET /api-signature/secured which validates a request signature.

    Expects headers:
      - x-api-key-id
      - x-api-key-nonce
      - x-api-key-signature (base64)
    """
    key_id = request.headers.get("x-api-key-id", "")
    nonce = request.headers.get("x-api-key-nonce", "")
    provided_sig = request.headers.get("x-api-key-signature", "")

    # TODO: ensure nonce is unique per request to prevent replay attacks

    # Build the request parts used to create the signature
    method = request.method
    # Use full path including query string
    path = request.full_path if request.query_string else request.path
    # Read body as text
    body = request.get_data(as_text=True) or ""

    # Compute expected signature using shared secret
    expected_sig = create_sig(method, path, body, nonce, API_KEY_ID, API_KEY_SECRET)

    if not hmac.compare_digest(provided_sig, expected_sig):
        return Response("Unauthorized", 401)

    return jsonify(
        {
            "endpoint": "/api-signature/secured",
            "method": "GET",
            "status": "ok",
            "message": "Signature verified",
            "key_id": key_id,
        }
    )


# Token endpoint stub (POST)
@app.route("/token", methods=["POST"])
def token():
    """Handler for POST /token which uses OAuth2 client_credentials grant to issue a JWT access token."""
    # Accept either JSON or form-encoded body
    if request.is_json:
        data = request.get_json() or {}
    else:
        # form or x-www-form-urlencoded
        data = request.form.to_dict() or {}

    # If no grant_type provided, return a helpful error
    grant_type = data.get("grant_type")
    if not grant_type:
        return (
            jsonify(
                {
                    "error": "invalid_request",
                    "error_description": "grant_type is required",
                }
            ),
            400,
        )

    # Support client_credentials grant type
    if grant_type == "client_credentials":

        # Require client credentials in the request body (form or JSON)
        client_id = data.get("client_id")
        client_secret = data.get("client_secret")

        if not client_id or not client_secret:
            return (
                jsonify(
                    {
                        "error": "invalid_client",
                        "error_description": "client_id and client_secret required in request body",
                    }
                ),
                401,
            )

        # Validate against server-stored credentials
        # Use timing-safe compares for secrets
        if not hmac.compare_digest(client_id, JWT_CLIENT_ID) or not hmac.compare_digest(
            client_secret, JWT_CLIENT_SECRET
        ):
            return jsonify({"error": "invalid_client"}), 401

        token_type = "Bearer"
        expires_in = 30

        payload = {"sub": client_id, "name": "JWT Client"}
        access_token = generate_jwt_token(
            payload, issuer="localhost", audience="localhost", expires_in=expires_in
        )

        return jsonify(
            {
                "access_token": access_token,
                "token_type": token_type,
                "expires_in": expires_in,
            }
        )

    # Unsupported grant_type
    return jsonify({"error": "unsupported_grant_type"}), 400


# JWT stub
@app.route("/jwt/secured", methods=["GET"])
def jwt_endpoint():
    """Handler for GET /jwt/secured which validates a JWT in the Authorization header."""

    # Expect Authorization: Bearer <token>
    auth = request.headers.get("Authorization", "")
    if not auth or not auth.startswith("Bearer "):
        return Response("Unauthorized", 401)

    token = auth.split(" ", 1)[1].strip()

    try:
        claims = verify_jwt_token(token, issuer="localhost", audience="localhost")
    except Exception:
        return Response("Unauthorized", 401)

    return jsonify(
        {
            "endpoint": "/jwt/secured",
            "method": "GET",
            "status": "ok",
            "message": "JWT verified",
            "claims": claims,
        }
    )


if __name__ == "__main__":
    app.run(port=8443, ssl_context=("certs/server.crt", "certs/server.key"))
