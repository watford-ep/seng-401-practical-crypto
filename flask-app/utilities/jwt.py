import os
from typing import Any, Dict
from datetime import datetime, timedelta, UTC
from joserfc import jwt
from joserfc.jwk import OctKey


API_JWT_SECRET = os.getenv("API_JWT_SECRET", "jwt-secret")


def generate_jwt_token(
    payload: Dict[str, Any],
    issuer: str = "localhost",
    audience: str = "localhost",
    expires_in: int = 3600,
) -> str:
    """Generate a JWT using HS256.

    Uses joserfc's API: jwt.encode(header, claims, key).
    """
    key = OctKey.import_key(API_JWT_SECRET)

    # build standard claims
    claims = dict(payload) if payload else {}
    claims.setdefault("iss", issuer)
    claims.setdefault("aud", audience)

    exp = datetime.now(UTC) + timedelta(seconds=expires_in)
    claims.setdefault("exp", int(exp.timestamp()))

    header = {"alg": "HS256"}

    token = jwt.encode(header, claims, key)
    return token


def verify_jwt_token(token: str, issuer: str = "localhost", audience: str | None = None) -> Dict[str, Any]:
    """Verify a JWT and return its payload. Raises on verification failure."""
    key = OctKey.import_key(API_JWT_SECRET)

    token_obj = jwt.decode(token, key)

    # token_obj.claims is a dict-like object
    claims = dict(token_obj.claims)

    # basic issuer/audience checks
    if issuer and claims.get("iss") != issuer:
        raise ValueError("invalid issuer")
    if audience and claims.get("aud") != audience:
        raise ValueError("invalid audience")

    # validate standard registered claims (exp, nbf, iat, etc.) using JWTClaimsRegistry
    try:
        claims_registry = jwt.JWTClaimsRegistry()
        # JWTClaimsRegistry.validate expects a mapping of claims (token_obj.claims)
        claims_registry.validate(token_obj.claims)
    except Exception as e:
        # raise a clear ValueError for callers
        raise ValueError(f"claim validation failed: {e}")

    return claims



if __name__ == "__main__":
    import sys
    import json

    # Very small static CLI for quick testing
    # Usage:
    #   python jwt.py generate
    #   python jwt.py verify <token>

    if len(sys.argv) < 2:
        print("usage: jwt.py generate|verify <token>")
        raise SystemExit(1)

    cmd = sys.argv[1]
    if cmd == "generate":
        # static payload for quick tests
        payload = {"sub": "cli-test"}
        token = generate_jwt_token(payload, expires_in=10)
        print(token)
        raise SystemExit(0)
    elif cmd == "verify":
        if len(sys.argv) < 3:
            print("usage: jwt.py verify <token>")
            raise SystemExit(1)
        token = sys.argv[2]
        try:
            claims = verify_jwt_token(token)
            print(json.dumps(claims, indent=2))
            raise SystemExit(0)
        except Exception as e:
            print(f"Token verification failed: {e}")
            raise SystemExit(2)
    else:
        print("unknown command")
        raise SystemExit(1)
