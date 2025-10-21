import base64
import hmac
import hashlib
import sys


def create_sig(method: str, path: str, body: str, nonce: str, key_id: str, secret_key: str) -> str:
	"""Create a Base64-encoded HMAC-SHA256 signature for an HTTP request.

	The message format matches the Node.js `calculateRequestSignature`:
		`${method}\n${path}\n${body}\n${nonce}\n${keyId}`

	Args:
		method: HTTP method (e.g., 'GET')
		path: Request path and query string
		body: Request body (empty string if none)
		nonce: Nonce header value
		key_id: API key ID
		secret_key: Secret key used for HMAC

	Returns:
		Base64-encoded HMAC-SHA256 digest as a string.
	"""
	if body is None:
		body = ""

	# Ensure all parts are str
	method = str(method)
	path = str(path)
	body = str(body)
	nonce = str(nonce)
	key_id = str(key_id)
	secret_key = str(secret_key)

	message = f"{method}\n{path}\n{body}\n{nonce}\n{key_id}"

	digest = hmac.new(secret_key.encode("utf-8"), message.encode("utf-8"), hashlib.sha256).digest()
	return base64.b64encode(digest).decode("utf-8")


if __name__ == "__main__":
	# Quick manual test: should align with Node's calculateRequestSignature
	if len(sys.argv) != 5:
		print("Usage: python signature.py <method> <url> <keyid> <secret>")
		sys.exit(1)
	
	method, url, key_id, secret = sys.argv[1:5]
	sig = create_sig(method, url, "", "", key_id, secret)
	print(sig)

