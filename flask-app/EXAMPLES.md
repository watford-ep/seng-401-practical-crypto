# Basic Auth Example
```bash
$ curl -u wronguser:password https://localhost:8443/basic-auth/secured
Unauthorized

$ curl -u user:password https://localhost:8443/basic-auth/secured
{"endpoint":"/basic-auth/secured","message":"Authenticated","method":"GET","status":"ok","user":"user"}

```
Replace `user` and `password` with your actual credentials.

The `-u` flag specifies the basic authentication credentials.

# API Key Example
```bash
$ curl -X GET "https://localhost:8443/api-key/secured" \
    -H "x-api-key-secret: wrong-secret"
Unauthorized

$ curl -X GET "https://localhost:8443/api-key/secured" \
    -H "x-api-key-secret: key-secret"
{"endpoint":"/api-key/secured","message":"API key authorized","method":"GET","status":"ok"}

```
Replace `key-secret` with your actual API key.

# API Key and Signature Example
```bash
$ curl -X GET "https://localhost:8443/api-signature/secured" \
    -H "x-api-key-id: wrong-key-id" \
    -H "x-api-key-signature: wrong-signature"
Unauthorized

$ curl -X GET "https://localhost:8443/api-signature/secured" \
    -H "x-api-key-id: key-id" \
    -H "x-api-key-signature: $(python utilities/signature.py GET /api-signature/secured key-id key-secret)"
{"endpoint":"/api-signature/secured","key_id":"key-id","message":"Signature verified","method":"GET","status":"ok"}

```
Replace `key-id` and `key-secret` with your actual API key.

# JWT Auth Example
```bash
$ ACCESS_TOKEN=$(curl -s -X POST "https://localhost:8443/token" \
    -d "grant_type=client_credentials&client_id=jwt-client-id&client_secret=jwt-client-secret" \
    | jq -r ".access_token")

$ curl -X GET "https://localhost:8443/jwt/secured" \
    -H "Authorization: Bearer $(ACCESS_TOKEN)"
{"claims":{"aud":"localhost","exp":1760752577,"iss":"localhost","name":"JWT Client","sub":"jwt-client-id"},"endpoint":"/jwt/secured","message":"JWT verified","method":"GET","status":"ok"}
```
