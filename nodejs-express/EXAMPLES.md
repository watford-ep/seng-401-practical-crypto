# Basic Auth Example
```bash
$ curl -u wronguser:password https://localhost:8443/basic-auth/secured
Unauthorized: Invalid Credentials

$ curl -u user:password https://localhost:8443/basic-auth/secured
This is a secured API endpoint using Basic Auth: user

```
Replace `user` and `password` with your actual credentials.

The `-u` flag specifies the basic authentication credentials.

# API Key Example
```bash
$ curl -X GET "https://localhost:8443/api-key/secured" \
    -H "x-api-key-secret: wrong-secret"
Unauthorized: Invalid API Key

$ curl -X GET "https://localhost:8443/api-key/secured" \
    -H "x-api-key-secret: key-secret"
This is a secured API endpoint using API Key: api-key-user

```
Replace `key-secret` with your actual API key.

# API Key and Signature Example
```bash
$ curl -X GET "https://localhost:8443/api-signature/secured" \
    -H "x-api-key-id: wrong-key-id" \
    -H "x-api-key-signature: wrong-signature"
Unauthorized: Invalid API Key ID or Signature

$ curl -X GET "https://localhost:8443/api-signature/secured" \
    -H "x-api-key-id: key-id" \
    -H "x-api-key-signature: $(node ./scripts/sign-request.js GET /api-signature/secured key-id key-secret)"
This is a secured API endpoint using API Signature: key-id

```
Replace `key-id` and `key-secret` with your actual API key.

# JWT Auth Example
```bash
$ ACCESS_TOKEN=$(curl -s -X POST "https://localhost:8443/token" \
    -d "grant_type=client_credentials&client_id=jwt-client-id&client_secret=jwt-client-secret" \
    | jq -r ".access_token")

$ curl -X GET "https://localhost:8443/jwt/secured" \
    -H "Authorization: Bearer $(ACCESS_TOKEN)"
This is a secured API endpoint using undefined: JWT User (jwt-client-id)
```
